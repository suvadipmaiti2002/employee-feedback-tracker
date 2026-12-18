import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { db } from '../lib/db.js';

const migrationDirectory = resolve(process.cwd(), 'supabase', 'migrations');
const migrationPattern = /^\d+_[a-z0-9_-]+\.sql$/i;
const advisoryLockId = 1_843_913_027;

interface AppliedMigration {
  version: string;
  checksum: string;
}

const client = await db.connect();
let lockAcquired = false;
let transactionOpen = false;

try {
  await client.query('select pg_advisory_lock($1)', [advisoryLockId]);
  lockAcquired = true;

  await client.query('create schema if not exists app_meta');
  await client.query(`
    create table if not exists app_meta.schema_migrations (
      version text primary key,
      checksum text not null,
      applied_at timestamptz not null default now()
    )
  `);

  const files = (await readdir(migrationDirectory))
    .filter((file) => migrationPattern.test(file))
    .sort((a, b) => a.localeCompare(b));

  const appliedResult = await client.query<AppliedMigration>(
    'select version, checksum from app_meta.schema_migrations order by version',
  );
  const applied = new Map(appliedResult.rows.map((row) => [row.version, row.checksum]));

  for (const filename of files) {
    const sql = await readFile(resolve(migrationDirectory, filename), 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    const previousChecksum = applied.get(filename);

    if (previousChecksum) {
      if (previousChecksum !== checksum) {
        throw new Error(`Applied migration ${filename} was changed. Add a new migration instead of editing an applied one.`);
      }
      console.info(`Already applied: ${filename}`);
      continue;
    }

    console.info(`Applying: ${filename}`);
    await client.query('begin');
    transactionOpen = true;
    await client.query(sql);
    await client.query(
      'insert into app_meta.schema_migrations (version, checksum) values ($1, $2)',
      [filename, checksum],
    );
    await client.query('commit');
    transactionOpen = false;
    console.info(`Applied: ${filename}`);
  }

  if (files.length === 0) console.info('No migration files found.');
} catch (error) {
  if (transactionOpen) await client.query('rollback');
  console.error('Migration failed:', error);
  process.exitCode = 1;
} finally {
  if (lockAcquired) await client.query('select pg_advisory_unlock($1)', [advisoryLockId]);
  client.release();
  await db.end();
}
