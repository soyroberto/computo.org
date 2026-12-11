/* SPDX-License-Identifier: GPL-2.0-or-later
 * computo.org browser integration, 2026. CPU code in yaAGC/ is unmodified.
 * Uses the documented embedded/peripheral API of Virtual AGC (Ronald Burkey).
 * This is an I/O bridge, NOT a replacement instruction interpreter.
 */
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include "yaAGC/yaAGC.h"
#include "yaAGC/agc_engine.h"

static agc_t cpu;
#define EVENT_CAP 16384
static int event_channel[EVENT_CAP], event_value[EVENT_CAP];
static double event_cycle[EVENT_CAP];
static unsigned event_head, event_tail, dropped, radar_requests;
#define INPUT_CAP 4096
static int counter_queue[INPUT_CAP], increment_queue[INPUT_CAP];
static unsigned input_head, input_tail;
static int radar_data;

/* Required peripheral hooks; the CPU itself decides when to call these. */
void ChannelOutput(agc_t *s, int channel, int value) {
  /* SocketAPI.c handles channel 7 here, not inside the instruction engine.
   * Without this latch, banks 040..043 are inaccessible and Luminary fails. */
  if (channel == 7) s->InputChannel[7] = s->OutputChannel7 = (value & 0160);
  if (channel == 013 && (value & 0600) == 0600 && !CmOrLm) {
    s->Erasable[0][042] = LastRhcPitch;
    s->Erasable[0][043] = LastRhcYaw;
    s->Erasable[0][044] = LastRhcRoll;
  }
  unsigned next = (event_head + 1) % EVENT_CAP;
  if (next == event_tail) { dropped++; return; }
  event_channel[event_head] = channel;
  event_value[event_head] = value & 077777;
  event_cycle[event_head] = (double)s->CycleCounter;
  event_head = next;
}
int ChannelInput(agc_t *s) {
  if (input_tail == input_head) return 0;
  UnprogrammedIncrement(s, counter_queue[input_tail], increment_queue[input_tail]);
  input_tail = (input_tail + 1) % INPUT_CAP;
  return 1; /* This unprogrammed sequence consumes one MCT, per NullAPI contract. */
}
void ChannelRoutine(agc_t *s) { (void)s; }
void ShiftToDeda(agc_t *s, int data) { (void)s; (void)data; }
void RequestRadarData(agc_t *s) {
  radar_requests++;
  s->Erasable[0][RegRNRAD] = radar_data & 077777;
}
void BacktraceAdd(agc_t *s, int cause) { (void)s; (void)cause; }
void UnblockSocket(int socket) { (void)socket; } /* No sockets/stdin in browser. */
FILE *rfopen(const char *name, const char *mode) { return fopen(name, mode); }

int bridge_init(void) {
  memset(&cpu, 0, sizeof(cpu));
  event_head = event_tail = dropped = radar_requests = 0;
  input_head = input_tail = 0;
  radar_data = 0;
  LastRhcPitch = LastRhcYaw = LastRhcRoll = 0;
  DebugDsky = DebugMode = InhibitAlarms = 0;
  CmOrLm = 0; /* LM, not Command Module */
  return agc_engine_init(&cpu, "/Luminary099.bin", NULL, 0);
}
void bridge_cycles(int count) {
  for (int i = 0; i < count; i++) agc_engine(&cpu);
}
double bridge_cycle_count(void) { return (double)cpu.CycleCounter; }
int bridge_event_pending(void) { return event_head != event_tail; }
int bridge_event_channel(void) { return event_channel[event_tail]; }
int bridge_event_value(void) { return event_value[event_tail]; }
double bridge_event_cycle(void) { return event_cycle[event_tail]; }
void bridge_event_pop(void) { if (event_head != event_tail) event_tail = (event_tail + 1) % EVENT_CAP; }
int bridge_dropped(void) { return (int)dropped; }

/* Same semantics as SocketAPI.c input: WriteIO and KEYRUPT/UPRUPT. */
int bridge_write_channel(int channel, int value) {
  if (channel < 0 || channel >= NUM_CHANNELS || value < 0 || value > 077777) return -1;
  WriteIO(&cpu, channel, value);
  if (channel == 015) {
    cpu.InterruptRequests[5] = 1;
    if ((value & 037) == 022) cpu.RestartLight = 0; /* Physical RSET line. */
  } else if (channel == 0173) {
    cpu.Erasable[0][RegINLINK] = value;
    cpu.InterruptRequests[7] = 1;
  } else if (channel == 0166) LastRhcPitch = value;
  else if (channel == 0167) LastRhcYaw = value;
  else if (channel == 0170) LastRhcRoll = value;
  return 0;
}
int bridge_read_channel(int channel) {
  if (channel < 0 || channel >= NUM_CHANNELS) return -1;
  return ReadIO(&cpu, channel) & 077777;
}
void bridge_pro(int pressed) {
  int value = ReadIO(&cpu, 032);
  value = pressed ? (value & ~020000) : (value | 020000);
  WriteIO(&cpu, 032, value); /* PRO is active-low, NOT a KEYRUPT key. */
}
/* Physical linear erasable addresses, preserving 16-bit central registers.
 * Fixed memory is intentionally separate (bank, offset), to avoid ambiguity
 * with the CPU's switched/unswitched 12-bit logical address map.
 */
int bridge_read_memory(int address) {
  if (address < 0 || address >= 8 * 0400) return -1;
  return ((uint16_t)cpu.Erasable[address / 0400][address % 0400]);
}
int bridge_read_fixed(int bank, int offset) {
  if (bank < 0 || bank >= 36 || offset < 0 || offset >= 02000) return -1;
  return cpu.Fixed[bank][offset] & 077777;
}
int bridge_latch(int row) { return (row >= 0 && row < 16) ? cpu.OutputChannel10[row] : -1; }
int bridge_flags(void) {
  return cpu.AllowInterrupt | (cpu.InIsr << 1) | (cpu.Standby << 2) |
         (cpu.RestartLight << 3) | (cpu.ParityFail << 4) | (cpu.CheckParity << 5);
}
int bridge_counter_increment(int counter, int type) {
  unsigned next = (input_head + 1) % INPUT_CAP;
  if (counter < 032 || counter > 060 || type < 0 || type > 6 || next == input_tail) return -1;
  counter_queue[input_head] = counter;
  increment_queue[input_head] = type;
  input_head = next;
  return 0;
}
void bridge_radar_data(int value) { radar_data = value & 077777; }
int bridge_radar_requests(void) { return radar_requests; }
