import { Pool } from 'pg';


export const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'booking_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres123',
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