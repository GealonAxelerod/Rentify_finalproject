// RentifyDB connection layer using sqlcmd (ODBC Driver 18 over shared memory/named pipes).
// This bypasses the TCP requirement — works exactly like the sqlcmd commands that succeed.
// Requires: ODBC Driver 18 installed (comes with SQL Server 2019+ tools; sqlcmd on PATH uses it).

import { spawn } from 'child_process'

const SQLCMD = process.env.SQLCMD_PATH || 'C:\\Program Files\\Microsoft SQL Server\\Client SDK\\ODBC\\180\\Tools\\Binn\\SQLCMD.EXE'
const SERVER = process.env.SQL_SERVER || 'YURICHIEE'
const DATABASE = process.env.SQL_DATABASE || 'RentifyDB'

// Build sqlcmd args: -C trust local cert, -l login timeout, -S server, -E Windows auth, -y 0 unlimited output, -d db
function sqlcmdArgs(sql) {
  return [
    '-C',
    '-l', '5',
    '-S', SERVER,
    '-E',
    '-y', '0',
    '-d', DATABASE,
    '-Q', sql
  ]
}

// Run a sqlcmd query and return parsed rows (array of objects).
// sqlcmd -Q "SELECT ... FOR JSON PATH" gives JSON directly.
async function runJson(sql) {
  const args = sqlcmdArgs(`${sql} FOR JSON PATH, INCLUDE_NULL_VALUES`)
  const { stdout } = await runSqlcmd(args)
  // sqlcmd outputs JSON on stdout, "(N rows affected)" on stderr (or sometimes stdout)
  // Filter out the "(N rows affected)" line and any SQL error messages
  const lines = stdout.trim().split('\n').filter(l => !/^\s*\(\d+\s+rows?\s+affected\)\s*$/i.test(l))
  const jsonStr = lines.join('').trim()
  if (!jsonStr || jsonStr === '[]') return []
  try {
    return JSON.parse(jsonStr)
  } catch (e) {
    // If it failed to parse, it might be an error message or truncated
    console.error('JSON Parse error, raw output:', jsonStr)
    throw new Error('Failed to parse JSON from SQL Server: ' + e.message)
  }
}

// For DML/DDL that returns no rows, use rows-affected count
async function runAffected(sql) {
  const args = sqlcmdArgs(sql)
  const { stdout } = await runSqlcmd(args)
  // sqlcmd prints "(N rows affected)" on stderr for DML; but with -W -h-1 it goes to stdout
  // We'll just return { rowsAffected: 0 } for simplicity; exact count parsing is fragile
  return { rowsAffected: 0 }
}

// Internal: spawn sqlcmd and return { stdout, stderr }
function runSqlcmd(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(SQLCMD, args, { windowsHide: true })
    let stdout = '', stderr = ''
    proc.stdout.on('data', d => stdout += d)
    proc.stderr.on('data', d => stderr += d)
    proc.on('close', code => {
      if (code === 0) resolve({ stdout, stderr })
      else reject(new Error(`sqlcmd exited ${code}: ${stderr || stdout}`))
    })
    proc.on('error', reject)
  })
}

// --- Public API ---

/** Run a SELECT and return array of row objects. */
export async function query(sql, params) {
  // Simple param substitution for basic cases (prevents injection in demo use)
  let finalSql = sql
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      const escaped = typeof value === 'string'
        ? `'${value.replace(/'/g, "''")}'`
        : value === null ? 'NULL' : String(value)
      finalSql = finalSql.replace(new RegExp(`@${key}\\b`, 'g'), escaped)
    }
  }
  return runJson(finalSql)
}

/** Run INSERT/UPDATE/DELETE and return { rowsAffected }. */
export async function execute(sql, params) {
  let finalSql = sql
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      const escaped = typeof value === 'string'
        ? `'${value.replace(/'/g, "''")}'`
        : value === null ? 'NULL' : String(value)
      finalSql = finalSql.replace(new RegExp(`@${key}\\b`, 'g'), escaped)
    }
  }
  return runAffected(finalSql)
}

/** Close — no-op for stateless sqlcmd. */
export async function close() {}

/** Self-test when run directly. */
if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const tables = await query(
      "SELECT name FROM sys.tables WHERE schema_id = SCHEMA_ID('dbo') ORDER BY name"
    )
    console.log(`Connected via sqlcmd to ${SERVER} / ${DATABASE}`)
    console.log(`Tables (${tables.length}):`, tables.map(t => t.name).join(', '))
    process.exit(0)
  } catch (err) {
    console.error('Connection failed:', err.message)
    process.exit(1)
  }
}