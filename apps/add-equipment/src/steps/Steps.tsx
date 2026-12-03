import { useState, type ReactNode } from 'react';
import { Checkbox, Select, TextField } from '@syn/design-system';
import {
  BglEditor, Captioned, FileRow, ListingPreview, TechSpecsEditor, UploadField, YearField, catalogue, categories, fileSizeText,
  systemTitle,
} from '@sam/shared';
import defaultEquipment from '@syn/assets/default-images/equipment.svg';
import { assetTypes, assignments, costCenters, months, people, trackers, warehouses } from '../data/options';
import { ImageUpload } from '../flow/ImageUpload';
import type { GeneralInfo, NewEquipment, StepErrors } from '../flow/model';

/* The six steps of Add Equipment. Each edits one part of the new equipment; required fields show their error once
   the person tries to go on (Next or a later step). */

interface StepProps<K extends keyof NewEquipment> {
  value: NewEquipment[K];
  onChange: (v: NewEquipment[K]) => void;
  errors: StepErrors;
}

const options = (list: string[]) => list.map((v) => ({ value: v, label: v }));
const field = <T,>(set: (patch: Partial<T>) => void, key: keyof T) => (e: { currentTarget: { value: string } }) => set({ [key]: e.currentTarget.value } as Partial<T>);

/** "Information is unknown" under a field (the Equipment Profile drawer's pattern): greys the field and stores null. */
function Unknown({ checked, onChange }: { checked: boolean; onChange: (unknown: boolean) => void }) {
  return <Checkbox label="Information is unknown" checked={checked} onChange={(e) => onChange(e.currentTarget.checked)} />;
}

/** 1. General machine information: what the equipment is, its listing title and category, and a preview of the listing. */
export function GeneralStep({ value: g, onChange, errors, photo }: StepProps<'general'> & { photo?: string }) {
  // The title follows manufacturer and model until the person types their own.
  const [titleEdited, setTitleEdited] = useState(() => !!g.title && g.title !== systemTitle(g));
  const set = (patch: Partial<GeneralInfo>) => {
    const next = { ...g, ...patch };
    onChange(titleEdited || 'title' in patch ? next : { ...next, title: systemTitle(next) });
  };
  const models = g.manufacturer ? catalogue[g.manufacturer] ?? [] : Object.values(catalogue).flat();
  return (
    <>
      <div className="ae-grid">
        <Captioned caption="Choose the type of your equipment">
          <Select label="Asset type" className="ep-req" hideLabel={false} size="sm" options={assetTypes} value={g.assetType} error={errors.assetType} onChange={(assetType) => set({ assetType })} />
        </Captioned>
        <Captioned caption="Start typing to select the manufacturer of your equipment">
          <Select
            label="Manufacturer" hideLabel={false} size="sm" disabled={g.manufacturer === null}
            options={options(Object.keys(catalogue))} value={g.manufacturer ?? ''}
            onChange={(manufacturer) => set({ manufacturer, model: (catalogue[manufacturer] ?? []).includes(g.model ?? '') ? g.model : '' })}
          />
          <Unknown checked={g.manufacturer === null} onChange={(u) => set({ manufacturer: u ? null : '' })} />
        </Captioned>
        <Captioned caption="Start typing to select the model of your equipment">
          <Select
            label="Model name" hideLabel={false} size="sm" disabled={g.model === null}
            options={options(models)} value={g.model ?? ''} onChange={(model) => set({ model })}
          />
          <Unknown checked={g.model === null} onChange={(u) => set({ model: u ? null : '' })} />
        </Captioned>
        <Captioned caption="Select the year your equipment was made in">
          <YearField label="Production year" required={false} value={g.year || null} disabled={g.year === null} onChange={(year) => set({ year })} />
          <Unknown checked={g.year === null} onChange={(u) => set({ year: u ? null : '' })} />
        </Captioned>
        <Captioned caption="Choose the month in which the equipment was produced">
          <Select label="Month" hideLabel={false} size="sm" options={months} value={g.month} disabled={g.year === null} onChange={(month) => set({ month })} />
        </Captioned>
      </div>
      <hr className="ae-rule" />
      <div className="ae-grid">
        <Captioned caption="By default, the manufacturer and model will be the system name of your equipment. You can change it if necessary">
          <TextField
            label="Listing title" className="ep-req" size="sm" value={g.title} error={errors.title}
            onChange={(e) => { const title = e.currentTarget.value; setTitleEdited(true); set({ title }); }}
          />
        </Captioned>
        <Captioned caption="Optionally add a secondary title">
          <TextField label="Subtitle" size="sm" value={g.subtitle} onChange={(e) => { const subtitle = e.currentTarget.value; set({ subtitle }); }} />
        </Captioned>
        <Captioned caption="Choose the category that fits best">
          <Select label="Category" className="ep-req" hideLabel={false} size="sm" options={options(categories)} value={g.category} error={errors.category} onChange={(category) => set({ category })} />
        </Captioned>
      </div>
      <ListingPreview
        title={g.title} category={g.category} manufacturer={g.manufacturer} model={g.model} image={photo ?? defaultEquipment}
        year={g.year ? [g.month, g.year].filter(Boolean).join(' ') : null} yearPlaceholder="Year"
      />
    </>
  );
}

