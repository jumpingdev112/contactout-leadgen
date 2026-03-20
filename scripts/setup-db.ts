import { Pool } from 'pg'
import * as fs from 'fs'
import * as path from 'path'
import * as dotenv from 'dotenv'

async function setupDatabase() {
  // Load env vars for local runs (Next.js auto-loads these for the app,
  // but this standalone script needs to load them itself).
  dotenv.config({ path: path.join(process.cwd(), '.env.local') })
  dotenv.config({ path: path.join(process.cwd(), '.env') })

  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    console.error('DATABASE_URL environment variable is not set')
    console.log('\nTo set up your local PostgreSQL database:')
    console.log('1. Install PostgreSQL locally')
    console.log('2. Create a database: createdb crm_db')
    console.log('3. Set DATABASE_URL in .env.local (or .env):')
    console.log('   DATABASE_URL=postgresql://username:password@localhost:5432/crm_db')
    process.exit(1)
  }

  const pool = new Pool({ connectionString: databaseUrl })

  try {
    console.log('Connecting to database...')
    const client = await pool.connect()

    const dbInfo = await client.query<{ current_database: string; current_schema: string }>(
      'SELECT current_database() as current_database, current_schema() as current_schema'
    )
    const info = dbInfo.rows[0]
    console.log(`Connected to database: ${info?.current_database} (schema: ${info?.current_schema})`)

    const migrationFiles = fs
      .readdirSync(__dirname)
      .filter((f) => /^\d+.*\.sql$/.test(f))
      .sort()

    if (migrationFiles.length === 0) {
      console.log('No migration files found.')
      client.release()
      return
    }

    console.log(`Found ${migrationFiles.length} migration file(s).`)
    for (const file of migrationFiles) {
      const migrationPath = path.join(__dirname, file)
      console.log(`Running migration: ${file}`)
      const migrationSql = fs.readFileSync(migrationPath, 'utf-8')
      await client.query(migrationSql)
    }

    console.log('Database setup complete!')
    client.release()
  } catch (error) {
    console.error('Database setup failed:', error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

setupDatabase()
