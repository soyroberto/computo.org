// SPDX-License-Identifier: GPL-2.0-or-later
const categories = [
  ['Texto y edición', 'awk basename cat cmp comm cut diff dos2unix ed egrep expand fgrep fold grep head hexdump less more nl od paste printf rev sed sort strings tac tail tee tr unexpand uniq unix2dos vi wc'],
  ['Archivos y directorios', 'chattr chgrp chmod chown chroot cp cpio dirname du find install link ln ls lsattr mkdir mktemp mv pwd readlink realpath rm rmdir shred split stat touch tree truncate unlink xargs'],
  ['Compresión y sumas', 'ar base32 base64 bunzip2 bzcat bzip2 cksum gunzip gzip lzcat lzma lzop lzopcat md5sum sha1sum sha256sum sha3sum sha512sum sum tar uncompress unlzma unlzop unxz unzip uudecode uuencode xz xzcat zip'],
  ['Procesos y sistema', 'df dmesg free fuser hostname id iostat kill killall killall5 logname lsof nice nproc pidof pmap printenv ps pstree renice setsid sleep sync time timeout top tty uptime users watch who whoami'],
  ['Shell y herramientas', '[ [[ ash bash bc beep cal clear date dc echo env expr factor false getopt hd help hush microcom reset script scriptreplay seq sh shuf stty test true ts unshare usleep which yes'],
  ['Jugar con caracteres', 'banner'],
  ['Imágenes y gráficos', 'grafica verimagen'],
];
const byCommand = new Map(categories.flatMap(([label, names]) => names.split(' ').map(name => [name, label])));

export function parseCommands(text) {
  return [...new Set(text.split(/\r?\n/).map(name => name.trim()).filter(Boolean))].sort();
}

export function groupCommands(commands, query = '') {
  const needle = query.trim().toLowerCase();
  const groups = new Map();
  for (const label of [...categories.map(([label]) => label), 'Otras utilidades']) groups.set(label, []);
  for (const name of commands) {
    if (!name.toLowerCase().includes(needle)) continue;
    groups.get(byCommand.get(name) || 'Otras utilidades').push(name);
  }
  return [...groups].filter(([, names]) => names.length).map(([label, names]) => ({ label, names }));
}

export function helpCommand(name) {
  if (name === 'banner') return 'banner --help';
  if (name === 'busybox') return 'busybox --help';
  if (name === 'verimagen' || name === 'grafica') return `${name} --help`;
  return `busybox ${name} --help`;
}

export async function mountCatalog(document, fetcher = fetch) {
  const count = document.getElementById('command-count');
  const search = document.getElementById('command-search');
  const container = document.getElementById('command-groups');
  const help = document.getElementById('command-help');
  try {
    const response = await fetcher(new URL('../vendor/linux/commands.json', import.meta.url));
    if (!response.ok) throw new Error(`Catálogo HTTP ${response.status}`);
    const installed = await response.json();
    if (!Array.isArray(installed) || installed.some(name => typeof name !== 'string')) throw new Error('Formato de catálogo no válido');
    const commands = parseCommands(installed.join('\n'));
    if (!commands.length) throw new Error('Catálogo vacío');
    function render() {
      const groups = groupCommands(commands, search.value);
      const shown = groups.reduce((total, group) => total + group.names.length, 0);
      count.textContent = search.value.trim() ? `${shown} de ${commands.length} comandos` : `${commands.length} comandos instalados`;
      const sections = groups.map(({ label, names }) => {
        const section = document.createElement('section');
        section.className = 'command-group';
        const heading = document.createElement('h3');
        heading.textContent = `${label} · ${names.length}`;
        const list = document.createElement('div');
        list.className = 'command-names';
        for (const name of names) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = name;
          button.setAttribute('aria-label', `Ver cómo pedir ayuda de ${name}`);
          button.addEventListener('click', () => {
            const code = document.createElement('code');
            code.textContent = helpCommand(name);
            help.replaceChildren('Escribe en Linux: ', code);
          });
          list.append(button);
        }
        section.append(heading, list);
        return section;
      });
      if (!sections.length) {
        const empty = document.createElement('p');
        empty.textContent = 'No hay comandos con ese nombre en esta imagen.';
        sections.push(empty);
      }
      container.replaceChildren(...sections);
    }
    search.addEventListener('input', render);
    render();
  } catch {
    search.disabled = true;
    count.textContent = 'Consulta la lista directamente en Linux con busybox --list.';
  }
}
