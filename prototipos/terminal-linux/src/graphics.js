// SPDX-License-Identifier: GPL-2.0-or-later
/** Local OSC 1777 graphics. No network, storage, markup or terminal emulation. */
export const GRAPHICS_LIMITS = Object.freeze({ bytes: 128 * 1024, dimension: 2048, pixels: 4_000_000, points: 500 });
const PREFIX = 'computo;';
const MAX_BASE64 = Math.ceil(GRAPHICS_LIMITS.bytes / 3) * 4;
const fail = message => { throw new Error(message); };
const ascii = (bytes, start, length) => String.fromCharCode(...bytes.subarray(start, start + length));
const u16 = (bytes, offset) => bytes[offset] | (bytes[offset + 1] << 8);
const u24 = (bytes, offset) => u16(bytes, offset) | (bytes[offset + 2] << 16);
const u32 = (bytes, offset) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset, true);
const be32 = (bytes, offset) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset);

function checkDimensions(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) fail('Dimensiones de imagen no válidas.');
  if (width > GRAPHICS_LIMITS.dimension || height > GRAPHICS_LIMITS.dimension || width * height > GRAPHICS_LIMITS.pixels) {
    fail('La imagen supera 2048 píxeles por lado o 4 millones de píxeles.');
  }
  return { width, height };
}

function decodeBase64(encoded) {
  if (!encoded || encoded.length > MAX_BASE64) fail('El archivo está vacío o supera 128 KiB.');
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) fail('Base64 no válido.');
  let binary;
  try { binary = atob(encoded); } catch { fail('Base64 no válido.'); }
  // Reject noncanonical padding bits, whitespace, data URLs and URL-safe base64.
  if (btoa(binary) !== encoded) fail('Base64 no válido.');
  if (binary.length > GRAPHICS_LIMITS.bytes) fail('El archivo supera 128 KiB.');
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function crc32(bytes, start, end) {
  let crc = 0xffffffff;
  for (let i = start; i < end; i++) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function readPNG(bytes) {
  let offset = 8, dimensions, hasData = false, palette = false, color;
  while (offset + 12 <= bytes.length) {
    const length = be32(bytes, offset), type = ascii(bytes, offset + 4, 4), end = offset + 12 + length;
    if (end > bytes.length || !/^[A-Za-z]{4}$/.test(type)) fail('PNG truncado o malformado.');
    if (crc32(bytes, offset + 4, end - 4) !== be32(bytes, end - 4)) fail('PNG con checksum no válido.');
    if (!dimensions) {
      if (type !== 'IHDR' || length !== 13) fail('Cabecera PNG no válida.');
      dimensions = checkDimensions(be32(bytes, offset + 8), be32(bytes, offset + 12));
      const depth = bytes[offset + 16];
      color = bytes[offset + 17];
      const depths = { 0: [1, 2, 4, 8, 16], 2: [8, 16], 3: [1, 2, 4, 8], 4: [8, 16], 6: [8, 16] };
      if (!depths[color]?.includes(depth) || bytes[offset + 18] !== 0 || bytes[offset + 19] !== 0 || bytes[offset + 20] > 1) fail('Cabecera PNG no válida.');
    } else if (type === 'IHDR') fail('PNG con cabecera duplicada.');
    if (type === 'PLTE') {
      if (hasData || length < 3 || length > 768 || length % 3) fail('Paleta PNG no válida.');
      palette = true;
    }
    if (type === 'IDAT') { if (length) hasData = true; }
    if (type === 'acTL') fail('PNG animado no admitido; utiliza un PNG estático.');
    if (type === 'IEND') {
      if (length || !hasData || (color === 3 && !palette) || end !== bytes.length) fail('PNG incompleto o malformado.');
      return dimensions;
    }
    offset = end;
  }
  fail('PNG truncado o sin datos de imagen.');
}

function readJPEG(bytes) {
  let offset = 2, dimensions;
  const frames = [0xc0, 0xc1, 0xc2];
  while (offset < bytes.length) {
    if (bytes[offset++] !== 0xff) fail('JPEG malformado.');
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === undefined || marker === 0 || marker === 0xd8 || marker === 0xd9) fail('JPEG incompleto.');
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) fail('JPEG truncado.');
    const length = (bytes[offset] << 8) | bytes[offset + 1];
    if (length < 2 || offset + length > bytes.length) fail('JPEG truncado.');
    if (frames.includes(marker)) {
      if (dimensions || length < 11 || bytes[offset + 2] !== 8 || length !== 8 + 3 * bytes[offset + 7]) fail('Cabecera JPEG no válida.');
      dimensions = checkDimensions((bytes[offset + 5] << 8) | bytes[offset + 6], (bytes[offset + 3] << 8) | bytes[offset + 4]);
    } else if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) fail('Formato JPEG no admitido.');
    if (marker === 0xda) {
      if (!dimensions || length < 8 || length !== 6 + 2 * bytes[offset + 2] || offset + length >= bytes.length - 2 || bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) fail('JPEG sin datos de imagen completos.');
      return dimensions;
    }
    offset += length;
  }
  fail('JPEG sin datos de imagen.');
}

