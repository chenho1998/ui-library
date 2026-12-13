import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';

const uiSrc = fileURLToPath(new URL('../../../packages/ui/src/index.ts', import.meta.url));
const iconsSrc = fileURLToPath(new URL('../../../packages/icons/src/index.tsx', import.meta.url));

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  staticDirs: ['../public'],
  core: { disableWhatsNewNotifications: true },
  // Work against the component source so edits hot-reload.
  viteFinal: async (cfg) => {
    cfg.resolve ??= {};
    cfg.resolve.alias = {
      ...(cfg.resolve.alias as Record<string, string>),
      '@chenho1998/ui': uiSrc,
      '@chenho1998/icons': iconsSrc,
    };
    return cfg;
  },
};
export default config;
