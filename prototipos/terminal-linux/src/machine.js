// SPDX-License-Identifier: GPL-2.0-or-later
export const MACHINE = Object.freeze({ cols: 80, rows: 24, memory: 64 * 1024 * 1024, version: '0.2.0' });

export function buildOptions({ kernel, bios, vga, wasmFn, webEnabled = false, webProxy }) {
  if (webEnabled && !webProxy) throw new Error('El acceso educativo necesita la pasarela del laboratorio.');
  return {
    wasm_fn: wasmFn,
    memory_size: MACHINE.memory,
    vga_memory_size: 2 * 1024 * 1024,
    bios: { buffer: bios },
    vga_bios: { buffer: vga },
    bzimage: { buffer: kernel },
    filesystem: {},
    cmdline: 'console=ttyS0,115200n8 tsc=reliable mitigations=off random.trust_cpu=on',
    autostart: true,
    disable_keyboard: true,
    disable_mouse: true,
    disable_speaker: true,
    // v86's device factory creates only "ne2k" or "virtio" network devices.
    // "none" takes neither branch. The opt-in backend is HTTP-only, not a relay.
    net_device: webEnabled ? { type: 'ne2k', relay_url: 'fetch', cors_proxy: webProxy } : { type: 'none' },
  };
}

export function hasShellPrompt(text) {
  const tail = text.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').slice(-500);
  return /(?:^|[\r\n])(?:[^\s\r\n]{0,100} ?)[#%$] $/.test(tail);
}

export async function verifyBytes(bytes, expectedHash, subtle = globalThis.crypto.subtle) {
  const digest = await subtle.digest('SHA-256', bytes);
  const actual = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  if (actual !== expectedHash) throw new Error('La imagen descargada no coincide con su SHA-256. Recarga e inténtalo de nuevo.');
  return actual;
}

export function encodeInput(text) {
  return new TextEncoder().encode(text);
}

export function progressPercent(loaded, total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round(loaded / total * 100)));
}
