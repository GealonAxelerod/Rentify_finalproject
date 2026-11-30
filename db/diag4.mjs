import mssql from 'mssql'

const pool = await mssql.connect({
  server: 'YURICHIEE', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  connectionTimeout: 8000, requestTimeout: 8000,
  debug: { output: true, packet: false },
  options: { encrypt: false, trustServerCertificate: true },
}).then(p => p.query("SELECT 1 AS ok")).then(r => {
  console.log('SUCCESS:', JSON.stringify(r.recordset))
  return p
}).catch(async err => {
  console.log('FAIL:', err.message)
  if (err.errors) for (const e of err.errors) console.log('  ->', e.message)
  if (err.pool) await err.pool.close().catch(() => {})
  process.exit(1)
})
await pool.close()