/** 2. Specific machine information: the identifiers, then the BGL information. */
export function SpecificStep({ value: s, onChange, errors }: StepProps<'specific'>) {
  const set = (patch: Partial<NewEquipment['specific']>) => onChange({ ...s, ...patch });
  return (
    <>
      <div className="ae-grid">
        <Captioned caption="Inventory number">
          <TextField label="Inventory No." className="ep-req" size="sm" value={s.inventoryNo} error={errors.inventoryNo} onChange={field(set, 'inventoryNo')} />
        </Captioned>
        <Captioned caption="UEID / TOID">
          <TextField label="UEID / TOID" size="sm" value={s.ueid} onChange={field(set, 'ueid')} />
        </Captioned>
        <Captioned caption="Serial number">
          <TextField label="Serial number" size="sm" value={s.serial} onChange={field(set, 'serial')} />
        </Captioned>
        <Captioned caption="Number plate">
          <TextField label="Number plate" size="sm" value={s.numberplate} onChange={field(set, 'numberplate')} />
        </Captioned>
      </div>
      <hr className="ae-rule" />
      <StepSection title="BGL information" subtitle="The BGL year and number load the BGL specifications of this equipment">
        <BglEditor value={s.bgl} years={['2020', '2015', '2010']} onChange={(bgl) => set({ bgl })} className="ae-bgl" floatingLabel />
      </StepSection>
    </>
  );
}

/** 3. Technical specifications: dimensions and parameters (the Equipment Profile's editor), then the documents. */
export function TechnicalStep({ value: t, onChange }: StepProps<'technical'>) {
  const set = (patch: Partial<NewEquipment['technical']>) => onChange({ ...t, ...patch });
  return (
    <>
      <TechSpecsEditor dims={t.dims} params={t.params} onDims={(dims) => set({ dims })} onParams={(params) => set({ params })} className="ae-techspecs" floatingLabels />
      <hr className="ae-rule" />
      <StepSection title="Equipment documentation" subtitle="Please upload the files as PDF, preferably in both languages">
        <h3 className="ae-subhead" id="ae-tech-desc">Technical description</h3>
        <div className="ae-grid ae-grid--docs">
          <Captioned caption="Technical description (EN)">
            <UploadField file={t.descriptionEn} hint="PDF" accept=".pdf" labelledBy="ae-tech-desc" onChange={(descriptionEn) => set({ descriptionEn })} />
          </Captioned>
          <Captioned caption="Technical description (DE)">
            <UploadField file={t.descriptionDe} hint="PDF" accept=".pdf" labelledBy="ae-tech-desc" onChange={(descriptionDe) => set({ descriptionDe })} />
          </Captioned>
        </div>
        <OtherDocuments files={t.otherDocs} onChange={(otherDocs) => set({ otherDocs })} />
      </StepSection>
    </>
  );
}

function OtherDocuments({ files, onChange }: { files: NewEquipment['technical']['otherDocs']; onChange: (f: NewEquipment['technical']['otherDocs']) => void }) {
  return (
    <section className="ae-docs" aria-labelledby="ae-other-docs">
      <h3 className="ae-subhead" id="ae-other-docs">Other documents</h3>
      <p className="ae-images__hint">Any other document that might be relevant</p>
      <label className="syn-button syn-button--secondary syn-button--sm ae-upload">
        <input
          type="file" multiple className="ae-visually-hidden"
          onChange={(e) => { const picked = Array.from(e.currentTarget.files ?? []).map((f) => ({ name: f.name, size: fileSizeText(f.size) })); e.currentTarget.value = ''; if (picked.length) onChange([...files, ...picked]); }}
        />
        <span className="syn-button__label">Upload</span>
      </label>
      <p className="ae-images__count">{files.length} file{files.length === 1 ? '' : 's'}</p>
      {files.length > 0 && (
        <ul className="ae-docs__list">
          {files.map((f, i) => <li key={`${f.name}-${i}`}><FileRow file={f} onRemove={() => onChange(files.filter((_, j) => j !== i))} /></li>)}
        </ul>
      )}
    </section>
  );
}

