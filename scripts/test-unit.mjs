// Unit tests for the config profile YAML code. Compiles tests/*.test.mts and the
// modules they import with the project's TypeScript, then runs node:test.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '.unit-build');
rmSync(out, { recursive: true, force: true });

const sources = [
    'tests/config-profile-yaml.test.mts',
    'src/modules/config-profiles/config-profile-yaml.ts',
    'src/common/utils/yaml-merge-schema.util.ts',
];

const tests = [];
for (const rel of sources) {
    const file = join(root, rel);
    const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
            esModuleInterop: true,
        },
    });
    const target = resolve(out, relative(root, file)).replace(/\.(mts|ts)$/, '.js');
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, outputText);
    if (rel.endsWith('.test.mts')) tests.push(target);
}

try {
    execFileSync(process.execPath, ['--test', ...tests], { stdio: 'inherit', cwd: root });
} finally {
    rmSync(out, { recursive: true, force: true });
}
