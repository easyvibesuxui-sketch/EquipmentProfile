import type { ReactNode } from 'react';
import { Card, Icon, IconButton } from '@syn/design-system';
import { fileIconFor, type PickedFile } from '@sam/shared';
import defaultEquipment from '@syn/assets/default-images/equipment.svg';
import { steps, type NewEquipment, type PickedImage, type StepId } from './model';

/* Overview (owner's screenshot "Add Equipment" summary): one card per step, every value or "Not indicated", and a
   pencil on each card that goes back to its step. */

const NOT = 'Not indicated';
const labelOf = (id: StepId) => steps.find((s) => s.id === id)!.label;

function Row({ label, children, empty }: { label: string; children?: ReactNode; empty?: boolean }) {
  return (
    <div className="ae-rows__row">
      <dt>{label}</dt>
      <dd className={empty ? 'is-empty' : undefined}>{empty ? NOT : children}</dd>
    </div>
  );
}
const text = (label: string, v: string | null | undefined) => <Row label={label} empty={!v}>{v}</Row>;

function Thumbs({ images, max = 4 }: { images: PickedImage[]; max?: number }) {
  if (!images.length) return null;
  const shown = images.slice(0, max);
  return (
    <span className="ae-thumbs">
      {shown.map((img) => <img key={img.id} src={img.url} alt={img.name} />)}
      {images.length > max && <span className="ae-thumbs__more">+{images.length - max}</span>}
    </span>
  );
}
const imageRow = (label: string, images: PickedImage[]) => (
  <Row label={label} empty={false}>
    <span className="ae-count"><Thumbs images={images} /><span>{images.length}</span><Icon name="camera-add-image" size={16} /></span>
  </Row>
);
const fileRow = (label: string, file: PickedFile | null) => (
  <Row label={label} empty={!file}>
    {file && <span className="ae-file-value"><Icon name={fileIconFor(file.name)} size={20} /><span>{file.name}</span></span>}
  </Row>
);

function StepCard({ id, onEdit, children, className }: { id: StepId; onEdit: (id: StepId) => void; children: ReactNode; className?: string }) {
  const label = labelOf(id);
  return (
    <Card
      title={label} className={className ? `ae-card ${className}` : 'ae-card'}
      actions={<IconButton icon="edit" size="xs" label={`Edit ${label}`} tooltipPlacement="bottom" className="ep-tip-end" onClick={() => onEdit(id)} />}
    >
      {children}
    </Card>
  );
}

export function Overview({ value: e, onEdit }: { value: NewEquipment; onEdit: (id: StepId) => void }) {
  const g = e.general; const s = e.specific; const t = e.technical; const tr = e.tracking; const im = e.images; const c = e.company;
  const unit = (v: string, u: string) => (v ? `${v} ${u}` : '');
  const made = [g.month, g.year].filter(Boolean).join(' ');
  return (
    <div className="ae-overview">
      <StepCard id="general" onEdit={onEdit} className="ae-card--general">
        <span className={im.profile ? 'ae-card__photo has-photo' : 'ae-card__photo'}>
          <img src={im.profile?.url ?? defaultEquipment} alt={im.profile ? `Profile photo: ${im.profile.name}` : ''} />
        </span>
        <div className="ae-card__name">
          <p className="ae-card__title">{g.title || <span className="is-empty">{NOT}</span>}</p>
          <p className="ae-card__category">{g.category || NOT}</p>
        </div>
        {g.subtitle && <p className="ae-card__line">{g.subtitle}</p>}
        <dl className="ae-rows">
          {text('Asset type', g.assetType)}
          {text('Manufacturer', g.manufacturer === null ? 'Unknown' : g.manufacturer)}
          {text('Model', g.model === null ? 'Unknown' : g.model)}
          {text('Production', g.year === null ? 'Unknown' : made)}
        </dl>
      </StepCard>

      <StepCard id="specific" onEdit={onEdit}>
        <dl className="ae-rows">
          {text('Inventory No.', s.inventoryNo)}
          {text('UEID / TOID', s.ueid)}
          {text('Serial number', s.serial)}
          {text('Number plate', s.numberplate)}
          {text('BGL-No', s.bgl.number && `${s.bgl.number} (BGL ${s.bgl.year})`)}
          {text('BGL specifications', s.bgl.specs.length ? String(s.bgl.specs.length) : '')}
        </dl>
      </StepCard>

      <StepCard id="technical" onEdit={onEdit}>
        <p className="ae-card__group">Equipment specifications</p>
        <dl className="ae-rows">
          {text('Weight', unit(t.dims.weight, t.dims.weightUnit === 'kg' ? 'Kg' : 'Ton'))}
          {text('Length', unit(t.dims.length, 'm'))}
          {text('Width', unit(t.dims.width, 'm'))}
          {text('Height', unit(t.dims.height, 'm'))}
          {text('Other specifications', t.params.length ? String(t.params.length) : '')}
        </dl>
        <p className="ae-card__group">Equipment documentation</p>
        <dl className="ae-rows">
          {fileRow('Technical description (EN)', t.descriptionEn)}
          {fileRow('Technical description (DE)', t.descriptionDe)}
          <Row label="Other documents">{t.otherDocs.length}</Row>
        </dl>
      </StepCard>

      <StepCard id="tracking" onEdit={onEdit}>
        <dl className="ae-rows">
          {text('Tracker', tr.tracker)}
          {text('IMEI number', tr.imei)}
          {text('TAG ID', tr.tagId)}
          {imageRow('Installation images', tr.installation)}
        </dl>
      </StepCard>

      <StepCard id="images" onEdit={onEdit}>
        <dl className="ae-rows">
          {imageRow('Profile photo', im.profile ? [im.profile] : [])}
          {imageRow('Equipment images', im.equipment)}
          {imageRow('Type plate images', im.typeplate)}
          {imageRow('QR code images', im.qr)}
          {imageRow('Other images', im.other)}
        </dl>
      </StepCard>

      <StepCard id="company" onEdit={onEdit}>
        <dl className="ae-rows">
          {text('Responsible person', c.responsible)}
          {text('Assigning', c.assigning)}
          {text('Warehouse', c.warehouse)}
          {text('Cost center', c.costCenter)}
        </dl>
      </StepCard>
    </div>
  );
}
