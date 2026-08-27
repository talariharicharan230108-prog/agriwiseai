import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory as well as process cwd
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();


async function runMigrations() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    console.error(`
❌ Error: Missing DATABASE_URL environment variable!
Please configure your Supabase PostgreSQL connection string in server/.env:

Example format:
DATABASE_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
    `);
    process.exit(1);
  }

  // Candidate paths for migration SQL file
  const candidatePaths = [
    path.resolve(__dirname, '../../../supabase/migrations/001_initial_schema.sql'),
    path.resolve(process.cwd(), 'supabase/migrations/001_initial_schema.sql'),
    path.resolve(process.cwd(), '../supabase/migrations/001_initial_schema.sql')
  ];

  const sqlPath = candidatePaths.find(p => fs.existsSync(p));

  if (!sqlPath) {
    console.error(`❌ Migration file not found in candidate paths:`);
    candidatePaths.forEach(p => console.error(`   - ${p}`));
    process.exit(1);
  }

  console.log(`⏳ Reading migration file from: ${sqlPath}`);
  const sql = fs.readFileSync(sqlPath, 'utf8');

  console.log(`🔌 Connecting to Supabase Cloud PostgreSQL database...`);
  const client = new pg.Client({
    connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log(`✅ Database connection established.`);
    
    console.log(`⚡ Running migration scripts, RLS policies, and seed data...`);
    await client.query(sql);
    
    console.log(`🎉 Migration completed successfully! Tables, indexes, RLS policies, and seed data have been initialized.`);
  } catch (error) {
    console.error(`❌ Migration execution failed:`, error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigrations();

