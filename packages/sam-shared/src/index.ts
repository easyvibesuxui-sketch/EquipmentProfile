/*
 * @sam/shared: code the SAM apps share (layout, form fields, equipment fields and demo data). Built on the Syn
 * design system (vendor/syn-design-system); anything that belongs to the design system itself goes to Syn, not here.
 */
import './styles/base.css';

export { AppShell, MaskIcon, type AppShellProps } from './layout/AppShell';
export { PanelDrawer } from './forms/PanelDrawer';
export { FlowTextAction, LongArrow } from './forms/FlowActions';
export {
  FormSection, ChoiceSwitch, DateField, FileRow, UploadField, fileIconFor, fileSizeText, isoOf, dateOf, dotted,
  type ChoiceOption, type PickedFile,
} from './forms/forms';
export {
  DateRangePicker, MONTHS, addDays, daysBetween, formatDay, sameDay, type DateRange,
} from './forms/DateRangePicker';
export { Captioned, YearField, NumberField, isNumber, stepValue, BglSpecList, ListingPreview } from './equipment/fields';
export { TechSpecsEditor, type SpecParam, type Dimensions } from './equipment/TechSpecsEditor';
export { BglEditor, type BglValue } from './equipment/BglEditor';
export * from './equipment/data';
