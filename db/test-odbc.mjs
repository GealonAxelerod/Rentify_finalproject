import { query } from './connection-odbc.mjs'

try {
  const rows = await query("SELECT @@SERVERNAME AS srv, DB_NAME() AS db")
  console.log('Connected to:', rows)
  const tables = await query("SELECT name FROM sys.tables WHERE schema_id = SCHEMA_ID('dbo') ORDER BY name")
  console.log(`Tables (${tables.length}):`, tables.map(t => t.name).join(', '))
  process.exit(0)
} catch(e) {
  console.error('error:', e.message)
  process.exit(1)
}
