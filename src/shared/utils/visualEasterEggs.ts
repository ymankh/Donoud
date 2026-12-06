export type VisualEggId =
  | "full-moon-wolf"
  | "ramadan-fanoos"
  | "eid-lights"
  | "midnight-owl"
  | "black-swan"
  | "solstice-aurora"
  | "swan-flight"
  | "meteor-catcher"
  | "let-it-snow"
  | "starlight";

export const VISUAL_EGG_IDS: readonly VisualEggId[] = [
  "full-moon-wolf",
  "ramadan-fanoos",
  "eid-lights",
  "midnight-owl",
  "black-swan",
  "solstice-aurora",
  "swan-flight",
  "meteor-catcher",
  "let-it-snow",
  "starlight",
] as const;

export const VISUAL_EGG_EVENT = "donoud-visual-egg-changed";

let activeOverride: VisualEggId | null = null;
const listeners = new Set<() => void>();

export const setVisualEggOverride = (egg: VisualEggId | null) => {
  activeOverride = egg;
  listeners.forEach((fn) => fn());
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(VISUAL_EGG_EVENT, { detail: egg }));
  }
};

export const getVisualEggOverride = (): VisualEggId | null => activeOverride;

export const subscribeVisualEggOverride = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const getUrlVisualEggOverride = (): VisualEggId | null => {
  if (typeof window === "undefined") return null;
  const param = new URLSearchParams(window.location.search).get("egg");
  if (param && (VISUAL_EGG_IDS as readonly string[]).includes(param)) {
    return param as VisualEggId;
  }
  return null;
};

const REFERENCE_NEW_MOON_DAYS = Date.UTC(2000, 0, 6, 18, 14) / 86_400_000;
const SYNODIC_MONTH_DAYS = 29.530588853;

/** Approximate lunar phase in [0, 1), where ~0.5 is full moon. Reference: Jan 6 2000 18:14 UTC new moon. */
export const getMoonPhase = (date = new Date()): number => {
  const daysSinceRef = date.getTime() / 86_400_000 - REFERENCE_NEW_MOON_DAYS;
  return (
    (((daysSinceRef % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) %
      SYNODIC_MONTH_DAYS) /
    SYNODIC_MONTH_DAYS
  );
};

export const isFullMoon = (date = new Date()): boolean => {
  const phase = getMoonPhase(date);
  return phase >= 0.47 && phase <= 0.53;
};

export const getIslamicDateParts = (
  date = new Date()
): { month: number; day: number } | null => {
  const calendars = ["en-u-ca-islamic-umalqura", "en-u-ca-islamic"];
  for (const locale of calendars) {
    try {
      const parts = new Intl.DateTimeFormat(locale, {
        month: "numeric",
        day: "numeric",
        numberingSystem: "latn",
      }).formatToParts(date);
      const month = Number(parts.find((p) => p.type === "month")?.value);
      const day = Number(parts.find((p) => p.type === "day")?.value);
      if (Number.isFinite(month) && Number.isFinite(day) && month > 0 && day > 0) {
        return { month, day };
      }
    } catch {
      // Fallback to next calendar
    }
  }
  return null;
};

export const isRamadan = (date = new Date()): boolean => {
  const islamic = getIslamicDateParts(date);
  return islamic?.month === 9;
};

export const isEid = (date = new Date()): boolean => {
  const islamic = getIslamicDateParts(date);
  if (!islamic) return false;
  const isEidAlFitr = islamic.month === 10 && islamic.day >= 1 && islamic.day <= 3;
  const isEidAlAdha = islamic.month === 12 && islamic.day >= 10 && islamic.day <= 13;
  return isEidAlFitr || isEidAlAdha;
};

export const isFriday13th = (date = new Date()): boolean =>
  date.getDay() === 5 && date.getDate() === 13;

export const isSolstice = (date = new Date()): boolean => {
  const m = date.getMonth();
  const d = date.getDate();
  return (m === 11 && (d === 21 || d === 22)) || (m === 5 && (d === 20 || d === 21));
};

export const isMeteorShower = (date = new Date()): boolean => {
  const m = date.getMonth();
  const d = date.getDate();
  // Perseids (Aug 11-13) or Geminids (Dec 13-14)
  return (m === 7 && d >= 11 && d <= 13) || (m === 11 && (d === 13 || d === 14));
};

export const isMidnightHour = (date = new Date()): boolean => date.getHours() === 0;

/**
 * Resolves the single active visual easter egg by priority so effects never clash.
 * Priority: Explicit override / URL ?egg= > Search triggers > Ramadan > Eid > Full Moon > Friday 13th > Solstice > Meteor Shower > Midnight Owl.
 */
export const resolveActiveVisualEgg = (
  searchQuery = "",
  date = new Date()
): VisualEggId | null => {
  const override = getVisualEggOverride() ?? getUrlVisualEggOverride();
  if (override) return override;

  const q = searchQuery.trim().toLocaleLowerCase();
  if (q === "let it snow" || q === "ثلج") return "let-it-snow";
  if (q === "starlight" || q === "ضوء النجوم") return "starlight";
  if (q === "black swan" || q === "بجعة سوداء") return "black-swan";

  if (isRamadan(date)) return "ramadan-fanoos";
  if (isEid(date)) return "eid-lights";
  if (isFullMoon(date)) return "full-moon-wolf";
  if (isSolstice(date)) return "solstice-aurora";
  if (isMeteorShower(date)) return "meteor-catcher";
  if (isMidnightHour(date)) return "midnight-owl";

  return null;
};

export const isVisualEggKey = (key: string): key is VisualEggId =>
  (VISUAL_EGG_IDS as readonly string[]).includes(key);
