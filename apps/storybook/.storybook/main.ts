import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';

const uiSrc = fileURLToPath(new URL('../../../packages/ui/src/index.ts', import.meta.url));
const iconsSrc = fileURLToPath(new URL('../../../packages/icons/src/index.tsx', import.meta.url));
const chartsSrc = fileURLToPath(new URL('../../../packages/ui/src/charts/index.ts', import.meta.url));

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  staticDirs: ['../public'],
  core: { disableWhatsNewNotifications: true },
  // Work against the component source so edits hot-reload.
  viteFinal: async (cfg) => {
    cfg.resolve ??= {};
    // Exact matches, so '@chenho1998/ui/charts' is not read as a path inside '@chenho1998/ui'.
    const existing = cfg.resolve.alias ?? [];
    cfg.resolve.alias = [
      ...(Array.isArray(existing) ? existing : Object.entries(existing).map(([find, replacement]) => ({ find, replacement }))),
      { find: /^@chenho1998\/ui\/charts$/, replacement: chartsSrc },
      { find: /^@chenho1998\/ui$/, replacement: uiSrc },
      { find: /^@chenho1998\/icons$/, replacement: iconsSrc },
    ];
    return cfg;
  },
};
export default config;
