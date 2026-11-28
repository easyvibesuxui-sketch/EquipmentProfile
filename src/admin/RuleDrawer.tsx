import { useEffect, useState } from 'react';
import { Button, Switch, TextField } from '@syn/design-system';
import { PanelDrawer } from '../shared/PanelDrawer';
import { ChoiceSwitch } from '../shared/forms';
import {
  TIER_COUNT, defaultPercents, inOrder, kindOf, parseTime, ruleTypes,
  type ChargingRule, type ChargingType, type RuleKind, type RuleType,
} from '../data/rules';

/** Form values: times and percentages are the raw text of their fields. */
interface TierDraft { time: string; percent: string }
export interface RuleForm { type: RuleType; time: string; tiers: Array<{ time: string; percent: number }>; enabled: boolean }
interface Draft { type: RuleType; time: string; tiers: TierDraft[]; enabled: boolean }

const blankTiers = (): TierDraft[] => defaultPercents.map((p) => ({ time: '', percent: String(p) }));
const blank = (kind: RuleKind): Draft => (kind === 'daily'
  ? { type: 'daily', time: '23:00', tiers: [], enabled: true }
  : { type: 'pickup', time: '', tiers: blankTiers(), enabled: true });
const fromRule = (r: ChargingRule): Draft => ({
  type: r.type, time: r.time, enabled: r.enabled,
  tiers: r.tiers.length ? r.tiers.map((t) => ({ time: t.time, percent: String(t.percent) })) : blankTiers(),
});

const parsePercent = (raw: string): number | null => {
  if (!/^\d{1,3}$/.test(raw.trim())) return null;
  const n = Number(raw);
  return n <= 100 ? n : null;
};

const chargingTypes: ChargingType[] = ['pickup', 'return'];
const ordinal = ['first', 'second', 'third'];

/**
 * Create / Edit Rule. A charging rule follows Figma "Create Rule Pick up" (10562:37833) and "Create Rule Return"
 * (10563:41093): the Type switcher, the muted explanation, then three options, each a time ("Later than" /
 * "Earlier than") and the share of the day charged (0, 50 and 100% to start), and the Status box. The Daily booking
 * job has the same drawer without the Type: its logic is fixed, so the muted line says what it does and only the time
 * it runs and Status can change.
 */
