import net from 'net'
import mssql from 'mssql'

// Send a minimal TDS prelogin (encryption OFF) and read the server's reply banner.
function tdsBanner(host, port) {
  return new Promise((resolve) => {
    const s = net.connect({ host, port, timeout: 5000 })
    const out = (m) => { resolve(m); try { s.destroy() } catch {} }
    s.on('connect', () => {
      // TDS prelogin: type=0x12, length, dataLen, payload (0x00 term + 0x0000)
      const payload = Buffer.from([0x00, 0x00])
      const dataLen = 2
      const total = 24 + dataLen // 12-byte prelogin + 12-byte packet header
      const buf = Buffer.alloc(total)
      buf[0] = 0x12 // prelogin type
      buf.writeUInt16BE(total, 1) // total packet size
      buf.writeUInt16BE(0x0001, 3) // spid
      buf[5] = 0x00 // packet type (starter)
      buf[7] = 0x01 // version high
      buf.writeUInt16BE(dataLen, 11) // data length
      buf.set(payload, 13)
      s.write(buf)
      let data = Buffer.alloc(0)
      s.on('data', c => {
        data = Buffer.concat([data, c])
        // stop when we have a full TDS reply
        if (data.length >= 12) {
          setTimeout(() => {
            const tdsType = data[0]
            const reply = data.toString('latin1').replace(/[^\x20-\x7E]/g, '|')
            out(`CONNECTED, server sent ${data.length} bytes, TDS type=0x${tdsType.toString(16)}, header+body: ${reply.slice(0,80)}`)
          }, 800)
        }
      })
    })
    s.on('error', e => out(`RAW ERR ${e.code || e.message}`))
    s.on('timeout', () => out('RAW TIMEOUT'))
    setTimeout(() => out('RAW 6s overall timeout'), 6000)
  })
}

for (const [label, host, port] of [
  ['default(49700)', '127.0.0.1', 49700],
  ['SQL_VER2(59626)', '127.0.0.1', 59626],
]) {
  console.log(label, '=>', await tdsBanner(host, port))
}

// Full error cause chain for mssql
for (const port of [49700, 59626]) {
  try {
    const p = await mssql.connect({
      server: '127.0.0.1', database: 'RentifyDB',
      user: 'Xander', password: '', domain: '.',
      connectionTimeout: 6000, requestTimeout: 6000,
      options: { port, encrypt: false, trustServerCertificate: true },
    })
    const r = await p.query('SELECT DB_NAME() AS db')
    console.log(`MSSQL ${port} OK`, JSON.stringify(r.recordset[0])); await p.close()
  } catch (e) {
    const causes = []
    let cur = e
    while (cur && causes.length < 6) {
      causes.push(cur.message || String(cur))
      if (cur.cause && cur.cause !== e) { cur = cur.cause } else if (Array.isArray(cur.errors) && cur.errors.length) { cur = cur.errors[0] } else break
    }
    console.log(`MSSQL ${port} FAIL:\n  ${causes.join('\n  -> ')}`)
  }
}