function readGIF(bytes) {
  if (bytes.length < 14) fail('GIF truncado.');
  const dimensions = checkDimensions(u16(bytes, 6), u16(bytes, 8));
  let offset = 13 + ((bytes[10] & 0x80) ? 3 * (2 ** ((bytes[10] & 7) + 1)) : 0), images = 0;
  function skipBlocks() {
    while (offset < bytes.length) {
      const length = bytes[offset++];
      if (!length) return;
      offset += length;
      if (offset > bytes.length) break;
    }
    fail('Bloques GIF truncados.');
  }
  while (offset < bytes.length) {
    const marker = bytes[offset++];
    if (marker === 0x3b) {
      if (!images || offset !== bytes.length) fail('GIF incompleto o malformado.');
      return dimensions;
    }
    if (marker === 0x21) {
      if (offset >= bytes.length) fail('GIF truncado.');
      offset++; skipBlocks();
    } else if (marker === 0x2c) {
      if (offset + 9 > bytes.length) fail('GIF truncado.');
      const left = u16(bytes, offset), top = u16(bytes, offset + 2);
      const frame = checkDimensions(u16(bytes, offset + 4), u16(bytes, offset + 6));
      if (left + frame.width > dimensions.width || top + frame.height > dimensions.height) fail('Cuadro GIF fuera de sus dimensiones.');
      const packed = bytes[offset + 8];
      offset += 9 + ((packed & 0x80) ? 3 * (2 ** ((packed & 7) + 1)) : 0);
      if (offset >= bytes.length || bytes[offset] < 2 || bytes[offset] > 8) fail('Datos GIF no válidos.');
      offset++; skipBlocks(); images++;
    } else fail('GIF malformado.');
  }
  fail('GIF sin terminación.');
}

function readWebP(bytes) {
  if (bytes.length < 20 || u32(bytes, 4) + 8 !== bytes.length) fail('WebP truncado o malformado.');
  let offset = 12, dimensions, frame;
  while (offset + 8 <= bytes.length) {
    const type = ascii(bytes, offset, 4), length = u32(bytes, offset + 4), start = offset + 8;
    const end = start + length + (length & 1);
    if (end > bytes.length) fail('WebP truncado.');
    if (type === 'VP8X') {
      if (dimensions || offset !== 12 || length !== 10 || (bytes[start] & 0xc1) || bytes[start + 1] || bytes[start + 2] || bytes[start + 3]) fail('Cabecera WebP no válida.');
      if (bytes[start] & 2) fail('WebP animado no admitido; utiliza una imagen estática.');
      dimensions = checkDimensions(1 + u24(bytes, start + 4), 1 + u24(bytes, start + 7));
    } else if (type === 'VP8 ') {
      if (frame || length < 10 || (bytes[start] & 1) || ascii(bytes, start + 3, 3) !== '\x9d\x01\x2a') fail('Datos WebP no válidos.');
      frame = checkDimensions(u16(bytes, start + 6) & 0x3fff, u16(bytes, start + 8) & 0x3fff);
    } else if (type === 'VP8L') {
      if (frame || length < 5 || bytes[start] !== 0x2f || (bytes[start + 4] >>> 5)) fail('Datos WebP lossless no válidos.');
      frame = checkDimensions(1 + (bytes[start + 1] | ((bytes[start + 2] & 0x3f) << 8)), 1 + ((bytes[start + 2] >>> 6) | (bytes[start + 3] << 2) | ((bytes[start + 4] & 15) << 10)));
    }
    offset = end;
  }
  if (offset !== bytes.length || !frame || (dimensions && (dimensions.width !== frame.width || dimensions.height !== frame.height))) fail('WebP sin imagen o dimensiones coherentes.');
  return frame;
}

