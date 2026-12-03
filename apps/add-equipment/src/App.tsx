import { AppShell } from '@sam/shared';
import { AddEquipment } from './flow/AddEquipment';

/** SAM shell (side bar, top bar) with the Add Equipment flow: Equipment module, the Equipments item current. */
export function App() {
  return (
    <AppShell module="Equipment" current="equipment">
      <AddEquipment />
    </AppShell>
  );
}
