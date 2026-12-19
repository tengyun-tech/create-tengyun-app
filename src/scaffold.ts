import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { buildTemplateFiles, type ScaffoldOptions } from './templates.js';

export interface ScaffoldResult {
  targetDir: string;
  filesWritten: string[];
}

export async function scaffoldProject(
  targetPath: string,
  options: ScaffoldOptions,
): Promise<ScaffoldResult> {
  const targetDir = resolve(targetPath);
  await mkdir(targetDir, { recursive: true });
  const existing = await readdir(targetDir);
  if (existing.length > 0) {
    throw new Error(`Target directory is not empty: ${targetDir}`);
  }

  const files = buildTemplateFiles(options);
  const filesWritten: string[] = [];

  for (const [relPath, content] of Object.entries(files)) {
    const absPath = join(targetDir, relPath);
    await mkdir(dirname(absPath), { recursive: true });
    await writeFile(absPath, content, 'utf-8');
    filesWritten.push(relPath);
  }

  return { targetDir, filesWritten };
}
