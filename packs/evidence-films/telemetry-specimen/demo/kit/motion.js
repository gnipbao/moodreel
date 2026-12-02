// Written by `moodreel kit` from the project's measurements. Edit freely: the comments say where each came from.

import { tween, stagger, value } from './core.js';

// measure/motion.json grammar
export const MOTION = {
  "enter": null,
  "exit": {
    "ease": null,
    "duration": 0.6,
    "count": 1,
    "unread": "no ease was read with confidence; take it from STYLE.md or the references by eye",
    "vocabulary": {
      "scale-pop+drift-x+rise": 1
    }
  },
  "move": {
    "ease": null,
    "duration": 0.533,
    "count": 9,
    "unread": "no ease was read with confidence; take it from STYLE.md or the references by eye",
    "vocabulary": {
      "scale-pop+move-x": 4,
      "scale-pop+move-x+move-y": 3,
      "scale-pop": 1,
      "move-x+move-y": 1
    }
  },
  "count": null,
  "stagger": null,
  "letters": null,
  "hold": 0.333,
  "shot": 0.533,
  "transitions": {
    "cuts": 1,
    "dissolves": 1,
    "dips": 0,
    "dissolve": 0.133,
    "dip": null,
    "dip_colours": []
  },
  "density": 0.4,
  "on": 1,
  "camera": {
    "zoom": {
      "count": 1,
      "duration_s": {
        "n": 1,
        "median": 0.333,
        "p25": 0.333,
        "p75": 0.333
      },
      "eases": [
        "circ.in"
      ],
      "range": {
        "n": 1,
        "median": 0.208,
        "p25": 0.208,
        "p75": 0.208
      }
    },
    "pany": {
      "count": 1,
      "duration_s": {
        "n": 1,
        "median": 0.4,
        "p25": 0.4,
        "p75": 0.4
      },
      "eases": [
        "power1.in"
      ],
      "range": {
        "n": 1,
        "median": 30.504,
        "p25": 30.504,
        "p75": 30.504
      }
    }
  },
  "loop": null,
  "particles": null,
  "beat": null
};

const role = r => ({ ...MOTION?.[r], ease: MOTION?.[r]?.ease ?? 'power2.out' });

// progress (0-1) of an element's entrance / exit / move that starts at `at`; i staggers it within a group
export const enter = (t, at, i = 0) => tween(t, MOTION?.stagger ? stagger(at, MOTION.stagger.interval, i) : at,
  role('enter').duration ?? 0.5, role('enter').ease);
export const exit = (t, at, i = 0) => tween(t, MOTION?.stagger ? stagger(at, MOTION.stagger.interval, i) : at,
  role('exit').duration ?? 0.4, role('exit').ease);
export const move = (t, at) => tween(t, at, role('move').duration ?? 0.6, role('move').ease);
// a number counting from `from` to `to`, starting at `at`, on the references' counting curve (print it as
// MOTION.count.format says: '#,###' groups thousands, '#.#' keeps one decimal)
export const count = (t, at, from, to) => value(t, at, role('count').duration ?? 1.2, from, to, role('count').ease);
// an ambient loop, -1..1, at the references' period (MOTION.loop also has how far they bob, pulse or breathe)
export const loop = (t, period = MOTION?.loop?.period ?? 2, phase = 0) => Math.sin(2 * Math.PI * (t / period + phase));
// the time of beat n on the references' grid (n may be fractional: 2.5 is the off-beat after beat 2)
export const beat = n => (MOTION?.beat?.phase ?? 0) + n * (MOTION?.beat?.period ?? 0.5);
