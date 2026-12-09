import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@syn/design-system';
import '../styles/app.css';
import { AppShell } from '../layout/AppShell';
import { RolesPermissions } from './RolesPermissions';
import '../styles/responsive.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppShell module="Administration" current="settings" brand="RAM">
      <RolesPermissions />
    </AppShell>
  </StrictMode>,
);
