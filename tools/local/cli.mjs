import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkEnv, checkEnvText, credentials, localDocker } from './safety.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dbRequire = createRequire(join(root, 'packages/db/package.json'));
const command = process.argv[2];
const cliEnv = { ...process.env };
// Do not let inherited Supabase flags select a different checkout or cloud project.
for (const key of Object.keys(cliEnv)) if (key.startsWith('SUPABASE_')) delete cliEnv[key];

function run(bin, args, { env = cliEnv, cwd = root, visible = false } = {}) {
  const result = spawnSync(bin, args, {
    cwd,
    env,
    encoding: 'utf8',
    shell: false,
    stdio: visible ? 'inherit' : 'pipe',
    windowsHide: true,
  });
  if (result.error?.code === 'ENOENT')
    throw new Error(
      `${bin} is not on PATH. Install prerequisites manually; see docs/local-development.md.`,
    );
  if (result.error || result.status !== 0)
    throw new Error(
      `${bin} ${args[0]} failed. Check the local service and CLI version; no credentials are printed. See docs/local-development.md.`,
    );
  return result.stdout?.trim();
}
const supabase = (args) => run('supabase', [...args, '--workdir', root]);

function validateEnv(expected) {
  checkEnv(process.env, expected, 'Process environment');
  for (const base of [root, join(root, 'apps/web')]) {
    for (const name of ['.env', '.env.local', '.env.development', '.env.development.local']) {
      const path = join(base, name);
      if (existsSync(path)) checkEnvText(readFileSync(path, 'utf8'), expected, path);
    }
  }
  const target = join(root, 'apps/web/.env.local');
  if (existsSync(target)) {
    // Existing files must be complete: never append or overwrite user settings.
    const text = readFileSync(target, 'utf8');
    for (const key of Object.keys(expected)) {
      if (!new RegExp(`^${key}=`, 'm').test(text))
        throw new Error(
          `apps/web/.env.local is incomplete (${key}). Update it manually; no files changed.`,
        );
    }
  }
}

async function main() {
  if (!['check', 'bootstrap', 'reset'].includes(command) || process.argv.length !== 3) {
    throw new Error(
      'Usage: node tools/local/cli.mjs check|bootstrap|reset (no database URLs or extra flags accepted)',
    );
  }
  const config = readFileSync(join(root, 'supabase/config.toml'), 'utf8');
  if (!/^project_id = "Qajet"\r?$/m.test(config))
    throw new Error('Expected local Supabase project Qajet.');
  for (const spec of [
    'postgres',
    'drizzle-orm/postgres-js',
    'drizzle-orm/postgres-js/migrator',
    'tsx/cli',
    '@supabase/supabase-js',
  ])
    dbRequire.resolve(spec);
  run('docker', ['--version']);
  const context = JSON.parse(run('docker', ['context', 'inspect']));
  localDocker(context[0]?.Endpoints?.docker?.Host);
  // biome-ignore lint/suspicious/noUndeclaredEnvVars: standalone local command, never cached by Turbo.
  if (process.env.DOCKER_HOST) localDocker(process.env.DOCKER_HOST);
  run('docker', ['info']);
  supabase(['--version']);
  // Check installed CLI capabilities before any mutations.
  for (const args of [['start'], ['status'], ['db', 'reset']]) supabase([...args, '--help']);
  if (command === 'check') {
    console.log(
      'Local prerequisites available. No services started, database changed, or env files written.',
    );
    return;
  }
  console.log('Starting local Supabase project Qajet (first start may download Docker images)…');
  supabase(['start']);
  let expected = credentials(JSON.parse(supabase(['status', '--output', 'json'])));
  validateEnv(expected);
  if (command === 'reset') {
    console.log(
      'Resetting ONLY local Supabase project Qajet on port 54322; local database data will be replaced.',
    );
    supabase(['db', 'reset', '--local', '--no-seed', '--yes']);
    expected = credentials(JSON.parse(supabase(['status', '--output', 'json'])));
    validateEnv(expected);
  }
  const postgres = dbRequire('postgres');
  const { drizzle } = dbRequire('drizzle-orm/postgres-js');
  const { migrate } = dbRequire('drizzle-orm/postgres-js/migrator');
  const sql = postgres(expected.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 10 });
  let populated;
  try {
    await migrate(drizzle(sql), { migrationsFolder: join(root, 'packages/db/migrations') });
    const [row] = await sql`select exists(select 1 from public.users) as populated`;
    populated = row.populated;
  } finally {
    await sql.end();
  }
  if (!populated) {
    console.log('Seeding local demo accounts and orders…');
    run(process.execPath, [dbRequire.resolve('tsx/cli'), 'src/seed/index.ts'], {
      cwd: join(root, 'packages/db'),
      env: { ...cliEnv, ...expected },
      visible: true,
    });
  } else
    console.log(
      'Existing users found: bootstrap preserves data and skips seed. Use db:reset only to replace local demo data.',
    );
  const { createClient } = dbRequire('@supabase/supabase-js');
  const client = createClient(
    expected.NEXT_PUBLIC_SUPABASE_URL,
    expected.SUPABASE_SERVICE_ROLE_KEY,
  );
  const { data, error } = await client.storage.listBuckets();
  if (error) throw new Error('Cannot list local Storage buckets.');
  if (!data.some((bucket) => bucket.id === 'qajet-docs')) {
    const result = await client.storage.createBucket('qajet-docs', { public: false });
    if (result.error) throw new Error('Cannot create local qajet-docs bucket.');
  }
  const target = join(root, 'apps/web/.env.local');
  if (!existsSync(target))
    writeFileSync(
      target,
      `${Object.entries(expected)
        .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
        .join('\n')}\n`,
      { flag: 'wx', mode: 0o600 },
    );
  console.log(
    'Local setup complete. Run pnpm dev; open http://localhost:3000. Demo password: qajet2026',
  );
}

main().catch((error) => {
  // Dependency failures are actionable without leaking SQL parameters or credentials.
  console.error(
    error.code === 'MODULE_NOT_FOUND'
      ? 'Dependencies missing. Run pnpm i first.'
      : error.message?.includes('postgres') && error.query
        ? 'Local database operation failed; inspect local migrations.'
        : error.message,
  );
  process.exitCode = 1;
});
