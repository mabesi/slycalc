#!/usr/bin/env node
/**
 * Atualiza a versão do app e incrementa o versionCode Android.
 *
 * Uso:
 *   node scripts/bump-version.mjs patch   # correções de bugs: 1.0.0 -> 1.0.1
 *   node scripts/bump-version.mjs minor   # novas funcionalidades: 1.0.0 -> 1.1.0
 *   node scripts/bump-version.mjs major   # mudanças incompatíveis: 1.0.0 -> 2.0.0
 *   node scripts/bump-version.mjs code    # mantém a versão e só soma 1 no versionCode
 *
 * Sempre soma 1 em expo.android.versionCode.
 * Atualiza app.json, package.json e o root de package-lock.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2];
const usage = 'Uso: npm run version:patch | version:minor | version:major | version:code';
if (!['patch', 'minor', 'major', 'code'].includes(mode)) {
  console.error(usage);
  process.exit(1);
}

const root = process.cwd();
const appPath = path.join(root, 'app.json');
const pkgPath = path.join(root, 'package.json');
const lockPath = path.join(root, 'package-lock.json');

const app = JSON.parse(fs.readFileSync(appPath, 'utf8'));
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));

const current = String(pkg.version ?? app.expo.version ?? '');
const match = current.match(/^(\d+)\.(\d+)\.(\d+)$/);
if (!match) {
  console.error(`Versão inválida: "${current}"`);
  process.exit(1);
}

const [major, minor, patch] = match.slice(1).map(Number);
const next =
  mode === 'code'
    ? current
    : mode === 'major'
      ? `${major + 1}.0.0`
      : mode === 'minor'
        ? `${major}.${minor + 1}.0`
        : `${major}.${minor}.${patch + 1}`;

const nextCode = Number(app.expo.android?.versionCode ?? 0) + 1;

app.expo.version = next;
app.expo.android = { ...(app.expo.android ?? {}), versionCode: nextCode };
pkg.version = next;
lock.version = next;
if (lock.packages?.['']) lock.packages[''].version = next;

fs.writeFileSync(appPath, `${JSON.stringify(app, null, 2)}\n`);
fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
fs.writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);

console.log(`Versão: ${current} → ${next} (${mode})`);
console.log(`versionCode: ${nextCode - 1} → ${nextCode}`);
