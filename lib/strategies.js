/* =====================================================================
   lib/strategies.js — Validation des stratégies saisies par l'admin.
   ===================================================================== */

import { HttpError } from "./http.js";
import * as v from "./validate.js";

// Filtres horaires (identiques à engine/strategies/time_filter.py)
const DAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche",
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const RANGE_RE = /^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/;

/** Vérifie les paramètres sensibles ; lève une erreur 400 lisible sinon. */
export function checkStrategyParams(params) {
  const days = params.excluded_days;
  if (days !== undefined) {
    if (!Array.isArray(days)) throw new HttpError(400, 'excluded_days doit être une liste, ex. ["samedi", "dimanche"]');
    for (const d of days) {
      if (!DAYS.includes(String(d).trim().toLowerCase())) throw new HttpError(400, `Jour inconnu dans excluded_days : ${d}`);
    }
  }
  const hours = params.excluded_hours;
  if (hours !== undefined) {
    if (!Array.isArray(hours)) throw new HttpError(400, 'excluded_hours doit être une liste, ex. ["23:00-05:00"]');
    for (const h of hours) {
      const m = RANGE_RE.exec(String(h));
      if (!m) throw new HttpError(400, `Plage horaire invalide : ${h} (format HH:MM-HH:MM)`);
      const [h1, m1, h2, m2] = m.slice(1).map(Number);
      if (h1 > 23 || h2 > 23 || m1 > 59 || m2 > 59) throw new HttpError(400, `Heure invalide dans : ${h}`);
      if (h1 * 60 + m1 === h2 * 60 + m2) throw new HttpError(400, `Plage vide : ${h}`);
    }
  }
  return params;
}

const VALIDATORS = {
  name: (x) => v.text(x, "Nom", 80),
  type: (x) => v.oneOf(x, "Type", v.STRATEGY_TYPES),
  symbol_id: (x) => v.int(x, "Symbole", 1, 1e9),
  timeframe: (x) => v.oneOf(x, "Unité de temps", v.TIMEFRAMES),
  description: (x) => v.text(x, "Description", 200, { optional: true }),
  params: (x) => {
    if (typeof x !== "object" || x === null || Array.isArray(x)) throw new HttpError(400, "Paramètres JSON invalides");
    return JSON.stringify(checkStrategyParams(x));
  },
  is_active: (x) => v.bool(x, "Active"),
};

const DEFAULTS = { params: {}, is_active: true, description: null };

/** partial = true pour un PATCH (seulement les champs envoyés). */
export function strategyFields(body, partial = false) {
  if (partial) return v.pick(body, VALIDATORS);
  const out = {};
  for (const [key, check] of Object.entries(VALIDATORS)) {
    out[key] = check(key in body ? body[key] : DEFAULTS[key]);
  }
  return out;
}
