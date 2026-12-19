#!/usr/bin/env node
import { basename } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { scaffoldProject } from './scaffold.js';
import type { TemplateName } from './templates.js';

function printHelp() {
  console.log(`create-tengyun-app — Zero-config modern Web scaffolding CLI

Usage:
  npx create-tengyun-app@latest [project-dir] [options]

Options:
  -t, --template <name>   Template: vue-ts | react-ts (default: vue-ts)
      --no-ci             Skip .github/workflows/ci.yml
  -y, --yes               Skip interactive prompts and use defaults
  -h, --help              Show this help message
`);
}

function parseArgs(argv: string[]) {
  let target = '';
  let template: TemplateName | undefined;
  let includeCi = true;
  let yes = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    } else if (arg === '-t' || arg === '--template') {
      const val = argv[++i];
      if (val === 'vue-ts' || val === 'react-ts') template = val;
      else throw new Error(`Unsupported template "${val}". Use vue-ts or react-ts.`);
    } else if (arg === '--no-ci') {
      includeCi = false;
    } else if (arg === '-y' || arg === '--yes') {
      yes = true;
    } else if (!arg.startsWith('-') && !target) {
      target = arg;
    }
  }
  return { target, template, includeCi, yes };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let target = args.target;
  let template = args.template;

  if (!args.yes && (!target || !template)) {
    const rl = createInterface({ input: stdin, output: stdout });
    try {
      if (!target) {
        const answer = (await rl.question('? Project directory (tengyun-app): ')).trim();
        target = answer || 'tengyun-app';
      }
      if (!template) {
        const answer = (await rl.question('? Template [1] vue-ts  [2] react-ts (1): ')).trim();
        template = answer === '2' || answer === 'react-ts' ? 'react-ts' : 'vue-ts';
      }
    } finally {
      rl.close();
    }
  }

  target = target || 'tengyun-app';
  template = template || 'vue-ts';

  const result = await scaffoldProject(target, {
    projectName: basename(target),
    template,
    includeCi: args.includeCi,
  });

  console.log(`\n✔ Created ${template} project at ${result.targetDir} (${result.filesWritten.length} files)\n`);
  console.log('Next steps:');
  console.log(`  cd ${target}`);
  console.log('  npm install');
  console.log('  npm run dev\n');
}

main().catch((err) => {
  console.error('[create-tengyun-app] Error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
