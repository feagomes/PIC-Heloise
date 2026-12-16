import pg from 'pg'
import { readFile } from 'node:fs/promises'

export const db = new pg.Pool({
  host: '127.0.0.1',
  port: Number(process.env.PIC_DB_PORT || 55432),
  database: 'pic_heloise',
  user: 'pic',
  password: process.env.PIC_DB_PASSWORD || 'pic_demo_local',
  connectionTimeoutMillis: 2000,
})
db.on('error', error => console.error('PostgreSQL do PIC:', error.code))

let initialized
export function prepareDatabase() {
  initialized ??= (async () => {
    const { rows: [row] } = await db.query("SELECT to_regclass('public.compartilhamento_prototipo') AS ready")
    if (!row.ready) await transaction(async client => {
      await client.query('SELECT pg_advisory_xact_lock(814928)')
      const result = await client.query("SELECT to_regclass('public.compartilhamento_prototipo') AS ready")
      if (!result.rows[0].ready) {
        const sql = await readFile(new URL('../../database/03-prototipo.sql', import.meta.url), 'utf8')
        await client.query(sql.replace(/^BEGIN;|COMMIT;\s*$/g, ''))
      }
    })
  })().catch(error => { initialized = null; throw error })
  return initialized
}

export async function transaction(run) {
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    const result = await run(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
