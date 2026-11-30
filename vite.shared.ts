import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

/**
 * Aliases every SAM app uses: the Syn design system (git submodule in vendor/, imported from source), its image
 * assets and the shared workspace package.
 */
export const synAliases = {
  '@syn/design-system': resolve(root, 'vendor/syn-design-system/src/index.ts'),
  '@sam/shared': resolve(root, 'packages/sam-shared/src/index.ts'),
  // Syn's Figma image exports (default images, file formats), e.g. '@syn/assets/default-images/equipment.svg'.
  '@syn/assets': resolve(root, 'vendor/syn-design-system/assets'),
};
