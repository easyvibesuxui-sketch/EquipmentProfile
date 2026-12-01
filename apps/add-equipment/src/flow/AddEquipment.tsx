import { useEffect, useRef, useState } from 'react';
import { Button, Dialog, IconButton, Notification } from '@syn/design-system';
import { FlowTextAction, LongArrow } from '@sam/shared';
import { CompanyStep, GeneralStep, ImagesStep, SpecificStep, TechnicalStep, TrackingStep } from '../steps/Steps';
import { Overview } from './Overview';
import { emptyEquipment, steps, validate, type NewEquipment, type StepErrors, type StepId } from './model';
import './AddEquipment.css';

/* Add Equipment (RAM Figma "Add Equipment" 8369:53897 for the layout, today's SAM screens for the steps and fields):
   six steps under step tabs, Back / Next at the bottom, Submit on the last step opens the Overview, Save adds the
   equipment. Preview opens the Overview at any time. */

type View = 'steps' | 'overview' | 'saved';

/** The Equipment Profile app (one folder up on the site): "Open equipment profile" after saving, and where Close goes. */
const PROFILE_URL: string = import.meta.env.VITE_PROFILE_URL ?? '../';

/** The step tabs: done and current steps are underlined in Candy Apple; steps not reached yet are muted. */
function StepTabs({ current, reached, onSelect }: { current: number; reached: number; onSelect: (i: number) => void }) {
  const nav = useRef<HTMLElement>(null);
  // On narrow screens the tabs scroll sideways: keep the current one in view.
  useEffect(() => { nav.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [current]);
  return (
    <nav className="ae-steps" aria-label="Steps" ref={nav}>
      <ol className="ae-steps__list">
        {steps.map((s, i) => (
          <li key={s.id} className="ae-steps__item">
            <button
              type="button" className={['ae-steps__tab', i <= reached && 'is-reached', i === current && 'is-current'].filter(Boolean).join(' ')}
              aria-current={i === current ? 'step' : undefined} disabled={i > reached} onClick={() => onSelect(i)}
            >
              <span className="ae-visually-hidden">Step {i + 1} of {steps.length}: </span>{s.label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function AddEquipment() {
  const [eq, setEq] = useState<NewEquipment>(emptyEquipment);
  const [view, setView] = useState<View>('steps');
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  /** Steps the person tried to leave: their missing required fields show errors from then on. */
  const [tried, setTried] = useState<Set<StepId>>(new Set());
  const [confirm, setConfirm] = useState(false);
  const [dirty, setDirty] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const id = steps[step].id;
  const errorsOf = (s: StepId): StepErrors => (tried.has(s) ? validate(s, eq) : {});
  const missing = steps.filter((s) => Object.keys(validate(s.id, eq)).length);
  const set = <K extends StepId>(key: K) => (v: NewEquipment[K]) => { setEq((e) => ({ ...e, [key]: v })); setDirty(true); };

  // A new step or view starts at the top of the page, with focus on its heading for keyboard and screen reader
  // users. Not on the first load: the page opens as it is.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo({ top: 0 });
    top.current?.querySelector<HTMLElement>('[data-focus-start]')?.focus({ preventScroll: true });
  }, [step, view]);

  /** Shows the step's missing fields and focuses the first; true when the step is complete. */
  const check = (s: StepId) => {
    setTried((t) => new Set(t).add(s));
    const ok = !Object.keys(validate(s, eq)).length;
    if (!ok) requestAnimationFrame(() => top.current?.querySelector<HTMLElement>('[aria-invalid="true"], .is-invalid button, .is-invalid input')?.focus());
    return ok;
  };
  const go = (i: number) => { setStep(i); setReached((r) => Math.max(r, i)); setView('steps'); };
  const next = () => {
    if (!check(id)) return;
    if (step < steps.length - 1) go(step + 1); else setView('overview');
  };
  const reset = () => {
    setEq(emptyEquipment()); setStep(0); setReached(0); setTried(new Set()); setDirty(false); setView('steps'); setConfirm(false);
  };
  /** Close and Discard leave the flow (back to the Equipment Profile); with anything entered, they ask first. */
  const exit = () => { window.location.href = PROFILE_URL; };
  const leave = () => (dirty ? setConfirm(true) : exit());
  const save = () => {
    setTried(new Set(steps.map((s) => s.id)));
    if (missing.length) return;
    setView('saved'); setDirty(false);
  };

  return (
    <div className="ae-page" ref={top}>
      <div className="ae-page__label">
        <h1 className="ae-page__title">Add</h1>
        <div className="ae-page__actions">
          {view === 'steps' && <Button size="xs" className="ae-page__preview" onClick={() => setView('overview')}>Preview</Button>}
          <IconButton icon="close" label="Close Add Equipment" tooltipPlacement="bottom" className="ep-tip-end" onClick={leave} />
        </div>
      </div>

      <div className="ae-panel">
        {view === 'steps' && (
          <>
            <StepTabs current={step} reached={reached} onSelect={go} />
            <form className="ae-body" noValidate onSubmit={(e) => { e.preventDefault(); next(); }} aria-labelledby="ae-step-title">
              <div className="ae-head">
                <h2 className="ae-head__title" id="ae-step-title" tabIndex={-1} data-focus-start>{steps[step].title}</h2>
                <p className="ae-head__subtitle">{steps[step].subtitle}</p>
              </div>
              {id === 'general' && <GeneralStep value={eq.general} onChange={set('general')} errors={errorsOf('general')} photo={eq.images.profile?.url} />}
              {id === 'specific' && <SpecificStep value={eq.specific} onChange={set('specific')} errors={errorsOf('specific')} />}
              {id === 'technical' && <TechnicalStep value={eq.technical} onChange={set('technical')} errors={{}} />}
              {id === 'tracking' && <TrackingStep value={eq.tracking} onChange={set('tracking')} errors={{}} />}
              {id === 'images' && <ImagesStep value={eq.images} onChange={set('images')} errors={{}} />}
              {id === 'company' && <CompanyStep value={eq.company} onChange={set('company')} errors={{}} />}
              <button type="submit" hidden aria-hidden tabIndex={-1} />
            </form>
            <div className="ae-bar">
              {step === 0
                ? <FlowTextAction kind="discard" onClick={leave}>Discard</FlowTextAction>
                : <FlowTextAction kind="back" onClick={() => go(step - 1)}>Back</FlowTextAction>}
              <Button size="md" className="ae-bar__main" onClick={next}>
                {step < steps.length - 1 ? <>Next<LongArrow direction="right" /></> : 'Submit'}
              </Button>
            </div>
          </>
        )}

        {view === 'overview' && (
          <>
            <div className="ae-body ae-body--overview">
              <div className="ae-head">
                <h2 className="ae-head__title" tabIndex={-1} data-focus-start>Overview</h2>
                <p className="ae-head__subtitle">Check the new equipment before you save it</p>
              </div>
              {tried.size === steps.length && missing.length > 0 && (
                <Notification tone="error" title="Some required information is missing" role="alert">
                  {missing.map((s) => s.label).join(', ')}: use the pencil on the card to add it.
                </Notification>
              )}
              <Overview value={eq} onEdit={(s) => go(steps.findIndex((x) => x.id === s))} />
            </div>
            <div className="ae-bar">
              <FlowTextAction kind="back" onClick={() => setView('steps')}>Back</FlowTextAction>
              <Button size="md" iconStart="save" className="ae-bar__main" onClick={save}>Save</Button>
            </div>
          </>
        )}

        {view === 'saved' && (
          <div className="ae-body ae-body--saved">
            <Notification tone="success" title={`${eq.general.title} is added`} role="status">
              Inventory No. {eq.specific.inventoryNo}. You can open its equipment profile now.
            </Notification>
            <div className="ae-saved__actions">
              <Button size="md" onClick={() => { window.location.href = PROFILE_URL; }} data-focus-start>Open equipment profile<LongArrow direction="right" /></Button>
              <Button variant="secondary" size="md" iconStart="plus-in-circle" onClick={reset}>Add another equipment</Button>
            </div>
          </div>
        )}
      </div>

      <Dialog
        open={confirm} onClose={() => setConfirm(false)} title="Discard the new equipment?" icon="warning"
        description="Everything entered so far is lost."
        actions={(
          <>
            <Button variant="secondary" size="md" onClick={() => setConfirm(false)}>Keep editing</Button>
            <Button size="md" onClick={() => { setConfirm(false); setDirty(false); exit(); }}>Discard</Button>
          </>
        )}
      />
    </div>
  );
}
