import { pool } from '../config/db';
import { ITable } from '../types/booking';

export const tableRepository = {
    async findFreeTables(
        restaurantId: string,
        seatCount: number,
        date: string,
        time: string,
    ): Promise<ITable[]> {
        const query = `
            SELECT t.*
            FROM tables t
            WHERE t.restaurant_id = $1
                AND t.seat_count >= $2
                AND NOT EXISTS (
                SELECT 1 FROM bookings b
                WHERE b.table_id = t.id
                    AND b.reservation_date = $3
                    AND b.reservation_time = $4
                    AND b.status != 'REJECTED'
                )
            ORDER BY t.seat_count ASC
        `;
        
        const result = await pool.query(query, [
            restaurantId,
            seatCount,
            date,
            time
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