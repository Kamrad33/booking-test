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

export const initDb = async (): Promise<void> => {
const client = await pool.connect();
  
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS tables (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
        table_number VARCHAR(20) NOT NULL,
        seat_count INTEGER NOT NULL CHECK (seat_count > 0),
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(restaurant_id, table_number)
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        restaurant_id UUID NOT NULL REFERENCES restaurants(id),
        table_id UUID REFERENCES tables(id),
        guest_count INTEGER NOT NULL CHECK (guest_count > 0),
        reservation_date DATE NOT NULL,
        reservation_time TIME NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'CREATED' 
          CHECK (status IN ('CREATED', 'CHECKING_AVAILABILITY', 'CONFIRMED', 'REJECTED')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_bookings_restaurant_date_time 
        ON bookings(restaurant_id, reservation_date, reservation_time, status);
      
      CREATE INDEX IF NOT EXISTS idx_tables_restaurant_seats 
        ON tables(restaurant_id, seat_count);
    `);
    
    console.log('DB INIT SUCCESS');
    } catch (error) {
        console.error('ERROR | initDb:', error);
        throw error;
    } finally {
        client.release();
    }
};