export function RuleDrawer({ open, kind, rule, onClose, onSubmit }: {
  open: boolean;
  /** Which kind a new rule is; an existing `rule` decides for itself. */
  kind: RuleKind;
  rule: ChargingRule | null;
  onClose: () => void;
  onSubmit: (form: RuleForm) => void;
}) {
  const [form, setForm] = useState<Draft>(() => blank(kind));
  const [touched, setTouched] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) return;
    setForm(rule ? fromRule(rule) : blank(kind));
    setTouched(new Set());
  }, [open, rule, kind]);

  const daily = kindOf(form.type) === 'daily';
  const type = ruleTypes[form.type];
  const noun = daily ? 'Daily Booking Job' : 'Rule';
  const touch = (key: string) => setTouched((t) => new Set(t).add(key));
  const setTier = (i: number, patch: Partial<TierDraft>) => setForm((f) => ({ ...f, tiers: f.tiers.map((t, k) => (k === i ? { ...t, ...patch } : t)) }));

  // Daily job: one run time.
  const runTime = parseTime(form.time);
  const runError = touched.has('time') && form.time.trim() && !runTime ? 'Enter a time between 00:00 and 23:59' : undefined;

  // Charging rule: three options, each time past the one above (later for a return, earlier for a pick-up).
  const times = form.tiers.map((t) => parseTime(t.time));
  const percents = form.tiers.map((t) => parsePercent(t.percent));
  const timeErrors = form.tiers.map((t, i) => {
    if (!touched.has(`t${i}`) || !t.time.trim()) return undefined;
    if (!times[i]) return 'Enter a time between 00:00 and 23:59';
    const prev = times[i - 1];
    if (i > 0 && prev && !inOrder(form.type as ChargingType, prev, times[i]!)) {
      return form.type === 'return' ? `Later than option ${i}` : `Earlier than option ${i}`;
    }
    return undefined;
  });
  const percentErrors = form.tiers.map((_, i) => (touched.has(`p${i}`) && percents[i] === null ? '0 to 100' : undefined));
  const tiersValid = form.tiers.length === TIER_COUNT && times.every(Boolean) && percents.every((p) => p !== null)
    && times.every((t, i) => i === 0 || inOrder(form.type as ChargingType, times[i - 1]!, t!));

  const valid = daily ? !!runTime : tiersValid;
  const value = (): RuleForm => (daily
    ? { type: form.type, time: runTime!, tiers: [], enabled: form.enabled }
    : { type: form.type, time: '', tiers: times.map((t, i) => ({ time: t!, percent: percents[i]! })), enabled: form.enabled });
  const snapshot = (r: RuleForm) => JSON.stringify([r.type, r.time, r.tiers, r.enabled]);
  const changed = !rule || !valid || snapshot(value()) !== snapshot(rule);

  const submit = () => {
    if (!valid) { setTouched(new Set(['time', ...form.tiers.flatMap((_, i) => [`t${i}`, `p${i}`])])); return; }
    onSubmit(value());
    onClose();
  };

  return (
    <PanelDrawer
      open={open}
      onClose={onClose}
      title={`${rule ? 'Edit' : 'Create'} ${noun}`}
      className="ep-rule-drawer"
      footer={(
        <>
          <button type="button" className="ep-form-discard" onClick={onClose}>Discard</button>
          <Button className="ep-panel-drawer__submit" disabled={!valid || !changed} onClick={submit}>{rule ? 'Update' : 'Create'}</Button>
        </>
      )}
    >
      <form className="ep-rule-form" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
        {!daily && (
          <div className="ep-rule-form__type">
            <span className="ep-rule-form__heading" id="ep-rule-type-l">Type</span>
            <ChoiceSwitch
              labelledBy="ep-rule-type-l" value={form.type as ChargingType} onChange={(v) => setForm((f) => ({ ...f, type: v }))}
              options={chargingTypes.map((t) => ({ value: t, label: ruleTypes[t].option }))}
            />
          </div>
        )}

        {daily ? (
          <div className="ep-rule-form__time is-first">
            <p className="ep-rule-form__hint" id="ep-rule-hint">{type.hint}</p>
            <label className="ep-rule-form__label" htmlFor="ep-rule-time">Runs daily at</label>
            <TextField
              id="ep-rule-time" label="Runs daily at" hideLabel size="md" placeholder="00:00" iconEnd="time"
              inputMode="numeric" autoComplete="off" maxLength={5} aria-describedby="ep-rule-hint"
              value={form.time} error={runError}
              onChange={(e) => { const v = e.currentTarget.value.replace(/[^\d:]/g, ''); setForm((f) => ({ ...f, time: v })); }}
              onBlur={() => { touch('time'); const t = parseTime(form.time); if (t) setForm((f) => ({ ...f, time: t })); }}
              className="ep-rule-form__field"
            />
          </div>
        ) : (
          <div className="ep-rule-form__time">
            <p className="ep-rule-form__hint" id="ep-rule-hint">{type.hint}</p>
            <div className="ep-tiers" role="group" aria-labelledby="ep-tiers-time-l" aria-describedby="ep-rule-hint">
              <span className="ep-rule-form__label" id="ep-tiers-time-l">{type.condition}</span>
              <span className="ep-rule-form__label" id="ep-tiers-pct-l">Day charged</span>
              {form.tiers.map((t, i) => (
                <div key={i} className="ep-tiers__row">
                  <TextField
                    id={`ep-tier-time-${i}`} label={`${type.condition}, ${ordinal[i]} option`} hideLabel size="md" placeholder="00:00"
                    iconEnd="time" inputMode="numeric" autoComplete="off" maxLength={5}
                    value={t.time} error={timeErrors[i]}
                    onChange={(e) => setTier(i, { time: e.currentTarget.value.replace(/[^\d:]/g, '') })}
                    onBlur={() => { touch(`t${i}`); const v = parseTime(t.time); if (v) setTier(i, { time: v }); }}
                    className="ep-tiers__time"
                  />
                  <TextField
                    id={`ep-tier-pct-${i}`} label={`Day charged, ${ordinal[i]} option`} hideLabel size="md" placeholder="0"
                    inputMode="numeric" autoComplete="off" maxLength={3} suffix="%"
                    value={t.percent} error={percentErrors[i]}
                    onChange={(e) => setTier(i, { percent: e.currentTarget.value.replace(/\D/g, '') })}
                    onBlur={() => touch(`p${i}`)}
                    className="ep-tiers__pct"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="ep-rule-form__status">
          <div className="ep-rule-status">
            <span className="ep-rule-status__title">Status</span>
            <div className="ep-rule-status__row">
              <span className={form.enabled ? 'ep-rule-status__value' : 'ep-rule-status__value is-off'} aria-hidden>
                {form.enabled ? 'Enabled' : 'Disabled'}
              </span>
              <Switch label="Status: enabled" checked={form.enabled} onChange={(e) => { const on = e.currentTarget.checked; setForm((f) => ({ ...f, enabled: on })); }} />
            </div>
          </div>
        </div>
        {/* Enter in a field submits. */}
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </PanelDrawer>
  );
}
