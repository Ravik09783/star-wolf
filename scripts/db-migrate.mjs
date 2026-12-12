/**
 * Applies supabase/migrations to the live database from this machine, so nobody has to paste SQL into the
 * Supabase SQL editor.
 *
 *   node scripts/db-migrate.mjs list      local files against the live migration history
 *   node scripts/db-migrate.mjs dry-run   what `push` would apply
 *   node scripts/db-migrate.mjs push      apply every pending migration (asks nothing)
 *
 * Needs SUPABASE_DB_PASSWORD (Supabase dashboard → Database → Settings → Reset password) and
 * NEXT_PUBLIC_SUPABASE_URL in .env or .env.local. It connects straight to db.<ref>.supabase.co:5432, which is
 * IPv6-only (the pooler hosts need the region, which the keys do not reveal). It runs the Supabase CLI through
 * npx (nothing to install) in a temporary project folder: the CLI rejects the repo's supabase/config.toml
 * (`inbucket`), and the folder only needs the migrations. The password is handed over in an environment
 * variable and masked in all output.
 *
 * History: migrations 1–12 were run by hand in the SQL editor. On 2026-12-12 `supabase migration repair`
 * recorded them as applied and 13 was pushed with this flow, so `push` applies only new files from now on.
 * Plain Node, no dependencies.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cmd = process.argv[2];
if (!['list', 'dry-run', 'push'].includes(cmd ?? '')) {
  console.error('usage: node scripts/db-migrate.mjs list | dry-run | push');
  process.exit(2);
}

/** A setting from the environment, else from .env.local, else from .env. */
function setting(name) {
  if (process.env[name]) return process.env[name];
  for (const file of ['.env.local', '.env']) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (m && m[1] === name) return m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
  return '';
}

const password = setting('SUPABASE_DB_PASSWORD');
const ref = /https:\/\/([a-z0-9]+)\.supabase\.co/.exec(setting('NEXT_PUBLIC_SUPABASE_URL'))?.[1];
if (!password || !ref) {
  console.error('Set SUPABASE_DB_PASSWORD and NEXT_PUBLIC_SUPABASE_URL in .env or .env.local first.');
  process.exit(2);
}
const encoded = encodeURIComponent(password);
const url = `postgresql://postgres:${encoded}@db.${ref}.supabase.co:5432/postgres`;
const mask = (s) => s.split(encoded).join('***').split(password).join('***');

const work = mkdtempSync(join(tmpdir(), 'sb-migrate-'));
try {
  cpSync('supabase/migrations', join(work, 'supabase', 'migrations'), { recursive: true });
  writeFileSync(join(work, 'supabase', 'config.toml'), 'project_id = "star-wolf"\n');
  const sub = {
    list: 'migration list',
    'dry-run': 'db push --dry-run',
    push: 'db push --yes',
  }[cmd];
  // The URL goes through an environment variable: a `%xx` in the encoded password would otherwise be chewed
  // up by cmd.exe, and the password never appears in the shell history.
  const urlArg = process.platform === 'win32' ? '%SB_DB_URL%' : '"$SB_DB_URL"';
  const r = spawnSync(`npx --yes supabase --workdir "${work}" ${sub} --remote ${urlArg}`, {
    shell: true,
    encoding: 'utf8',
    env: { ...process.env, SB_DB_URL: url },
  });
  process.stdout.write(mask(r.stdout ?? ''));
  process.stderr.write(mask(r.stderr ?? ''));
  process.exitCode = r.status ?? 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}
