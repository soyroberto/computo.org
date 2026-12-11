import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import worker, {
  educationalHosts,
  handleGateway,
  limits,
} from "../cloudflare/gateway.js";

const labOrigin = "https://lab.computo.org";
const html = '<!doctype html><script>globalThis.pwned = true</script><p>GNU</p>';
const binary = Buffer.from([0, 255, 128, 65, 13, 10, 0]);
const halfMiB = Buffer.alloc(512 * 1024, 65);
let server;
let localOrigin;

// No test contacts an external host. The injected outbound fetcher maps ONLY
// the final, gateway-validated URL onto this local HTTP fixture. Gateway URL
// validation, header construction, redirects, byte counting and timeouts are
// real implementation code, not mocked rules.
before(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url, "http://fixture.invalid");
    const later = (ms, callback) => {
      const timer = setTimeout(callback, ms);
      res.once("close", () => clearTimeout(timer));
    };
    switch (url.pathname) {
      case "/html":
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Set-Cookie": "private=upstream; Secure",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Credentials": "true",
          Location: "https://evil.example/",
          "WWW-Authenticate": "Basic secret",
          "X-Upstream-Private": "do-not-relay",
          "Cache-Control": "public, max-age=86400",
        });
        res.end(html);
        break;
      case "/binary":
        res.writeHead(200, { "Content-Type": "application/x-unsafe" });
        res.end(binary);
        break;
      case "/missing":
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end("educational resource missing");
        break;
      case "/empty":
        res.writeHead(204);
        res.end();
        break;
      case "/redirect":
        res.writeHead(Number(url.searchParams.get("status") || 302), {
          Location: url.searchParams.get("to"),
          "Set-Cookie": "redirect=secret",
        });
        res.end("old redirect body");
        break;
      case "/loop":
        res.writeHead(308, { Location: "/loop" });
        res.end("old loop body");
        break;
      case "/chain": {
        const left = Number(url.searchParams.get("left"));
        if (left) {
          res.writeHead(301, { Location: `/chain?left=${left - 1}` });
          res.end("old chain body");
        } else {
          res.end("chain complete");
        }
        break;
      }
      case "/delayed-redirect": {
        const left = Number(url.searchParams.get("left"));
        later(20, () => {
          if (left) {
            res.writeHead(302, {
              Location: `/delayed-redirect?left=${left - 1}`,
            });
          }
          res.end("delayed chain body");
        });
        break;
      }
      case "/chunked-at-limit":
        res.writeHead(200, { "Content-Type": "text/html" });
        res.write(halfMiB);
        res.end(halfMiB);
        break;
      case "/chunked-over-limit":
        // res.write before res.end deliberately prevents automatic
        // Content-Length: the implementation must count actual bytes.
        res.writeHead(200);
        res.write(halfMiB);
        res.write(halfMiB);
        res.end(Buffer.from([66]));
        break;
      case "/declared-over-limit":
        res.writeHead(200, {
          "Content-Length": String(limits.maxResponseBytes + 1),
        });
        res.write(halfMiB);
        res.write(halfMiB);
        res.end(Buffer.from([66]));
        break;
      case "/slow-headers":
        later(120, () => res.end("late headers"));
        break;
      case "/slow-body":
        res.writeHead(200);
        res.write("first bytes");
        later(120, () => res.end("late body"));
        break;
      default:
        res.writeHead(404);
        res.end("fixture route missing");
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  localOrigin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  const closed = once(server, "close");
  server.close();
  server.closeAllConnections();
  await closed;
});

function gatewayRequest(target = "http://www.gnu.org/html", options = {}) {
  const url = new URL("/linux/api/web", labOrigin);
  url.searchParams.set("url", target);
  return new Request(url, {
    ...options,
    headers: { "X-Computo-Linux": "educational", ...options.headers },
  });
}

function localFetcher(calls = []) {
  return async (target, init) => {
    calls.push({ url: new URL(target), init, headers: new Headers(init.headers) });
    const destination = new URL(target);
    const local = new URL(localOrigin);
    local.pathname = destination.pathname;
    local.search = destination.search;
    return fetch(local, init);
  };
}

