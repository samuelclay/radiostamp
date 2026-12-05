import { type Placement, around } from "./lib/place"

// WHERE EVERYTHING SITS ON THE STICK.
//
// Positions are written as "mm from the tip" (the end that goes in the dock)
// and "mm off the centre line", then shifted so the board centre is 0,0.
//
// Order from the tip:
//   dock pads -> charger -> FM chip -> antenna-wire socket -> main chip
//   -> antenna on the lower long edge -> Wi-Fi chip -> cell socket.
//
// The charger and the FM chip sit at the dock end, so the many lines between
// them and the main chip never have to pass the Wi-Fi chip (the first layout
// had them at the cell end, and 25 connections had to squeeze past that
// chip; the board could not be routed). Only the cell's power line now runs
// the length of the board.
//
// The antenna sits between the two radio chips so neither radio trace has to
// pass a chip. The strip of board above it carries everything else across.

// Zone anchors, in mm from the tip.
const U4_T = 10.0 // charger
const U5_T = U4_T + 7.95 // FM chip
const J3_T = U5_T + 5.9 // antenna-wire socket
const U1_T = J3_T + 8.35 // main chip
const SWITCH_T = U1_T + 9.75 // antenna switch
const WINDOW_T = U1_T + 12.2 // start of the antenna's copper-free window
const U2_T = U1_T + 23.23 // Wi-Fi chip
const J2_T = U2_T + 11.57 // cell socket

export const BOARD_LENGTH = +(J2_T + 5.2).toFixed(1)
// 13 mm: at 11 mm the two 6 mm chips left no room beside their pins for the
// vias every signal needs, and the board could not be routed.
export const BOARD_WIDTH = 13
// 6 copper layers: top for parts, layer 2 a solid ground plane, four for
// routing. With 4 layers (two for routing) the best run left 5 of the 178
// connections unrouted at this width: the main chip's own vias fence it in,
// and about 24 board-length lines have to pass it.
export const BOARD_LAYERS = 6
/** Every layer below the top one, by tscircuit's names. */
export const LOWER_LAYERS = [...Array.from({ length: BOARD_LAYERS - 2 }, (_, i) => `inner${i + 1}`), "bottom"]
/** y of the lower long edge, where the antenna sits. */
const EDGE = -BOARD_WIDTH / 2
const HALF = BOARD_LENGTH / 2

/** Distance from the tip -> board x. */
const t = (mm: number) => +(mm - HALF).toFixed(3)

// ---- Main chip and the parts Nordic's layout keeps beside it ----
// The main chip, its radio chain and the antenna switch share one line, set
// a little above centre: the chip's lower pin row carries most of the long
// signals and needs room for two rows of vias before the board edge.
const RADIO_Y = -0.4
const U1 = { x: t(U1_T), y: RADIO_Y }

/** Main-chip parts, relative to the chip centre. Reused on the display board. */
export const nrf54CoreSpots: Placement = {
  U1: { x: 0, y: 0 },
  // DC/DC converter, above the chip's top-left pins
  L101: { x: -1.5, y: 5.25 },
  C111: { x: -1.1, y: 6.38, rot: 180 },
  FB101: { x: 0.35, y: 6.38 },
  C112: { x: 1.8, y: 6.38 },
  C113: { x: 0.3, y: 5.25, rot: 270 },
  C110: { x: -3.65, y: 4.3, rot: 180 },
  C103: { x: -3.85, y: 5.3, rot: 180 },
  // 32.768 kHz crystal and left-side decoupling
  X102: { x: -5.0, y: 2.0, rot: 270 },
  // upright, one pad in line with its supply pin: the pins either side keep
  // room for their vias
  C104: { x: -5.0, y: -1.07, rot: 90 },
  // right side: decoupling, reset, 32 MHz crystal
  C107: { x: 4.75, y: -4.0 },
  // 0.2 mm further out than the pins need, so each pin has room for a via
  C108: { x: 4.8, y: 2.2 },
  C105: { x: 4.8, y: 1.0 },
  // reset parts: kept clear of the pins so their vias have room
  C114: { x: 5.6, y: -2.95 },
  R101: { x: 5.6, y: -2.1 },
  X101: { x: 7.0, y: 3.3 },
  // radio matching chain, in a straight line out of the antenna pin
  L102: { x: 4.6, y: 0.2 },
  C101: { x: 5.7, y: -0.9, rot: 270 },
  L103: { x: 6.05, y: 0.2 },
  C102: { x: 6.7, y: 1.3, rot: 90 },
  L104: { x: 7.5, y: 0.2 },
  C106: { x: 8.2, y: -0.9, rot: 270 },
}

// ---- Antenna, switch and tuning parts ----
// The antenna needs a copper-free window 4 mm along the edge and 6 mm deep.
export const ANT_WINDOW = { x0: t(WINDOW_T), width: 4, depth: 6 }
const rf: Placement = {
  U6: { x: t(SWITCH_T), y: RADIO_Y, rot: 180 },
  C301: { x: t(SWITCH_T - 0.8), y: RADIO_Y - 1.35, rot: 270 },
  Z302: { x: t(WINDOW_T - 1.75), y: EDGE + 2.95, rot: 90 },
  Z301: { x: t(WINDOW_T - 1.05), y: EDGE + 1.85 },
  Z303: { x: t(WINDOW_T - 0.65), y: EDGE + 3.15, rot: 90 },
  ANT1: { x: t(WINDOW_T + 2), y: EDGE + 1.2 },
  R301: { x: t(WINDOW_T + 2.2), y: 2.1 },
}

