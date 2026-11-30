import mssql from 'mssql'

async function probe(label, config) {
  try {
    const pool = await mssql.connect(config)
    const r = await pool.query("SELECT @@SERVERNAME AS s, DB_NAME() AS db")
    console.log(`OK   ${label}:`, JSON.stringify(r.recordset[0]))
    await pool.close()
  } catch (err) {
    console.log(`FAIL ${label}: ${err.message}`)
    for (const e of err.errors || []) console.log(`      cause: ${e.message} ${e.code||''}`)
  }
}

const mk = (host, port, encrypt) => ({
  server: host, database: 'RentifyDB',
  user: 'Xander', password: '', domain: '.',
  connectionTimeout: 8000, requestTimeout: 8000,
  options: { port, encrypt, trustServerCertificate: true },
})

// default instance = port 49700 ; SQL_VER2 = port 59626
await probe('127.0.0.1:49700 enc=false', mk('127.0.0.1', 49700, false))
await probe('127.0.0.1:49700 enc=true',  mk('127.0.0.1', 49700, true))
await probe('localhost:49700 enc=true',  mk('localhost', 49700, true))
await probe('127.0.0.1:59626 enc=false', mk('127.0.0.1', 59626, false))
