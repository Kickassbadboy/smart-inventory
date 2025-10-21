import fs from 'fs';
import path from 'path';
import sequelize from './db.js';

const MIGRATIONS_DIR = path.resolve('./migrations');

async function ensureMetaTable() {
  await sequelize.getQueryInterface().createTable('SequelizeMeta', {
    name: { type: 'VARCHAR(255)', primaryKey: true },
  }).catch(() => {});
}

async function appliedMigrations() {
  try {
    const rows = await sequelize.query("SELECT name FROM SequelizeMeta", { type: sequelize.QueryTypes.SELECT });
    return rows.map(r => r.name);
  } catch (e) {
    return [];
  }
}

export async function migrateUp() {
  await sequelize.authenticate();
  await ensureMetaTable();
  const applied = await appliedMigrations();
  const files = fs.readdirSync(MIGRATIONS_DIR).filter(f => f.endsWith('.js')).sort();
  for (const file of files) {
    if (applied.includes(file)) continue;
    const mod = await import(path.join(MIGRATIONS_DIR, file));
    if (mod.up) {
      console.log('Applying', file);
      await mod.up(sequelize.getQueryInterface(), sequelize.constructor);
      await sequelize.getQueryInterface().insert(null, 'SequelizeMeta', { name: file }).catch(async () => {
        // fallback: insert using raw query
        await sequelize.query("INSERT INTO SequelizeMeta (name) VALUES (?)", { replacements: [file] });
      });
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  migrateUp().then(() => {
    console.log('Migrations applied');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
