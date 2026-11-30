import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()
const { Pool } = pg
export const pool = new Pool({ connectionString: process.env.DATABASE_URL })
export const query = <T extends pg.QueryResultRow = pg.QueryResultRow>(text: string, values?: unknown[]) => pool.query<T>(text, values)