async function assertRejected(request, status) {
  let calls = 0;
  const response = await handleGateway(request, {
    fetcher: () => {
      calls += 1;
      throw new Error("a denied request must not reach outbound fetch");
    },
  });
  assert.equal(response.status, status);
  assert.equal(calls, 0);
  assertSafeDownload(response);
  return response;
}

function assertSafeDownload(response) {
  assert.equal(response.headers.get("Content-Type"), "application/octet-stream");
  assert.equal(
    response.headers.get("Content-Disposition"),
    'attachment; filename="educational-download"',
  );
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(
    response.headers.get("Content-Security-Policy"),
    "default-src 'none'; sandbox",
  );
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  for (const name of [
    "Set-Cookie", "Location", "Access-Control-Allow-Origin",
    "Access-Control-Allow-Credentials", "WWW-Authenticate",
    "Authorization", "X-Upstream-Private", "Content-Encoding",
  ]) {
    assert.equal(response.headers.get(name), null, `must not relay ${name}`);
  }
}

test("allowlist exacta y límites de producción congelados", () => {
  assert.deepEqual(educationalHosts, [
    "www.gnu.org", "docs.python.org", "www.kernel.org", "busybox.net",
  ]);
  assert.deepEqual(limits, {
    timeoutMs: 15_000, maxResponseBytes: 1_048_576, maxRedirects: 3,
  });
  assert.ok(Object.isFrozen(educationalHosts));
  assert.ok(Object.isFrozen(limits));
});

for (const method of ["POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"]) {
  test(`rechaza ${method} sin conexión externa`, async () => {
    const response = await assertRejected(gatewayRequest(undefined, { method }), 405);
    assert.equal(response.headers.get("Allow"), "GET");
  });
}

for (const target of [
  "http://127.0.0.1/", "http://2130706433/", "http://0x7f000001/",
  "http://[::1]/", "http://169.254.169.254/", "http://localhost/",
  "https://evil.example/", "https://gnu.org/", "https://python.org/",
  "https://sub.www.gnu.org/", "https://www.gnu.org.evil.example/",
  "https://www.gnu.org./", "https://user:password@www.gnu.org/",
  "https://user@www.gnu.org/", "https://www.gnu.org:444/",
  "http://www.gnu.org:8080/", "http://www.gnu.org:443/",
  "https://www.gnu.org:80/", "ftp://www.gnu.org/", "ssh://www.gnu.org/",
  "file:///etc/passwd", "data:text/html,hello", "https://www.gnu.org@evil.example/",
]) {
  test(`bloquea destino no autorizado: ${target}`, async () => {
    await assertRejected(gatewayRequest(target), 403);
  });
}

test("requiere una URL absoluta única y no vacía", async () => {
  for (const query of ["", "?url=", "?url=%2Fhtml", "?url=not-a-url", "?url=https%3A%2F%2Fwww.gnu.org%2F&url=https%3A%2F%2Fdocs.python.org%2F"]) {
    await assertRejected(new Request(`${labOrigin}/linux/api/web${query}`, {
      headers: { "X-Computo-Linux": "educational" },
    }), 400);
  }
});

test("el marcador es obligatorio y exacto, pero no se considera autenticación", async () => {
  for (const marker of [null, "EDUCATIONAL", "educational, educational", "other"]) {
    const request = gatewayRequest();
    if (marker === null) request.headers.delete("X-Computo-Linux");
    else request.headers.set("X-Computo-Linux", marker);
    await assertRejected(request, 403);
  }
});

for (const headers of [
  { Origin: "https://evil.example" },
  { Origin: "null" },
  { Origin: "http://lab.computo.org" },
  { Origin: "https://lab.computo.org:444" },
  { Origin: `${labOrigin}/path` },
  { Referer: "https://evil.example/linux/" },
  { Referer: "http://lab.computo.org/linux/" },
  { Referer: "not-a-url" },
  { "Sec-Fetch-Site": "cross-site" },
  { "Sec-Fetch-Site": "CROSS-SITE", Origin: labOrigin },
]) {
  test(`rechaza contexto de navegador ajeno: ${JSON.stringify(headers)}`, async () => {
    await assertRejected(gatewayRequest(undefined, { headers }), 403);
  });
}

