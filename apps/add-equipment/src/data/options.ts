import type { SelectOption } from '@syn/design-system';

/* Demo options for the Add Equipment dropdowns (no API yet). */
const opts = (list: string[]): SelectOption[] => list.map((v) => ({ value: v, label: v }));

export const assetTypes = opts(['Construction Equipment', 'Vehicle', 'Attachment', 'Small Tool', 'Container']);
export const months = opts(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
export const trackers = opts(['syniotec ONE', 'syniotec DASHCAM', 'Teltonika FMB920', 'Bluetooth Tag']);
export const people = opts(['Max Mustermann', 'Anna Schmidt', 'Lukas Weber', 'Sophie Becker', 'Jonas Fischer']);
export const assignments = opts(['Project Bremen Hafen', 'Project A7 Bridge', 'Rental pool', 'Workshop']);
export const warehouses = opts(['Bremen Main Depot', 'Hamburg North', 'Hannover Yard', 'Berlin South']);