/** 4. Tracking information: the tracker, its IMEI, the tag and pictures of the installation. */
export function TrackingStep({ value: t, onChange }: StepProps<'tracking'>) {
  const set = (patch: Partial<NewEquipment['tracking']>) => onChange({ ...t, ...patch });
  return (
    <>
      <div className="ae-grid">
        <Captioned caption="Select tracker">
          <Select label="Tracker" hideLabel={false} size="sm" options={trackers} value={t.tracker} onChange={(tracker) => set({ tracker })} onClear={t.tracker ? () => set({ tracker: '' }) : undefined} />
        </Captioned>
        <Captioned caption="IMEI number">
          <TextField label="IMEI number" size="sm" inputMode="numeric" value={t.imei} onChange={field(set, 'imei')} />
        </Captioned>
        <Captioned caption="TAG ID">
          <TextField label="TAG ID" size="sm" value={t.tagId} onChange={field(set, 'tagId')} />
        </Captioned>
      </div>
      <ImageUpload title="Installation images" hint="Where and how the tracker is installed" images={t.installation} onChange={(installation) => set({ installation })} />
    </>
  );
}

/** 5. Equipment images: the profile photo, then the equipment, type plate, QR code and other pictures. */
export function ImagesStep({ value: im, onChange }: StepProps<'images'>) {
  const set = (patch: Partial<NewEquipment['images']>) => onChange({ ...im, ...patch });
  return (
    <div className="ae-stack">
      <ImageUpload title="Profile photo" hint="The picture the equipment is shown with" single images={im.profile ? [im.profile] : []} onChange={(l) => set({ profile: l[0] ?? null })} />
      <ImageUpload title="Equipment images" hint="The equipment from every side" images={im.equipment} onChange={(equipment) => set({ equipment })} />
      <ImageUpload title="Type plate images" hint="The type plate, readable" images={im.typeplate} onChange={(typeplate) => set({ typeplate })} />
      <ImageUpload title="QR code images" hint="QR codes on the equipment" images={im.qr} onChange={(qr) => set({ qr })} />
      <ImageUpload title="Other images" hint="Anything else worth keeping" images={im.other} onChange={(other) => set({ other })} />
    </div>
  );
}

/** 6. Company information: who is responsible for the equipment, what it is assigned to, where it is kept and its cost center. */
export function CompanyStep({ value: c, onChange }: StepProps<'company'>) {
  const set = (patch: Partial<NewEquipment['company']>) => onChange({ ...c, ...patch });
  const clear = (key: keyof NewEquipment['company']) => (c[key] ? () => set({ [key]: '' }) : undefined);
  return (
    <div className="ae-grid">
      <Captioned caption="Responsible person">
        <Select label="Responsible person" hideLabel={false} size="sm" iconStart="person" options={people} value={c.responsible} onChange={(responsible) => set({ responsible })} onClear={clear('responsible')} />
      </Captioned>
      <Captioned caption="Assigning">
        <Select label="Assigning" hideLabel={false} size="sm" options={assignments} value={c.assigning} onChange={(assigning) => set({ assigning })} onClear={clear('assigning')} />
      </Captioned>
      <Captioned caption="Warehouse">
        <Select label="Warehouse" hideLabel={false} size="sm" options={warehouses} value={c.warehouse} onChange={(warehouse) => set({ warehouse })} onClear={clear('warehouse')} />
      </Captioned>
      <Captioned caption="Cost center the equipment is booked to">
        <Select label="Cost center" hideLabel={false} size="sm" options={costCenters} value={c.costCenter} onChange={(costCenter) => set({ costCenter })} onClear={clear('costCenter')} />
      </Captioned>
    </div>
  );
}

/** A titled part within a step (BGL information, Equipment documentation). */
export function StepSection({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="ae-section">
      <div className="ae-head ae-head--sub">
        <h2 className="ae-head__title">{title}</h2>
        {subtitle && <p className="ae-head__subtitle">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

