// SPDX-License-Identifier: GPL-2.0-or-later
// Optional, stateless educational downloads. The client marker is NOT a secret
// or authentication: curl can supply it. The exact destination allowlist, fixed
// outbound headers and bounded responses are the security boundary.
export const educationalHosts = Object.freeze([
  "www.gnu.org",
  "docs.python.org",
  "www.kernel.org",
  "busybox.net",
]);

export const limits = Object.freeze({
  timeoutMs: 15_000,
  maxResponseBytes: 1024 * 1024,
  maxRedirects: 3,
});

const allowedHosts = new Set(educationalHosts);
const redirectStatuses = new Set([301, 302, 303, 307, 308]);
const downloadHeaders = Object.freeze({
  "Content-Type": "application/octet-stream",
  "Content-Disposition": 'attachment; filename="educational-download"',
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; sandbox",
  "Cache-Control": "no-store",
});
const outboundHeaders = Object.freeze({
  Accept: "text/html, text/plain, application/octet-stream;q=0.9",
  "Accept-Encoding": "identity",
  "User-Agent": "Computo-Linux-Educational-Gateway/1.0",
});

class GatewayError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function reply(body, status, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: { ...downloadHeaders, ...extraHeaders },
  });
}

function forbidden() {
  return new GatewayError(403, "Destino o solicitud no permitidos.\n");
}

// Validate BEFORE rewriting HTTP to HTTPS, so http://host:443 and
// https://host:80 cannot sneak through as standard ports for the new scheme.
function educationalURL(value, base) {
  let url;
  try {
    url = base ? new URL(value, base) : new URL(value);
  } catch {
    throw new GatewayError(400, "URL no válida.\n");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.port ||
    !allowedHosts.has(url.hostname)
  ) {
    throw forbidden();
  }
  // The URL parser has already removed only the original scheme's default
  // port. Exact host matching also excludes IPs, local names and subdomains.
  url.protocol = "https:";
  url.hash = "";
  return url;
}

function validateVisitor(request, url) {
  if (request.headers.get("X-Computo-Linux") !== "educational") {
    throw forbidden();
  }
  const origin = request.headers.get("Origin");
  if (origin !== null && origin !== url.origin) throw forbidden();
  const referer = request.headers.get("Referer");
  if (referer !== null) {
    let ref;
    try {
      ref = new URL(referer);
    } catch {
      throw forbidden();
    }
    if (ref.origin !== url.origin || ref.username || ref.password) {
      throw forbidden();
    }
  }
  if (
    request.headers.get("Sec-Fetch-Site")?.trim().toLowerCase() === "cross-site"
  ) {
    throw forbidden();
  }
}

// Cancellation is best effort and deliberately never awaited without a
// deadline: an uncooperative upstream must not hold the gateway open.
function cancelBody(response) {
  try {
    const pending = response?.body?.cancel();
    pending?.catch(() => {});
  } catch {
    // A reader may already have cancelled/released the stream.
  }
}

async function boundedBody(response, withinDeadline) {
  const declaredLength = response.headers.get("Content-Length")?.trim();
  if (
    declaredLength &&
    /^\d+$/.test(declaredLength) &&
    Number(declaredLength) > limits.maxResponseBytes
  ) {
    cancelBody(response);
    throw new GatewayError(413, "La respuesta supera el límite de 1 MiB.\n");
  }
  if (!response.body) return new Uint8Array(0);

  const reader = response.body.getReader();
  const chunks = [];
  let length = 0;
  let finished = false;
  try {
    while (true) {
      const { value, done } = await withinDeadline(reader.read());
      if (done) {
        finished = true;
        break;
      }
      if (value.byteLength > limits.maxResponseBytes - length) {
        throw new GatewayError(413, "La respuesta supera el límite de 1 MiB.\n");
      }
      chunks.push(value);
      length += value.byteLength;
    }
    const body = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return body;
  } finally {
    if (!finished) {
      try {
        reader.cancel().catch(() => {});
      } catch {
        // Preserve the bounded error, not a stream cancellation error.
      }
    }
    reader.releaseLock();
  }
}

