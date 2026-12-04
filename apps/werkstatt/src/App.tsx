import { useEffect, useState } from 'react';
import { AppShell, appLinks } from '@sam/shared';
import { WerkstattPage } from './werkstatt/WerkstattPage';

/**
 * `#empty` shows the "No Board Yet" state (Figma 1459:10561), `#denied` opens a board without access (14555:21401);
 * replace with real checks once the API exists.
 */
function useHash() {
  const read = () => window.location.hash;
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const on = () => setHash(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

/** `empty` and `denied` override the hash checks (the preview build routes on its own hashes). */
export function App({ empty: emptyProp, denied: deniedProp }: { empty?: boolean; denied?: boolean } = {}) {
  const hash = useHash();
  const empty = emptyProp ?? hash === '#empty';
  const denied = deniedProp ?? hash === '#denied';
  return (
    <AppShell module="Werkstatt" current="werkstatt" links={appLinks}>
      <WerkstattPage key={`${empty}-${denied}`} startEmpty={empty} startDenied={denied} />
    </AppShell>
  );
}