function decodeImage(bytes) {
  let mime, dimensions;
  if (bytes.length >= 8 && ascii(bytes, 0, 8) === '\x89PNG\r\n\x1a\n') { mime = 'image/png'; dimensions = readPNG(bytes); }
  else if (bytes[0] === 0xff && bytes[1] === 0xd8) { mime = 'image/jpeg'; dimensions = readJPEG(bytes); }
  else if (['GIF87a', 'GIF89a'].includes(ascii(bytes, 0, 6))) { mime = 'image/gif'; dimensions = readGIF(bytes); }
  else if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') { mime = 'image/webp'; dimensions = readWebP(bytes); }
  else fail('Sólo se admiten imágenes PNG, JPEG, WebP o GIF; no SVG ni HTML.');
  return { type: 'image', mime, bytes, ...dimensions };
}

function decodePlot(bytes) {
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { fail('El CSV no es UTF-8 válido.'); }
  const rows = text.trim().split(/\r?\n/);
  if (/^\s*x\s*,\s*y\s*$/i.test(rows[0])) rows.shift();
  if (rows.length < 2 || rows.length > GRAPHICS_LIMITS.points) fail('El CSV necesita entre 2 y 500 puntos.');
  const number = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  const points = rows.map((row, index) => {
    const cells = row.split(',').map(cell => cell.trim());
    if (cells.length !== 2 || !cells.every(cell => number.test(cell) && Number.isFinite(Number(cell)))) fail(`CSV no válido en la fila ${index + 1}: utiliza dos números finitos x,y.`);
    return { x: Number(cells[0]), y: Number(cells[1]) };
  });
  const bounds = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  for (const { x, y } of points) {
    bounds.minX = Math.min(bounds.minX, x); bounds.maxX = Math.max(bounds.maxX, x);
    bounds.minY = Math.min(bounds.minY, y); bounds.maxY = Math.max(bounds.maxY, y);
  }
  return { type: 'plot', points, bounds };
}

/**
 * Pure decoder. Returns null for another OSC namespace, throws Error for invalid
 * computo payloads, or returns {type:'image',mime,bytes,width,height} /
 * {type:'plot',points:[{x,y}],bounds:{minX,maxX,minY,maxY}}. Raster headers and
 * containers are checked here; the browser must also decode the actual pixels.
 */
export function decodeGraphicPayload(data) {
  if (typeof data !== 'string' || !data.startsWith(PREFIX)) return null;
  const end = data.indexOf(';', PREFIX.length);
  const type = data.slice(PREFIX.length, end < 0 ? data.length : end);
  if (!['image', 'plot'].includes(type) || end < 0) fail('Tipo de gráfico no válido; utiliza image o plot.');
  const bytes = decodeBase64(data.slice(end + 1));
  return type === 'image' ? decodeImage(bytes) : decodePlot(bytes);
}