test("fuerza HTTPS, conserva sólo la ruta y elimina TODOS los headers del visitante", async () => {
  const calls = [];
  const response = await handleGateway(gatewayRequest("http://www.gnu.org:80/html?q=ok#fragment", {
    headers: {
      Cookie: "session=visitor-secret",
      Authorization: "Bearer visitor-secret",
      "Proxy-Authorization": "Basic visitor-secret",
      "User-Agent": "Visitor private agent",
      Accept: "application/javascript",
      "Accept-Encoding": "gzip",
      "X-Forwarded-For": "192.0.2.4",
      "X-Visitor-Private": "secret",
      Range: "bytes=0-2",
      Origin: labOrigin,
      Referer: `${labOrigin}/linux/`,
      "Sec-Fetch-Site": "same-origin",
    },
  }), { fetcher: localFetcher(calls) });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), html);
  assertSafeDownload(response);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url.href, "https://www.gnu.org/html?q=ok");
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[0].init.redirect, "manual");
  assert.equal(calls[0].init.credentials, "omit");
  assert.ok(calls[0].init.signal instanceof AbortSignal);
  assert.deepEqual(Object.fromEntries(calls[0].headers), {
    accept: "text/html, text/plain, application/octet-stream;q=0.9",
    "accept-encoding": "identity",
    "user-agent": "Computo-Linux-Educational-Gateway/1.0",
  });
});

test("los cuatro hosts exactos funcionan sin Origin/Referer (curl con marcador)", async () => {
  for (const host of educationalHosts) {
    const calls = [];
    const response = await handleGateway(gatewayRequest(`http://${host}/binary`), {
      fetcher: localFetcher(calls),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), binary);
    assert.equal(calls[0].url.href, `https://${host}/binary`);
    assertSafeDownload(response);
  }
});

test("HTTPS:443 y hostname normalizado apuntan al host exacto permitido", async () => {
  const calls = [];
  const response = await handleGateway(gatewayRequest("https://WWW.GNU.ORG:443/binary"), {
    fetcher: localFetcher(calls),
  });
  assert.equal(response.status, 200);
  assert.equal(calls[0].url.href, "https://www.gnu.org/binary");
});

test("404 externo conserva estado y bytes, pero nunca HTML ejecutable", async () => {
  const response = await handleGateway(gatewayRequest("https://docs.python.org/missing"), {
    fetcher: localFetcher(),
  });
  assert.equal(response.status, 404);
  assert.equal(await response.text(), "educational resource missing");
  assertSafeDownload(response);
});

test("204 externo conserva estado sin construir un cuerpo prohibido", async () => {
  const response = await handleGateway(gatewayRequest("https://busybox.net/empty"), {
    fetcher: localFetcher(),
  });
  assert.equal(response.status, 204);
  assert.equal(response.body, null);
  assertSafeDownload(response);
});

for (const status of [301, 302, 303, 307, 308]) {
  test(`redirección ${status} a otro host permitido se revalida y fuerza HTTPS`, async () => {
    const calls = [];
    const target = new URL("https://www.gnu.org/redirect");
    target.searchParams.set("status", status);
    target.searchParams.set("to", "http://docs.python.org:80/html");
    const response = await handleGateway(gatewayRequest(target.href), {
      fetcher: localFetcher(calls),
    });
    assert.equal(response.status, 200);
    assert.equal(await response.text(), html);
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url.href, "https://docs.python.org/html");
    for (const call of calls) {
      assert.equal(call.init.method, "GET");
      assert.equal(call.init.redirect, "manual");
      assert.equal(call.headers.get("Cookie"), null);
      assert.equal(call.headers.get("Authorization"), null);
    }
    assertSafeDownload(response);
  });
}

test("redirecciones relativas y protocol-relative permitidas", async () => {
  for (const to of ["/binary", "//busybox.net/binary"]) {
    const calls = [];
    const target = new URL("https://www.kernel.org/redirect");
    target.searchParams.set("to", to);
    const response = await handleGateway(gatewayRequest(target.href), {
      fetcher: localFetcher(calls),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), binary);
    assert.equal(calls[1].url.protocol, "https:");
    assert.equal(calls[1].url.hostname, to.startsWith("//") ? "busybox.net" : "www.kernel.org");
  }
});

