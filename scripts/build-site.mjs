// Builds every app and puts them together as one static site in site/ (what GitHub Pages serves):
//   /                  Equipment Profile
//   /add-equipment/    Add Equipment
//   /administration/   Settings → Equipment Profile (role-based widget visibility)
//   /permission-structure/  Super admin: Permission Structure
// Run: npm run build:site
import { execSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';

const apps = [
  { workspace: '@sam/equipment-profile', dir: 'apps/equipment-profile/dist', path: '' },
  { workspace: '@sam/add-equipment', dir: 'apps/add-equipment/dist', path: 'add-equipment' },
  { workspace: '@sam/administration', dir: 'apps/administration/dist', path: 'administration' },
  { workspace: '@sam/permission-structure', dir: 'apps/permission-structure/dist', path: 'permission-structure' },
];
rmSync('site', { recursive: true, force: true });
mkdirSync('site');
for (const app of apps) {
  execSync(`npm run build -w ${app.workspace}`, { stdio: 'inherit' });
  cpSync(app.dir, app.path ? `site/${app.path}` : 'site', { recursive: true });
}
writeFileSync('site/.nojekyll', '');
console.log('site/ ready:', apps.map((a) => `/${a.path}`).join(', '));
