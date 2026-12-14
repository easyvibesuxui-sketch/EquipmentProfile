import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/montserrat/300.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@syn/design-system';
// The Equipment Profile's page constants, for its header and widgets shown in Settings.
import '@ep/styles/app.css';
import { App } from './App';
// Last, so the profile's breakpoints win over the component stylesheets (as in the profile app).
import '@ep/styles/responsive.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