for (const to of [
  "https://evil.example/", "//127.0.0.1/private", "http://localhost/",
  "https://user:secret@www.gnu.org/", "https://www.gnu.org:444/",
  "http://docs.python.org:443/", "ssh://busybox.net/",
]) {
  test(`redirección bloqueada antes de conectar: ${to}`, async () => {
    const calls = [];
    const target = new URL("https://www.gnu.org/redirect");
    target.searchParams.set("to", to);
    const response = await handleGateway(gatewayRequest(target.href), {
      fetcher: localFetcher(calls),
    });
    assert.equal(response.status, 403);
    assert.equal(calls.length, 1);
    assertSafeDownload(response);
  });
}

test("cancela el cuerpo anterior incluso si la redirección está prohibida", async () => {
  for (const location of ["https://docs.python.org/binary", "https://evil.example/"]) {
    let cancelled = false;
    let calls = 0;
    const response = await handleGateway(gatewayRequest(), {
      fetcher: async () => {
        calls += 1;
        if (calls === 1) {
          return new Response(new ReadableStream({
            start(controller) { controller.enqueue(binary); },
            cancel() { cancelled = true; },
          }), { status: 302, headers: { Location: location } });
        }
        return new Response(binary);
      },
    });
    assert.ok(cancelled);
    assert.equal(response.status, location.includes("evil") ? 403 : 200);
    assert.equal(calls, location.includes("evil") ? 1 : 2);
  }
});

test("permite exactamente tres redirecciones; limita bucles a cuatro fetches", async () => {
  const calls = [];
  const success = await handleGateway(gatewayRequest("https://busybox.net/chain?left=3"), {
    fetcher: localFetcher(calls),
  });
  assert.equal(success.status, 200);
  assert.equal(await success.text(), "chain complete");
  assert.equal(calls.length, 4);
  calls.length = 0;
  const loop = await handleGateway(gatewayRequest("https://busybox.net/loop"), {
    fetcher: localFetcher(calls),
  });
  assert.equal(loop.status, 502);
  assert.equal(calls.length, 4);
  assertSafeDownload(loop);
});

test("redirección sin Location devuelve 502, sin relay de encabezados", async () => {
  const response = await handleGateway(gatewayRequest(), {
    fetcher: async () => new Response("old body", { status: 302 }),
  });
  assert.equal(response.status, 502);
  assertSafeDownload(response);
});

test("acepta exactamente 1 MiB sin Content-Length y conserva los bytes", async () => {
  const response = await handleGateway(gatewayRequest("https://www.kernel.org/chunked-at-limit"), {
    fetcher: localFetcher(),
  });
  assert.equal(response.status, 200);
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.equal(bytes.length, limits.maxResponseBytes);
  assert.ok(bytes.every((value) => value === 65));
  assertSafeDownload(response);
});

for (const path of ["/chunked-over-limit", "/declared-over-limit"]) {
  test(`devuelve 413 por exceso de bytes: ${path}`, async () => {
    const response = await handleGateway(gatewayRequest(`https://www.gnu.org${path}`), {
      fetcher: localFetcher(),
    });
    assert.equal(response.status, 413);
    assert.ok((await response.arrayBuffer()).byteLength < 1024);
    assertSafeDownload(response);
  });
}

test("no confía en Content-Length falso y cancela al superar el límite real", async () => {
  let cancelled = false;
  const response = await handleGateway(gatewayRequest(), {
    fetcher: async () => new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(halfMiB);
        controller.enqueue(halfMiB);
        controller.enqueue(new Uint8Array([66]));
      },
      cancel() { cancelled = true; },
    }), { headers: { "Content-Length": "1" } }),
  });
  assert.equal(response.status, 413);
  assert.ok(cancelled);
  assertSafeDownload(response);
});

