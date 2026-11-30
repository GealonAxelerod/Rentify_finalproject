import { query, close } from './connection.mjs'

try {
  const tables = await query(
    "SELECT name FROM sys.tables WHERE schema_id = SCHEMA_ID('dbo') ORDER BY name"
  )
  console.log(`Connected to ${process.env.SQL_SERVER || 'YURICHIEE'} / ${process.env.SQL_DATABASE || 'RentifyDB'}`)
  console.log(`Table count: ${tables.length}`)
  console.log(`Tables: ${tables.map(t => t.name).join(', ')}`)
  await close()
} catch (err) {
  console.error('Connection failed:', err.message)
  process.exit(1)
}
