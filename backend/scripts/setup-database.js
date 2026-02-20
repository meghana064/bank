/**
 * One-time database setup - creates tables in Supabase
 * Run: node scripts/setup-database.js
 *
 * Requires in .env:
 *   SUPABASE_URL=https://xxx.supabase.co
 *   SUPABASE_DB_PASSWORD=your-database-password
 *
 * Get the password from: Supabase Dashboard → Settings → Database → Database password
 */
import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const supabaseUrl = process.env.SUPABASE_URL;
const dbPassword = process.env.SUPABASE_DB_PASSWORD;
const databaseUrl = process.env.DATABASE_URL;

let connectionString;

if (databaseUrl) {
  connectionString = databaseUrl;
} else if (supabaseUrl && dbPassword) {
  const match = supabaseUrl.match(/https:\/\/([a-z0-9]+)\.supabase\.co/);
  const projectRef = match ? match[1] : null;
  if (!projectRef) {
    console.error('Could not parse project ID from SUPABASE_URL');
    process.exit(1);
  }
  connectionString = `postgresql://postgres:${encodeURIComponent(dbPassword)}@db.${projectRef}.supabase.co:5432/postgres`;
} else {
  console.error('');
  console.error('Add ONE of these to your .env:');
  console.error('');
  console.error('Option A - Full connection string (easiest):');
  console.error('  1. Supabase Dashboard → Settings → Database');
  console.error('  2. Copy "Connection string" → URI');
  console.error('  3. Add: DATABASE_URL="postgresql://postgres:[PASSWORD]@..."');
  console.error('');
  console.error('Option B - Use SUPABASE_URL + password:');
  console.error('  SUPABASE_DB_PASSWORD=your-database-password');
  console.error('  (Get password from Settings → Database → Database password)');
  console.error('');
  process.exit(1);
}

async function setup() {
  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('Connected to Supabase...');

    const schemaPath = join(__dirname, '../../database/schema.sql');
    const sql = readFileSync(schemaPath, 'utf8');

    await client.query(sql);
    console.log('✓ Tables created successfully!');
    console.log('');
    console.log('You can now register at http://localhost:5173/register');
  } catch (err) {
    if (err.message.includes('ECONNREFUSED') || err.message.includes('ENOTFOUND')) {
      console.error('Connection failed. Try the direct connection:');
      console.error('Use connection string from Supabase Dashboard → Settings → Database → Connection string (URI)');
      console.error('Then set DATABASE_URL in .env with that full connection string');
    } else if (err.message.includes('password') || err.message.includes('authentication')) {
      console.error('Invalid database password. Check SUPABASE_DB_PASSWORD in .env');
    } else {
      console.error('Error:', err.message);
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

setup();
