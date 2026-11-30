import net from 'net'
import mssql from 'mssql'

const targets = [
  { label: '49700 (default instance, pid 6712)', host: '127.0.0.1', port: 49700 },
  { label: '59626 (SQL_VER2, pid 15528)', host: '127.0.0.1', port: 59626 },
]

for (const t of targets) {
  // raw socket test first
  await new Promise((resolve) => {
    const s = net.connect({ host: t.host, port: t.port, timeout: 4000 })
    const timer = setTimeout(() => { console.log(`RAW ${t.label} -> timeout`); s.destroy(); resolve() }, 5000)
    s.on('connect', () => {
      // read the TDS banner to confirm it's SQL Server
      let data = ''
      s.on('data', chunk => { data += chunk.toString(); if (data.length > 20 || /TDS|Microsoft/i.test(data)) { clearTimeout(timer); s.destroy(); resolve() } })
      s.on('error', () => { clearTimeout(timer); resolve() })
      // wait for data or error
      setTimeout(() => { clearTimeout(timer); s.destroy(); resolve() }, 3000)
    })
    s.on('error', e => { console.log(`RAW ${t.label} -> ${e.code || e.message}`); clearTimeout(timer); resolve() })
  })
}

// Now test mssql against 49700 with encrypt=false
try {
  const pool = await mssql.connect({
    server: '127.0.0.1',
    database: 'RentifyDB',
    user: 'Xander',
    password: '',
    domain: '.',
    connectionTimeout: 8000,
    requestTimeout: 8000,
    options: { port: 49700, encrypt: false, trustServerCertificate: true },
  })
  const r = await pool.query('SELECT DB_NAME() AS db, @@VERSION AS ver')
  console.log('MSSQL 49700 OK:', JSON.stringify(r.recordset[0]))
  await pool.close()
} catch (e) {
  console.log('MSSQL 49700 FAIL:', e.message)
}

// Also test with encrypt=true
try {
  const pool = await mssql.connect({
    server: '127.0.0.1',
    database: 'RentifyDB',
    user: 'Xander',
    password: '',
    domain: '.',
    connectionTimeout: 8000,
    requestTimeout: 8000,
    options: { port: 49700, encrypt: true, trustServerCertificate: true },
  })
  const r = await pool.query('SELECT DB_NAME() AS db')
  console.log('MSSQL 49700 enc=true OK:', JSON.stringify(r.recordset[0]))
  await pool.close()
} catch (e) {
  console.log('MSSQL 49700 enc=true FAIL:', e.message)
}