const formatNumber = value => {
  const rounded = Number(value.toPrecision(4));
  return Number.isFinite(rounded) ? rounded.toString() : value.toString();
};
function makeAxis(min, max) {
  // Work in normalized coordinates: max - min can overflow for finite inputs.
  const divisor = Math.max(Math.abs(min), Math.abs(max)) || 1;
  let low = min / divisor, high = max / divisor;
  if (low === high) {
    low -= 0.1; high += 0.1;
    if (!Number.isFinite(low * divisor)) { low = min / divisor; high = low + 0.2; }
    if (!Number.isFinite(high * divisor)) { high = max / divisor; low = high - 0.2; }
  }
  return {
    position: value => (value / divisor - low) / (high - low),
    tick: fraction => ((1 - fraction) * low + fraction * high) * divisor,
    containsZero: low <= 0 && high >= 0,
  };
}

function makeCanvas(document, width, height, label) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  canvas.style.maxWidth = '100%'; canvas.style.height = 'auto';
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', label);
  canvas.textContent = label;
  const context = canvas.getContext('2d');
  if (!context) fail('Este navegador no dispone de Canvas 2D.');
  return { canvas, context };
}

function drawPlot(document, graphic) {
  const { points, bounds } = graphic;
  const label = `Gráfica de líneas, ${points.length} puntos. Eje x: ${formatNumber(bounds.minX)} a ${formatNumber(bounds.maxX)}. Eje y: ${formatNumber(bounds.minY)} a ${formatNumber(bounds.maxY)}.`;
  const { canvas, context: ctx } = makeCanvas(document, 800, 440, label);
  const left = 110, right = 765, top = 25, bottom = 375;
  const xAxis = makeAxis(bounds.minX, bounds.maxX), yAxis = makeAxis(bounds.minY, bounds.maxY);
  const x = value => left + xAxis.position(value) * (right - left);
  const y = value => bottom - yAxis.position(value) * (bottom - top);
  ctx.fillStyle = '#07110c'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = '12px monospace'; ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const ratio = i / 5, px = left + ratio * (right - left), py = bottom - ratio * (bottom - top);
    ctx.strokeStyle = '#29442b'; ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, bottom); ctx.moveTo(left, py); ctx.lineTo(right, py); ctx.stroke();
    ctx.fillStyle = '#d5ffca'; ctx.textAlign = 'center'; ctx.fillText(formatNumber(xAxis.tick(ratio)), px, bottom + 22);
    ctx.textAlign = 'right'; ctx.fillText(formatNumber(yAxis.tick(ratio)), left - 10, py + 4);
  }
  ctx.strokeStyle = '#89ab80'; ctx.beginPath();
  ctx.moveTo(left, top); ctx.lineTo(left, bottom); ctx.lineTo(right, bottom);
  if (xAxis.containsZero) { ctx.moveTo(x(0), top); ctx.lineTo(x(0), bottom); }
  if (yAxis.containsZero) { ctx.moveTo(left, y(0)); ctx.lineTo(right, y(0)); }
  ctx.stroke(); ctx.fillStyle = '#d5ffca'; ctx.textAlign = 'center';
  ctx.fillText('x', (left + right) / 2, 425); ctx.fillText('y', 30, (top + bottom) / 2);
  ctx.strokeStyle = '#b2fca4'; ctx.lineWidth = 2; ctx.beginPath();
  points.forEach((point, index) => { if (index) ctx.lineTo(x(point.x), y(point.y)); else ctx.moveTo(x(point.x), y(point.y)); });
  ctx.stroke();
  for (const point of points) { ctx.beginPath(); ctx.arc(x(point.x), y(point.y), 2.5, 0, Math.PI * 2); ctx.fill(); }
  return canvas;
}

