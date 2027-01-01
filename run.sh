#!/usr/bin/env bash
set -Eeuo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

fail() {
  printf 'Erro: %s\n' "$1" >&2
  exit 1
}

command -v node >/dev/null 2>&1 || fail "Node.js não encontrado. Instale Node.js 22.13 ou superior."
command -v npm >/dev/null 2>&1 || fail "npm não encontrado."

if [[ ! -f .env.local ]]; then
  cp .env.example .env.local
  printf 'Criado .env.local a partir de .env.example. Preencha as credenciais GitHub e execute ./run.sh novamente.\n'
  exit 1
fi

export PORT="${PORT:-3000}"

node <<'NODE'
const fs = require('node:fs');
const net = require('node:net');

function fail(message) {
  console.error(`Erro: ${message}`);
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  fail(`Node.js 22.13+ é necessário; versão atual: ${process.versions.node}.`);
}

const envFile = fs.readFileSync('.env.local', 'utf8');
const fileEnv = {};
for (const line of envFile.split(/\r?\n/)) {
  const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
  if (!match || match[1].startsWith('#')) continue;
  let value = match[2];
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  } else {
    value = value.replace(/\s+#.*$/, '').trim();
  }
  fileEnv[match[1]] = value;
}

const env = (key) => process.env[key] || fileEnv[key] || '';
const required = ['BETTER_AUTH_SECRET', 'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET'];
const missing = required.filter((key) => !env(key) || /^(replace|your_|<)/i.test(env(key)));
if (missing.length) {
  fail(`Preencha no .env.local: ${missing.join(', ')}.`);
}
if (env('BETTER_AUTH_SECRET').length < 32) {
  fail('BETTER_AUTH_SECRET precisa ter pelo menos 32 caracteres.');
}

const expectedUrl = `http://localhost:${process.env.PORT || '3000'}`;
for (const key of ['BETTER_AUTH_URL', 'NEXT_PUBLIC_APP_URL']) {
  if (env(key) !== expectedUrl) {
    fail(`${key} deve ser ${expectedUrl} para este script.`);
  }
}

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) fail('PORT inválida.');

const lockFile = '.next/dev/lock';
if (fs.existsSync(lockFile)) {
  let lock;
  try {
    lock = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
  } catch {
    fail('Existe um lock Next.js inválido em .next/dev/lock; confira se há outro servidor e remova o lock obsoleto.');
  }
  if (!Number.isInteger(lock.pid)) fail('O lock Next.js não contém um PID válido; confira se está obsoleto.');
  let running = true;
  try {
    process.kill(lock.pid, 0);
  } catch (error) {
    if (error.code === 'ESRCH') running = false;
  }
  if (running) fail(`Já existe um servidor Next.js deste projeto (PID ${lock.pid}, porta ${lock.port}).`);
  fs.unlinkSync(lockFile);
  console.log('Lock Next.js obsoleto removido.');
}

const probe = net.createServer();
probe.once('error', () => fail(`A porta ${port} já está ocupada; libere-a antes de iniciar.`));
probe.listen(port, '127.0.0.1', () => {
  probe.close(() => console.log(`Validações OK: Node ${process.versions.node}, ambiente e porta ${port}.`));
});
NODE

printf '\nInstalando/verificando dependências npm...\n'
npm install

printf '\nAplicando/verificando o schema Better Auth no SQLite...\n'
npx --yes auth@latest migrate --yes

node <<'NODE'
const Database = require('better-sqlite3');
const db = new Database('./better-auth.sqlite', { readonly: true });
const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(({ name }) => name));
db.close();
const required = ['user', 'session', 'account', 'verification'];
const missing = required.filter((table) => !tables.has(table));
if (missing.length) {
  console.error(`Erro: schema SQLite incompleto; faltam as tabelas: ${missing.join(', ')}.`);
  process.exit(1);
}
console.log('Schema SQLite validado (user, session, account, verification).');
NODE

printf '\nIniciando Next.js em http://localhost:%s...\n' "$PORT"
exec npm run dev -- --port "$PORT"
