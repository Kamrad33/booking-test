import { Pool } from 'pg';
import { DB_HOST, DB_NAME, DB_PASSWORD, DB_PORT, DB_USER } from './template-env-constants';


export const pool = new Pool({
    host: DB_HOST,
    port: parseInt(DB_PORT),
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

export const checkDatabaseConnection = async (): Promise<boolean> => {
    try {
        const client = await pool.connect();

        await client.query('SELECT 1');

        client.release();

        console.log('✅ Database connection established');

        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error);

        return false;
    }
};