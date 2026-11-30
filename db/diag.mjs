import mssql from 'mssql'

async function tryConfig(label, config) {
  console.log(`\n=== ${label} ===`)
  try {
    const pool = await mssql.connect(config)
    const r = await pool.query("SELECT @@SERVERNAME AS s, DB_NAME() AS db")
    console.log('OK:', r.recordset[0])
    await pool.close()
  } catch (err) {
    console.log('FAIL:', err.message)
    if (err.errors) for (const e of err.errors) console.log('  ->', e.message)
  }
}

const base = {
  connectionTimeout: 15000,
  requestTimeout: 30000,
  options: { encrypt: true, trustServerCertificate: true },
}

// 1) default instance, NTLM via domain
await tryConfig('YURICHIEE default, NTLM user=Xander domain=.', {
  ...base, server: 'YURICHIEE', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
})

// 2) named instance, NTLM via domain
await tryConfig('YURICHIEE\SQL_VER2, NTLM user=Xander domain=.', {
  ...base, server: 'YURICHIEE\SQL_VER2', database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
})
