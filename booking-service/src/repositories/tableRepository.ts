import { pool } from '../config/db';
import { ITable } from '../types/booking';

export const tableRepository = {
    async findFreeTables(
        bookingId: string,
        restaurantId: string,
        seatCount: number,
        reservationStart: string,
        reservationEnd: string,
    ): Promise<ITable[]> {
        const query = `
            SELECT t.*
            FROM tables t
            WHERE t.restaurant_id = $2
                AND t.seat_count >= $3
                AND NOT EXISTS (
                    SELECT 1 FROM bookings b
                    WHERE b.table_id = t.id
                        AND b.status != 'REJECTED'
                        AND (b.reservation_start, b.reservation_end) OVERLAPS ($4::timestamp, $5::timestamp)
                )
                AND NOT EXISTS (
                    SELECT 1 FROM bookings b
                    WHERE b.table_id IS NULL
                        AND b.id != $1
                        AND b.restaurant_id = $2
                        AND b.status != 'REJECTED'
                        AND b.guest_count <= t.seat_count
                        AND (b.reservation_start, b.reservation_end) OVERLAPS ($4::timestamp, $5::timestamp)
                )
            ORDER BY t.seat_count ASC
        `;
        
        const result = await pool.query(query, [
            bookingId,
            restaurantId,
            seatCount,
            reservationStart,
            reservationEnd
        ]);

        let tables: ITable[] = [];
        
        if (!!result.rows) {
            tables = result.rows.map((table) => {
                return {
                    id: table.id,
                    restaurantId: table.restaurant_id,
                    tableNumber: table.table_number,
                    seatCount: table.seat_count,
                    createdAt: table.created_at,
                }
            })
        }
        
        return tables;
    },

    async getTableById(id: string): Promise<ITable | null> {
        const query = 'SELECT * FROM tables WHERE id = $1';
        const result = await pool.query(query, [id]);
    
        return result.rows[0] || null;
    }
};