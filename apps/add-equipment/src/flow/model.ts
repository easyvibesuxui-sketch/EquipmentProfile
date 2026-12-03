import { systemTitle, type BglValue, type Dimensions, type PickedFile, type SpecParam } from '@sam/shared';

/** A picture the person picked: shown from a local object URL until the API stores it. */
export interface PickedImage { id: string; name: string; url: string }

export interface GeneralInfo {
  assetType: string;
  /** null: "Information is unknown". */
  manufacturer: string | null;
  model: string | null;
  year: string | null;
  month: string;
  /** Listing title; follows manufacturer and model until the person edits it. */
  title: string;
  subtitle: string;
  category: string;
}

export interface NewEquipment {
  general: GeneralInfo;
  specific: { inventoryNo: string; ueid: string; serial: string; numberplate: string; bgl: BglValue };
  technical: { dims: Dimensions; params: SpecParam[]; descriptionEn: PickedFile | null; descriptionDe: PickedFile | null; otherDocs: PickedFile[] };
  tracking: { tracker: string; imei: string; tagId: string; installation: PickedImage[] };
  images: { profile: PickedImage | null; equipment: PickedImage[]; typeplate: PickedImage[]; qr: PickedImage[]; other: PickedImage[] };
  company: { responsible: string; assigning: string; warehouse: string; costCenter: string };
}

export const emptyEquipment = (): NewEquipment => ({
  general: { assetType: '', manufacturer: '', model: '', year: '', month: '', title: '', subtitle: '', category: '' },
  specific: { inventoryNo: '', ueid: '', serial: '', numberplate: '', bgl: { year: '2020', number: '', specs: [] } },
  technical: { dims: { weight: '', weightUnit: 'kg', length: '', width: '', height: '' }, params: [], descriptionEn: null, descriptionDe: null, otherDocs: [] },
  tracking: { tracker: '', imei: '', tagId: '', installation: [] },
  images: { profile: null, equipment: [], typeplate: [], qr: [], other: [] },
  company: { responsible: '', assigning: '', warehouse: '', costCenter: '' },
});

export type StepId = keyof NewEquipment;

export const steps: Array<{ id: StepId; label: string; title: string; subtitle: string }> = [
  { id: 'general', label: 'General machine information', title: 'General information', subtitle: 'Add general information' },
  { id: 'specific', label: 'Specific machine information', title: 'Equipment specifications', subtitle: 'Please share as much information as possible about your equipment' },
  { id: 'technical', label: 'Technical specifications', title: 'Technical specifications', subtitle: 'Add technical specifications' },
  { id: 'tracking', label: 'Tracking information', title: 'Tracking information', subtitle: 'Add tracking information' },
  { id: 'images', label: 'Equipment images', title: 'Equipment images', subtitle: 'Add equipment images' },
  { id: 'company', label: 'Company information', title: 'Company information', subtitle: 'Add company information' },
];

/** Required fields still empty on a step, by field key, with the message to show. */
export type StepErrors = Partial<Record<string, string>>;

export function validate(step: StepId, e: NewEquipment): StepErrors {
  const errors: StepErrors = {};
  if (step === 'general') {
    if (!e.general.assetType) errors.assetType = 'Choose the asset type';
    if (!e.general.title.trim()) errors.title = 'Enter a listing title';
    if (!e.general.category) errors.category = 'Choose a category';
  }
  if (step === 'specific' && !e.specific.inventoryNo.trim()) errors.inventoryNo = 'Enter the inventory number';
  return errors;
}

export const isComplete = (e: NewEquipment) => steps.every((s) => !Object.keys(validate(s.id, e)).length);

export { systemTitle };

let seq = 0;
export const imageOf = (file: File): PickedImage => ({ id: `img-${++seq}`, name: file.name, url: URL.createObjectURL(file) });
