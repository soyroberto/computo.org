// SPDX-License-Identifier: GPL-2.0-or-later
export function replaceTerminal(previous, TerminalClass, options) {
  previous?.dispose();
  return new TerminalClass(options);
}
