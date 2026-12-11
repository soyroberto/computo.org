// SPDX-License-Identifier: GPL-2.0-or-later
import { GRAPHICS_INSTALL_COMMAND } from './graphics.js';

export function startupCommands() {
  // BusyBox's interactive line editor has a smaller limit than its script parser.
  // Transfer the startup script as short base64 lines, then source it in Linux.
  const script = `${GRAPHICS_INSTALL_COMMAND.trim()}; export TERM=vt100; stty cols 80 rows 24; PS1='linux@computo:\\w # '; printf '\\033[2J\\033[H'; uname -sr; printf '\\nTu Linux vive en esta pestana. Escribe un comando.\\n'\n`;
  const encoded = btoa(script);
  const chunks = encoded.match(/.{1,400}/g) || [];
  const lines = chunks.map((chunk, i) => `printf '%s' '${chunk}' ${i ? '>>' : '>'} /tmp/.computo-startup.b64`);
  lines.push('base64 -d /tmp/.computo-startup.b64 > /tmp/.computo-startup.sh; . /tmp/.computo-startup.sh; rm -f /tmp/.computo-startup.b64 /tmp/.computo-startup.sh');
  return lines.join('\n') + '\n';
}
