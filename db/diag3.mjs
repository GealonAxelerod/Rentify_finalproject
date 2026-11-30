import mssql from 'mssql'

async function tryConfig(label, config) {
  console.log(`\n=== ${label} ===`)
  try {
    const pool = await mssql.connect(config)
    const r = await pool.query("SELECT @@SERVERNAME AS s, @@VERSION LIKE N'2019%' AS is_2019, DB_NAME() AS db")
    console.log('OK:', JSON.stringify(r.recordset[0]))
    await pool.close()
  } catch (err) {
    console.log('FAIL:', err.message)
    if (err.errors) for (const e of err.errors) console.log('  ->', e.message)
  }
}

const baseOpts = { encrypt: false, trustServerCertificate: true }

// Default instance via explicit dynamic port 49700
await tryConfig('default YURICHIEE port 49700', {
  server: '127.0.0.1', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  options: { ...baseOpts, port: 49700 },
  connectionTimeout: 10000, requestTimeout: 10000,
})

// SQL_VER2 via explicit dynamic port 59626
await tryConfig('SQL_VER2 port 59626', {
  server: '127.0.0.1', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  options: { ...baseOpts, port: 59626 },
  connectionTimeout: 10000, requestTimeout: 10000,
})

// Also try encrypt=true on default (in case TLS is required)
await tryConfig('default YURICHIEE port 49700, encrypt=true', {
  server: '127.0.0.1', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  options: { encrypt: true, trustServerCertificate: true, port: 49700 },
  connectionTimeout: 10000, requestTimeout: 10000,
})
