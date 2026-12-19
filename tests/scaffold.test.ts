import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffoldProject } from '../src/scaffold.js';

test('scaffolds vue-ts project with sidebar, login, register, Tailwind and CI', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ty-vue-'));
  try {
    const res = await scaffoldProject(dir, {
      projectName: 'demo-vue',
      template: 'vue-ts',
      includeCi: true,
    });
    assert.ok(res.filesWritten.includes('src/App.vue'));
    assert.ok(res.filesWritten.includes('src/components/AppSidebar.vue'));
    assert.ok(res.filesWritten.includes('src/components/UserMenu.vue'));
    assert.ok(res.filesWritten.includes('src/pages/LoginPage.vue'));
    assert.ok(res.filesWritten.includes('src/pages/RegisterPage.vue'));
    assert.ok(res.filesWritten.includes('.github/workflows/ci.yml'));
    const pkg = JSON.parse(await readFile(join(dir, 'package.json'), 'utf-8')) as { name: string };
    assert.equal(pkg.name, 'demo-vue');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('scaffolds react-ts project with sidebar, login, register and no CI when disabled', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ty-react-'));
  try {
    const res = await scaffoldProject(dir, {
      projectName: 'demo-react',
      template: 'react-ts',
      includeCi: false,
    });
    assert.ok(res.filesWritten.includes('src/App.tsx'));
    assert.ok(res.filesWritten.includes('src/components/AppSidebar.tsx'));
    assert.ok(res.filesWritten.includes('src/components/UserMenu.tsx'));
    assert.ok(res.filesWritten.includes('src/pages/LoginPage.tsx'));
    assert.ok(res.filesWritten.includes('src/pages/RegisterPage.tsx'));
    assert.ok(!res.filesWritten.includes('.github/workflows/ci.yml'));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