/** Mount once. The parent owns run-button clicks and registers handleOSC at 1777. */
export function mountGraphics(document) {
  const get = id => {
    const element = document.getElementById(id);
    if (!element) fail(`Falta el elemento del panel: ${id}.`);
    return element;
  };
  const output = get('graphics-output'), status = get('graphics-status');
  const clearButton = get('graphics-clear'), exportButton = get('graphics-export');
  const runButtons = [get('graphics-run-image'), get('graphics-run-plot')];
  const view = document.defaultView || globalThis;
  const urls = view.URL || globalThis.URL;
  const BlobClass = view.Blob || globalThis.Blob;
  const objectURLs = new Set();
  let generation = 0, currentCanvas = null, cancelImage = null;
  status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); status.setAttribute('aria-atomic', 'true');
  function revoke(url) { if (objectURLs.delete(url)) urls.revokeObjectURL(url); }
  function clear() {
    generation++; currentCanvas = null;
    if (cancelImage) { const cancel = cancelImage; cancelImage = null; cancel(); }
    for (const url of objectURLs) revoke(url);
    output.replaceChildren(); status.textContent = 'Panel vacío. Los gráficos no se guardan automáticamente.';
    exportButton.disabled = true; clearButton.disabled = true;
  }
  function setReady(ready) { for (const button of runButtons) button.disabled = !ready; }
  function show(canvas, message, owner) {
    if (owner !== generation) return;
    currentCanvas = canvas; output.replaceChildren(canvas); status.textContent = message;
    exportButton.disabled = false; clearButton.disabled = false;
  }
  async function decodeBitmap(blob) {
    if (typeof view.createImageBitmap === 'function') return view.createImageBitmap(blob);
    const ImageClass = view.Image || globalThis.Image;
    if (!ImageClass || !urls.createObjectURL) fail('Este navegador no puede decodificar imágenes locales.');
    return new Promise((resolve, reject) => {
      const image = new ImageClass(), url = urls.createObjectURL(blob);
      objectURLs.add(url);
      let settled = false;
      const finish = (error, cancelled = false) => {
        if (settled) return;
        settled = true; image.onload = null; image.onerror = null; revoke(url);
        if (cancelImage === cancel) cancelImage = null;
        if (cancelled) image.src = '';
        if (error) reject(error); else resolve(image);
      };
      const cancel = () => finish(new Error('Decodificación cancelada.'), true);
      cancelImage = cancel;
      image.onload = () => finish(); image.onerror = () => finish(new Error('La imagen está dañada o no se puede decodificar.'));
      image.src = url;
    });
  }
  async function showImage(graphic, owner) {
    let bitmap;
    try {
      bitmap = await decodeBitmap(new BlobClass([graphic.bytes], { type: graphic.mime }));
      if (owner !== generation) return;
      const width = bitmap.naturalWidth ?? bitmap.width, height = bitmap.naturalHeight ?? bitmap.height;
      checkDimensions(width, height);
      const matches = width === graphic.width && height === graphic.height;
      const rotatedJPEG = graphic.mime === 'image/jpeg' && width === graphic.height && height === graphic.width;
      if (!matches && !rotatedJPEG) fail('Las dimensiones decodificadas no coinciden con la cabecera.');
      const label = `Imagen ${graphic.mime.slice(6).toUpperCase()}, ${width} × ${height} píxeles.`;
      const { canvas, context } = makeCanvas(document, width, height, label);
      context.drawImage(bitmap, 0, 0);
      show(canvas, label, owner);
    } catch (error) {
      if (owner === generation) { status.textContent = `Error: ${error.message || 'No se pudo decodificar la imagen.'}`; clearButton.disabled = false; }
    } finally { bitmap?.close?.(); }
  }
  function handleOSC(data) {
    if (typeof data !== 'string' || !data.startsWith(PREFIX)) return false;
    clear();
    const owner = generation;
    try {
      const graphic = decodeGraphicPayload(data);
      clearButton.disabled = false;
      if (graphic.type === 'plot') show(drawPlot(document, graphic), `Gráfica: ${graphic.points.length} puntos · 800 × 440 píxeles.`, owner);
      else { status.textContent = 'Decodificando imagen local…'; void showImage(graphic, owner); }
    } catch (error) { status.textContent = `Error: ${error.message}`; clearButton.disabled = false; }
    return true;
  }
  function exportPNG() {
    if (!currentCanvas) return;
    const canvas = currentCanvas, owner = generation;
    exportButton.disabled = true;
    try {
      canvas.toBlob(blob => {
        if (owner !== generation || canvas !== currentCanvas) return;
        exportButton.disabled = false;
        if (!blob) { status.textContent = 'Error: no se pudo exportar el PNG.'; return; }
        let url, link;
        try {
          url = urls.createObjectURL(blob); objectURLs.add(url);
          link = document.createElement('a'); link.href = url; link.download = 'computo-grafico.png'; link.hidden = true;
          document.body.appendChild(link); link.click();
          status.textContent = 'PNG exportado por solicitud. No hay guardado automático.';
        } catch { status.textContent = 'Error: este navegador no permite descargar el PNG.'; }
        finally {
          link?.remove();
          // Delay to let the browser start the explicit download; clear also revokes.
          if (url) (view.setTimeout || globalThis.setTimeout)(() => revoke(url), 1000);
        }
      }, 'image/png');
    } catch { if (owner === generation) { exportButton.disabled = false; status.textContent = 'Error: no se pudo exportar el PNG.'; } }
  }
  clearButton.addEventListener('click', clear);
  exportButton.addEventListener('click', exportPNG);
  clear(); setReady(false);
  return { handleOSC, clear, setReady };
}

