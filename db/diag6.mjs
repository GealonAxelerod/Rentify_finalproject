import net from 'net'
import mssql from 'mssql'

// 1) Raw socket to 1433 to confirm TDS listener reachable
for (const host of ['127.0.0.1','::1']) {
  await new Promise((resolve) => {
    const s = net.connect({ port: 1433, host, timeout: 3000 })
    s.on('connect', () => { console.log(`RAW ${host}:1433 -> connect OK (closed)`); s.destroy(); resolve() })
    s.on('error', e => { console.log(`RAW ${host}:1433 -> ${e.code||e.message}`); resolve() })
    s.on('timeout', () => { console.log(`RAW ${host}:1433 -> timeout`); s.destroy(); resolve() })
  })
}

// 2) mssql to 1433, both encrypt settings, IPv4 and IPv6
const combos = [
  ['127.0.0.1', false], ['127.0.0.1', true], ['::1', false], ['::1', true],
]
for (const [host, enc] of combos) {
  try {
    const pool = await mssql.connect({
      server: host, database: 'RentifyDB',
      user: 'Xander', password: '', domain: '.',
      connectionTimeout: 8000, requestTimeout: 8000,
      options: { port: 1433, encrypt: enc, trustServerCertificate: true },
    })
    const r = await pool.query("SELECT @@SERVERNAME AS s, DB_NAME() AS db, (SELECT COUNT(*) FROM sys.tables) AS tables")
    console.log(`OK   ${host}:1433 enc=${enc}:`, JSON.stringify(r.recordset[0]))
    await pool.close()
    process.exit(0) // stop at first success
  } catch (err) {
    console.log(`FAIL ${host}:1433 enc=${enc}: ${err.message}`)
  }
}
