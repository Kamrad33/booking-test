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
				reservation_start TIMESTAMP NOT NULL,
				reservation_end TIMESTAMP NOT NULL,
				status VARCHAR(30) NOT NULL DEFAULT 'CREATED' 
				CHECK (status IN ('CREATED', 'CHECKING_AVAILABILITY', 'CONFIRMED', 'REJECTED')),
				created_at TIMESTAMP DEFAULT NOW(),
				updated_at TIMESTAMP DEFAULT NOW(),
				CHECK (reservation_end > reservation_start)
			);

			-- Индекс для проверки пересечений броней
			CREATE INDEX IF NOT EXISTS idx_bookings_restaurant_time_range 
			ON bookings(restaurant_id, reservation_start, reservation_end, status);

			CREATE INDEX IF NOT EXISTS idx_bookings_date 
			ON bookings(DATE(reservation_start), restaurant_id);
			
			CREATE INDEX IF NOT EXISTS idx_tables_restaurant_seats 
			ON tables(restaurant_id, seat_count);
		`);
		
		console.log('SUCCESS | initDb');
    } catch (error) {
        console.error('ERROR | initDb:', error);
        throw error;
    } finally {
        client.release();
    }
};