// RentifyDB connection layer (Node + mssql / tedious).
//
// Reads the target from environment variables (populated from .env.local):
//   SQL_SERVER     -> instance, e.g. "YURICHIEE" (default) or "YURICHIEE\SQL_VER2"
//   SQL_DATABASE   -> database name, default "RentifyDB"
//   MSSQL_USER / MSSQL_DOMAIN -> Windows integrated auth (no password needed)
//   MSSQL_PASSWORD -> if set, uses SQL auth with user + password
//   MSSQL_ENCRYPT  -> "false" disables TLS (trusted local dev)
//
// Usage:
//   import { query, close } from '../db/connection.mjs'
//   const rows = await query('SELECT TOP 5 id, name FROM categories')
//   await close()

import mssql from 'mssql'

const instance = process.env.SQL_SERVER || 'YURICHIEE'
const database = process.env.SQL_DATABASE || 'RentifyDB'
const encrypt = process.env.MSSQL_ENCRYPT !== 'false'
const user = process.env.MSSQL_USER || process.env.USER || ''
const domain = process.env.MSSQL_DOMAIN || '.'

// Windows integrated auth (NTLM) when no explicit password is supplied;
// SQL auth otherwise. Setting `domain` makes tedious use NTLM, which is the
// programmatic equivalent of sqlcmd's `-E` / SSMS Windows Authentication.
const config = {
  server: instance,
  database,
  connectionTimeout: Number(process.env.MSSQL_CONNECT_TIMEOUT_MS || 15000),
  requestTimeout: Number(process.env.MSSQL_REQUEST_TIMEOUT_MS || 30000),
  pool: { max: Number(process.env.MSSQL_POOL_MAX || 10), min: 0, idleTimeoutMillis: 30000 },
  options: {
    encrypt,
    trustServerCertificate: true, // local SQL Server uses a self-signed cert
    useNestedTransactions: false,
  },
}

if (process.env.MSSQL_PASSWORD) {
  config.user = user
  config.password = process.env.MSSQL_PASSWORD
  config.domain = process.env.MSSQL_DOMAIN
} else {
  // Integrated: current Windows user, empty password, local domain.
  config.user = user
  config.password = ''
  config.domain = domain
}

let poolPromise = null

export function getPool() {
  if (!poolPromise) {
    poolPromise = mssql.connect(config).catch(err => {
      poolPromise = null // allow a retry on the next call
      throw err
    })
  }
  return poolPromise
}

// Run a query and resolve to the array of result rows.
export async function query(sql, params) {
  const pool = await getPool()
  const request = pool.request()
  if (params) for (const [key, value] of Object.entries(params)) request.input(key, value)
  const result = await request.query(sql)
  return result.recordset
}

// Run a query that returns nothing (DDL/DML) and resolve to the row-count metadata.
export async function execute(sql, params) {
  const pool = await getPool()
  const request = pool.request()
  if (params) for (const [key, value] of Object.entries(params)) request.input(key, value)
  const result = await request.query(sql)
  return { rowsAffected: result.rowsAffected.reduce((a, b) => a + b, 0) }
}

export async function close() {
  if (poolPromise) {
    const pool = await poolPromise
    await pool.close()
    poolPromise = null
  }
}

// Run directly: node db/connection.mjs
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  try {
    const tables = await query(
      "SELECT name FROM sys.tables WHERE schema_id = SCHEMA_ID('dbo') ORDER BY name"
    )
    const counts = await query(
      "SELECT t.name, (SELECT COUNT(*) FROM sys.tables x WHERE x.object_id = t.object_id) AS c, \
       (SELECT COUNT(*) FROM sys.tables) AS total_tables, \
       (SELECT COUNT(*) FROM sys.foreign_keys) AS total_fks \
       FROM sys.tables t WHERE t.name = 'users'"
    )
    console.log(`Connected to ${config.server} / ${database}`)
    console.log(`Auth: ${config.password ? 'SQL (' + config.user + ')' : 'Windows integrated (' + config.user + '@' + config.domain + ')'}`)
    console.log(`Tables: ${tables.length}${counts[0] ? `  (sample: users -> ${counts[0].c})` : ''}`)
    await close()
    process.exit(0)
  } catch (err) {
    console.error('Connection failed:', err.message)
    process.exit(1)
  }
}
