import { promises as fs } from 'fs';
import path from 'path';
import { createPool } from 'mysql2/promise';

async function runMigrations() {
  const pool = createPool({
    uri: process.env.DATABASE_URL!,
    ssl: {
      minVersion: 'TLSv1.2',
    }
  });

  try {
    console.log('Starting database migrations...');

    const migrationsDir = path.join(process.cwd(), 'src/lib/db/migrations');
    const files = await fs.readdir(migrationsDir);
    const sqlFiles = files.filter(f => f.endsWith('.sql')).sort();

    for (const file of sqlFiles) {
      console.log(`Running migration: ${file}`);
      const filePath = path.join(migrationsDir, file);
      const sql = await fs.readFile(filePath, 'utf-8');

      // Execute the entire SQL file at once - TiDB supports multi-statement execution
      const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--') && s !== '');

      // Execute each CREATE TABLE statement separately to ensure proper order
      for (const statement of statements) {
        if (statement.trim().length > 0) {
          await pool.query(statement);
        }
      }

      console.log(`✓ Completed: ${file}`);
    }

    console.log('All migrations completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations().catch(console.error);
}

export default runMigrations;
