import { test } from '@playwright/test';

/**
 * Baselines are rendered on Linux, as in CI; macOS and Windows render text differently, so the suite is skipped there.
 * To update baselines without Linux, run the "Update visual baselines" GitHub workflow on your branch.
 */
export function linuxOnly() {
  // Read through globalThis: this package has no Node type definitions.
  const platform = (globalThis as { process?: { platform?: string } }).process?.platform;
  test.skip(
    platform !== 'linux',
    'Visual baselines are Linux-only: run the suite in CI or on Linux, or update baselines with the "Update visual baselines" workflow.',
  );
}
