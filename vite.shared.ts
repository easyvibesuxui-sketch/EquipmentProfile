import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

/**
 * Aliases every SAM app uses: the Syn design system (git submodule in vendor/, imported from source) and the shared
 * workspace package.
 */
export const synAliases = {
  '@syn/design-system': resolve(root, 'vendor/syn-design-system/src/index.ts'),
  '@sam/shared': resolve(root, 'packages/sam-shared/src/index.ts'),
};