function helperScript(name, kind, description) {
  return `#!/bin/sh
# OSC 1777 local, sin red ni guardado automatico.
die() { printf '%s\\n' '${name}: '"$1" >&2; exit 1; }
if [ "$#" -eq 1 ] && [ "$1" = --help ]; then
  printf '%s\\n' 'Uso: ${name} ARCHIVO' '${description}' 'Limite: 128 KiB. La sesion es temporal.'
  exit 0
fi
if [ "$#" -ne 1 ]; then printf '%s\\n' 'Uso: ${name} ARCHIVO (o --help)' >&2; exit 2; fi
[ -f "$1" ] && [ -r "$1" ] || die 'archivo no regular o no legible.'
bytes=$(wc -c < "$1") || die 'no se pudo leer el archivo.'
[ "$bytes" -gt 0 ] && [ "$bytes" -le 131072 ] || die 'archivo vacio o mayor de 128 KiB.'
payload=$(base64 < "$1") || die 'fallo de base64.'
payload=$(printf '%s' "$payload" | tr -d '\\n') || die 'fallo al preparar los datos.'
bytes=$(( (\${#payload} / 4) * 3 ))
case "$payload" in *==) bytes=$(( bytes - 2 ));; *=) bytes=$(( bytes - 1 ));; esac
[ "$bytes" -gt 0 ] && [ "$bytes" -le 131072 ] || die 'el archivo cambio o supera 128 KiB.'
printf '\\033]1777;computo;${kind};'
printf '%s' "$payload"
printf '\\007'
`;
}

// ASCII scripts are embedded as base64 so their binary printf escapes survive
// startup-shell transport. The command has no literal newlines.
const IMAGE_HELPER = helperScript('verimagen', 'image', 'Muestra PNG, JPEG, WebP o GIF (hasta 2048 por lado y 4 millones de pixeles).');
const PLOT_HELPER = helperScript('grafica', 'plot', 'Dibuja CSV UTF-8 x,y: cabecera opcional, numeros finitos, entre 2 y 500 puntos.');
export const GRAPHICS_INSTALL_COMMAND = `mkdir -p /usr/bin && printf '%s' '${btoa(IMAGE_HELPER)}' | base64 -d > /usr/bin/verimagen && printf '%s' '${btoa(PLOT_HELPER)}' | base64 -d > /usr/bin/grafica && chmod 755 /usr/bin/verimagen /usr/bin/grafica || { printf '%s\\n' 'Error: no se pudieron instalar verimagen y grafica.' >&2; false; }`;

// Real 8x8 multicolor PNG, generated locally, not SVG or a fetched asset.
export const GRAPHICS_IMAGE_DEMO_COMMAND = "printf '%s' 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAJUlEQVR4nGP87+bGAAOBPVxwNhMDDkC6BEugzU44Zz2DMS3sAACrEgSstSFXKAAAAABJRU5ErkJggg==' | base64 -d > /tmp/imagen.png && verimagen /tmp/imagen.png";
