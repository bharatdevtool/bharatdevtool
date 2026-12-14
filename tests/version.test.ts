import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from '@/config/site';
import { TOOLS } from '@/config/tools';

// The version lives in three files; a release bumps all three together.
const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
const versionJson = JSON.parse(readFileSync(join(process.cwd(), 'public/version.json'), 'utf8'));

describe('version', () => {
  it('matches across package.json, site.ts and public/version.json', () => {
    expect(pkg.version).toBe(`${SITE.version}.0`);
    expect(versionJson.version).toBe(SITE.version);
    expect(versionJson.releaseName).toBe(`${SITE.name} ${SITE.version}`);
    expect(versionJson.buildDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('lists every registered tool as a feature', () => {
    expect(versionJson.features).toEqual(TOOLS.map((t) => t.label));
  });
});