// ---- Wi-Fi chip, turned so its radio pin faces the antenna ----
// Offsets start from Nordic's own pick-and-place file and are re-flowed to
// fit a narrow board.
const U2 = { x: t(U2_T), y: 1.0 }
const wifiSpots: Placement = {
  U2: { x: 0, y: 0, rot: -90 },
  // towards the antenna: filter, power-amplifier supply capacitors
  F201: { x: -4.65, y: -1.0, rot: 180 },
  // C214 just below its pin (SXLDO); C212 below it for the pin below
  C214: { x: -4.6, y: -2.1, rot: 180 },
  C212: { x: -4.45, y: -3.05, rot: 180 },
  C211: { x: -5.25, y: -4.3, rot: 180 },
  C206: { x: -4.45, y: -5.8, rot: 180 },
  C217: { x: -4.45, y: 2.2, rot: 180 },
  C218: { x: -5.2, y: 3.4, rot: 180 },
  R201: { x: -4.7, y: 0.25 },
  R202: { x: -4.7, y: 1.25 },
  // Below the chip, each capacitor straight under its own pin. C213 and C215
  // sit close; C203's pin is between theirs, so it sits further down and its
  // trace runs between them. The crystal is turned so XON drops straight
  // into it; the two capacitors right of it take the next two pins.
  C213: { x: -1.8, y: -4.48, rot: 270 },
  C215: { x: -1.0, y: -4.48, rot: 270 },
  C203: { x: -1.4, y: -6.0, rot: 270 },
  X201: { x: 0.45, y: -5.35, rot: 90 },
  C216: { x: 2.17, y: -4.76, rot: 270 },
  C205: { x: 3.17, y: -4.71, rot: 270 },
  // away from the antenna: the chip's own buck converter
  C201: { x: 5.95, y: -3.6 },
  L201: { x: 7.6, y: -1.45 },
  C202: { x: 9.0, y: -3.7, rot: 180 },
  C208: { x: 4.6, y: -0.6 },
  C204: { x: 5.2, y: 0.6 },
  C210: { x: 5.75, y: 1.55 },
  C209: { x: 5.3, y: 3.4 },
  C207: { x: 8.4, y: 1.6 },
}

// ---- Charger ----
const U4 = { x: t(U4_T), y: 0.2 }
const powerSpots: Placement = {
  U4: { x: 0, y: 0 },
  L401: { x: -1.5, y: 3.9, rot: 180 },
  C405: { x: -3.6, y: 1.2, rot: 270 },
  C403: { x: 1.9, y: 3.75 },
  // Right-hand column in the same order as the pins it serves (NTC, VBAT,
  // VSYS, VBUS from the bottom up), far enough out for a via at each pin.
  C401: { x: 4.7, y: 2.12 },
  C402: { x: 4.7, y: 0.65 },
  C404: { x: 4.15, y: -0.57 },
  R402: { x: 4.3, y: -1.53 },
  // Two rows under the charger, low enough for two rows of vias at its pins
  R403: { x: -2.05, y: -3.7 },
  R401: { x: 1.85, y: -3.7 },
  R404: { x: -2.05, y: -4.7 },
  C406: { x: -0.1, y: -4.7 },
  // I2C pull-ups share those rows
  R3: { x: -0.1, y: -3.7 },
  R4: { x: 1.85, y: -4.7, rot: 180 },
}

// ---- FM chip ----
const U5 = { x: t(U5_T), y: -2.0 }
const fmSpots: Placement = {
  U5: { x: 0, y: 0, rot: 180 },
  C502: { x: -0.25, y: 2.6 },
  C501: { x: -0.25, y: 3.65 },
  R501: { x: 1.7, y: 2.6 },
  L501: { x: 2.75, y: 0.6, rot: 90 },
}

export const stickSpots: Placement = {
  ...around(U1.x, U1.y, nrf54CoreSpots),
  ...rf,
  ...around(U2.x, U2.y, wifiSpots),
  ...around(U4.x, U4.y, powerSpots),
  ...around(U5.x, U5.y, fmSpots),

  // sockets (origin = the two signal pads; the mouth is about 5 mm from them)
  // J3 opens across the board: the strip above it stays empty for its plug.
  J3: { x: t(J3_T), y: EDGE + 1.1, rot: 180 },
  J2: { x: t(J2_T), y: 0, rot: 90 }, // opens off the end, to the cell

  // tip: dock pads on the back, their protection and resistors on the front
  J1: { x: t(3.5), y: 0 },
  U8: { x: t(1.6), y: 0, rot: 90 },
  // (1.6 mm clear of U8, whose vias can only sit between the dock pads)
  R1: { x: t(4.7), y: -0.6, rot: 180 },
  R2: { x: t(4.7), y: 0.6, rot: 180 },
  // Test pads on the back, each under a part that no via can sit beneath
  // anyway (a crystal and two inductors), so they cost no routing room.
  TP1: { x: t(U1_T + 7.0), y: RADIO_Y + 3.3 }, // under X101
  TP2: { x: t(U4_T - 1.5), y: 4.1 }, // under L401
  TP3: { x: t(U2_T + 7.6), y: -0.45 }, // under L201

  // motion sensor and the Wi-Fi logic switch, in the strip above the antenna
  U3: { x: t(U1_T + 9.8), y: 3.8 },
  C1: { x: t(U1_T + 11.8), y: 3.8, rot: 90 },
  U7: { x: t(WINDOW_T + 2.2), y: 3.85, rot: 180 },
}
