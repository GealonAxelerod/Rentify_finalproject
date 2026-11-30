import mssql from 'mssql'

async function tryConfig(label, config) {
  console.log(`\n=== ${label} ===`)
  try {
    const pool = await mssql.connect(config)
    const r = await pool.query("SELECT @@SERVERNAME AS s, @@VERSION LIKE N'2019%' AS is2019, DB_NAME() AS db")
    console.log('OK:', JSON.stringify(r.recordset[0]))
    await pool.close()
  } catch (err) {
    console.log('FAIL:', err.message)
    if (err.errors) for (const e of err.errors) console.log('  ->', e.message)
  }
}

// Default instance, no encryption (local trusted dev)
await tryConfig('default YURICHIEE, encrypt=false, NTLM Xander', {
  server: 'YURICHIEE', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  connectionTimeout: 10000, requestTimeout: 10000,
  options: { encrypt: false, trustServerCertificate: true },
})

// Default instance, encrypt=true but TLSv1.2 pinned
await tryConfig('default YURICHIEE, encrypt=true, trustServerCert=true, NTLM', {
  server: 'YURICHIEE', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  connectionTimeout: 10000, requestTimeout: 10000,
  options: { encrypt: true, trustServerCertificate: true, tlsMinVersion: 'TLSv1.2' },
})

// Named instance with explicit port 1433 (in case SQL_VER2 is on default port)
await tryConfig('YURICHIEE\SQL_VER2 port 1433, encrypt=false, NTLM', {
  server: 'YURICHIEE\SQL_VER2', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  connectionTimeout: 10000, requestTimeout: 10000,
  options: { encrypt: false, trustServerCertificate: true, port: 1433 },
})
