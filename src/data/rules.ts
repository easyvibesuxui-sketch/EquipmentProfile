/**
 * Charging rules (release policy) of Administration → Workflows → Rules (RAM Figma "Rules", "Create Rule Pick up",
 * "Create Rule Return"), each with three options (`tiers`), a time and the share of the day charged:
 * - Return: returned earlier than X → the return day is charged 0%, earlier than Y → 50%, earlier than Z → 100%
 *   (X < Y < Z; the earliest time that applies counts).
 * - Pick-up: picked up later than X → the pick-up day is charged 0%, later than Y → 50%, later than Z → 100%
 *   (X > Y > Z; the latest time that applies counts).
 * The Daily booking job: every day at `time`, a booking that ends today and is still In progress (green in the planner)
 * gets its end date moved to tomorrow: it was not brought back today, so the rental runs one more day. Completed,
 * Planned and Reserved bookings are left alone.
 * Mock data until the API exists.
 */
export type ChargingType = 'pickup' | 'return';
export type RuleType = ChargingType | 'daily';
/** A charging rule (the list) or the Daily booking job (the card). */
export type RuleKind = 'charging' | 'daily';
export const kindOf = (t: RuleType): RuleKind => (t === 'daily' ? 'daily' : 'charging');

/** One option of a charging rule: before (return) or after (pick-up) `time`, `percent` of the day is charged. */
export interface Tier { time: string; percent: number }

/** The three options a charging rule has, in order. */
export const TIER_COUNT = 3;
export const defaultPercents = [0, 50, 100];

export interface ChargingRule {
  id: string;
  type: RuleType;
  /** The Daily booking job's run time, "HH:MM" (24-hour); empty for a charging rule. */
  time: string;
  /** A charging rule's three options; empty for the Daily booking job. */
  tiers: Tier[];
  enabled: boolean;
  creator: string;
  /** ISO date (YYYY-MM-DD). */
  created: string;
}

export const ruleTypes: Record<RuleType, {
  /** In the list ("Rule" column). */
  name: string;
  /** On the Type switcher of the drawer. */
  option: string;
  /** "Condition" column and the time column's heading. */
  condition: string;
  /** Muted line above the options. */
  hint: string;
}> = {
  pickup: {
    name: 'Pick-up',
    option: 'Pick up',
    condition: 'Later than',
    hint: 'If equipment is picked up later than a time, the pick-up day is charged at its percentage. The latest time that applies counts.',
  },
  return: {
    name: 'Return',
    option: 'Return',
    condition: 'Earlier than',
    hint: 'If equipment is returned earlier than a time, the return day is charged at its percentage. The earliest time that applies counts.',
  },
  daily: {
    name: 'Daily booking job',
    option: 'Daily booking job',
    condition: 'In progress, ending today',
    hint: 'Every day at this time, bookings that end today and are still In progress move their end date to tomorrow. Completed, Planned and Reserved bookings are not changed.',
  },
};

export const currentAdmin = 'Max Mustermann';

/** The Daily booking job: one per organization, already running in RAM's admin; it sits in the card above the list. */
export const dailyJob: ChargingRule = { id: 'daily', type: 'daily', time: '23:00', tiers: [], enabled: true, creator: currentAdmin, created: '2027-12-15' };

/** Whether each time is past the one above: later for a return, earlier for a pick-up. */
export const inOrder = (type: ChargingType, earlier: string, later: string) => (type === 'return' ? later > earlier : later < earlier);

const pickupSets = [['16:00', '12:00', '08:00'], ['17:00', '14:00', '10:00'], ['18:00', '15:00', '12:00']];
const returnSets = [['08:00', '12:00', '16:00'], ['09:00', '13:00', '17:00'], ['10:00', '14:00', '18:00']];

/** The 15 rows of the Figma "Rules" frame: Pick-up and Return in turn, the 11th disabled. */
export const sampleRules: ChargingRule[] = Array.from({ length: 15 }, (_, i) => {
  const type: ChargingType = i % 2 === 0 ? 'pickup' : 'return';
  return {
    id: `r${i + 1}`,
    type,
    time: '',
    tiers: (type === 'pickup' ? pickupSets : returnSets)[i % 3].map((time, k) => ({ time, percent: defaultPercents[k] })),
    enabled: i !== 10,
    creator: currentAdmin,
    created: `2028-01-${String(i + 1).padStart(2, '0')}`,
  };
});

/** Accepts "9", "930", "0930", "9:30", "09:30"; returns "09:30", or null when it is not a time of day. */
export function parseTime(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  let h: number;
  let m: number;
  const colon = /^(\d{1,2}):(\d{1,2})$/.exec(s);
  if (colon) { h = Number(colon[1]); m = Number(colon[2]); } else if (/^\d{1,4}$/.test(s)) {
    if (s.length <= 2) { h = Number(s); m = 0; } else { h = Number(s.slice(0, -2)); m = Number(s.slice(-2)); }
  } else return null;
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