test("Content-Length excesivo cancela sin esperar un cuerpo que nunca termina", async () => {
  let cancelled = false;
  const response = await handleGateway(gatewayRequest(), {
    fetcher: async () => new Response(new ReadableStream({
      cancel() { cancelled = true; },
    }), { headers: { "Content-Length": String(limits.maxResponseBytes + 1) } }),
    timeoutMs: 30,
  });
  assert.equal(response.status, 413);
  assert.ok(cancelled);
});

for (const path of ["/slow-headers", "/slow-body"]) {
  test(`plazo total incluye ${path}: 504 y abort del fetch externo`, async () => {
    const calls = [];
    const started = performance.now();
    const response = await handleGateway(gatewayRequest(`https://www.gnu.org${path}`), {
      fetcher: localFetcher(calls), timeoutMs: 30,
    });
    assert.equal(response.status, 504);
    assert.ok(performance.now() - started < 300);
    assert.equal(calls[0].init.signal.aborted, true);
    assertSafeDownload(response);
  });
}

test("redirecciones comparten un único plazo, sin reiniciarlo en cada salto", async () => {
  const calls = [];
  const response = await handleGateway(gatewayRequest("https://www.gnu.org/delayed-redirect?left=3"), {
    fetcher: localFetcher(calls), timeoutMs: 50,
  });
  assert.equal(response.status, 504);
  assert.ok(calls.length >= 1 && calls.length < 4);
  assertSafeDownload(response);
});

test("el plazo también termina un fetcher que ignora AbortSignal", async () => {
  const response = await handleGateway(gatewayRequest(), {
    fetcher: () => new Promise(() => {}), timeoutMs: 20,
  });
  assert.equal(response.status, 504);
});

test("el plazo cancela un ReadableStream sin bytes ni final", async () => {
  let cancelled = false;
  const response = await handleGateway(gatewayRequest(), {
    fetcher: async () => new Response(new ReadableStream({
      cancel() { cancelled = true; },
    })), timeoutMs: 20,
  });
  assert.equal(response.status, 504);
  assert.ok(cancelled);
});

test("errores de red y lectura devuelven 502 sin datos internos ni stack", async () => {
  const secret = "INTERNAL DNS STACK visitor-secret";
  for (const fetcher of [
    () => { throw new Error(secret); },
    async () => { throw new Error(secret); },
    async () => new Response(new ReadableStream({
      start(controller) { controller.error(new Error(secret)); },
    })),
  ]) {
    const response = await handleGateway(gatewayRequest(), { fetcher });
    assert.equal(response.status, 502);
    assert.ok(!(await response.text()).includes(secret));
    assertSafeDownload(response);
  }
});

test("Worker sirve raíz mediante ASSETS sin interceptar ni alterar el recurso", async () => {
  const request = new Request(`${labOrigin}/`);
  const asset = new Response("<h1>laboratorio</h1>", {
    headers: { "Content-Type": "text/html" },
  });
  let calls = 0;
  const response = await worker.fetch(request, {
    ASSETS: {
      fetch(received) {
        calls += 1;
        assert.equal(received, request);
        return asset;
      },
    },
  });
  assert.equal(response, asset);
  assert.equal(calls, 1);
  assert.equal(await response.text(), "<h1>laboratorio</h1>");
});

test("Worker devuelve 404 si no existe ASSETS", async () => {
  const response = await worker.fetch(new Request(`${labOrigin}/`), {});
  assert.equal(response.status, 404);
});

test("Worker no deja que rutas API desconocidas usen fallback de SPA/ASSETS", async () => {
  for (const path of ["/linux/api", "/linux/api/unknown", "/linux/api/web/"]) {
    const response = await worker.fetch(new Request(`${labOrigin}${path}`), {
      ASSETS: { fetch() { assert.fail("API route must not fall through to SPA"); } },
    });
    assert.equal(response.status, 404);
    assertSafeDownload(response);
  }
});

test("Worker atiende la pasarela antes de ASSETS", async () => {
  const request = gatewayRequest();
  request.headers.delete("X-Computo-Linux");
  const response = await worker.fetch(request, {
    ASSETS: { fetch() { assert.fail("gateway must run before ASSETS"); } },
  });
  assert.equal(response.status, 403);
  assertSafeDownload(response);
});