/**
 * Handle /linux/api/web?url=... without persistence or external services.
 * fetcher is an outbound-only dependency seam for tests; production uses fetch.
 * Tests may shorten timeoutMs, but can never enlarge the production deadline.
 */
export async function handleGateway(
  request,
  { fetcher = globalThis.fetch, timeoutMs = limits.timeoutMs } = {},
) {
  if (request.method !== "GET") {
    return reply("Sólo se permite GET.\n", 405, { Allow: "GET" });
  }

  let destination;
  try {
    const url = new URL(request.url);
    if (url.pathname !== "/linux/api/web") return reply("No encontrado.\n", 404);
    validateVisitor(request, url);
    const targets = url.searchParams.getAll("url");
    if (targets.length !== 1 || !targets[0]) {
      throw new GatewayError(400, "Se requiere una única URL.\n");
    }
    destination = educationalURL(targets[0]);
  } catch (error) {
    if (error instanceof GatewayError) return reply(error.message, error.status);
    return reply("Solicitud no válida.\n", 400);
  }

  const duration = Number.isFinite(timeoutMs) && timeoutMs > 0
    ? Math.min(timeoutMs, limits.timeoutMs)
    : limits.timeoutMs;
  const controller = new AbortController();
  let expired = false;
  let activeResponse;
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
      expired = true;
      reject(new GatewayError(504, "Tiempo de espera agotado.\n"));
      controller.abort();
    }, duration);
  });
  // The same deadline applies to ALL redirects, response headers and body reads.
  const withinDeadline = (operation) => Promise.race([operation, deadline]);

  try {
    let redirects = 0;
    while (true) {
      const response = await withinDeadline(fetcher(destination.href, {
        method: "GET",
        redirect: "manual",
        credentials: "omit",
        headers: { ...outboundHeaders },
        signal: controller.signal,
      }));
      activeResponse = response;
      if (redirectStatuses.has(response.status)) {
        cancelBody(response);
        if (redirects >= limits.maxRedirects) {
          throw new GatewayError(502, "Demasiadas redirecciones.\n");
        }
        const location = response.headers.get("Location");
        if (!location) {
          throw new GatewayError(502, "Redirección no válida.\n");
        }
        destination = educationalURL(location, destination);
        redirects += 1;
        continue;
      }

      const bytes = await boundedBody(response, withinDeadline);
      // Upstream status is preserved, but NEVER its MIME type, cookies,
      // Location, CORS, authentication or other headers. HTML cannot execute
      // with the laboratory origin. wget still receives the original bytes.
      const nullBodyStatus = [204, 205, 304].includes(response.status);
      return reply(nullBodyStatus ? null : bytes, response.status);
    }
  } catch (error) {
    controller.abort();
    cancelBody(activeResponse);
    if (expired) return reply("Tiempo de espera agotado.\n", 504);
    if (error instanceof GatewayError) return reply(error.message, error.status);
    return reply("No se pudo obtener el recurso educativo.\n", 502);
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request, env = {}) {
    const pathname = new URL(request.url).pathname;
    if (pathname === "/linux/api/web") return handleGateway(request);
    if (pathname === "/linux/api/sites") {
      if (request.method !== "GET") return reply("Sólo se permite GET.\n", 405, { Allow: "GET" });
      return new Response(JSON.stringify({ hosts: educationalHosts, limits }), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-store",
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      });
    }
    // Unknown API routes must not fall through to an asset/SPA index.
    if (pathname === "/linux/api" || pathname.startsWith("/linux/api/")) {
      return reply("No encontrado.\n", 404);
    }
    if (typeof env?.ASSETS?.fetch === "function") return env.ASSETS.fetch(request);
    return reply("No encontrado.\n", 404);
  },
};
