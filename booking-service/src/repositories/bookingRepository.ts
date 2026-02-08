import { pool } from '../config/db';
import { IBooking, BookingStatus } from '../types/booking';

export const bookingRepository = {
    // async findById(id: string): Promise<IBooking | null> {
    //     const query = 'SELECT * FROM bookings WHERE id = $1';

    //     const result = await pool.query(query, [id]);

    //     return result.rows[0] || null;
    // },

    async updateStatus(id: string, status: BookingStatus): Promise<void> {
        const query = `
            UPDATE bookings
            SET status = $1, updated_at = NOW()
            WHERE id = $2
        `;

        await pool.query(query, [status, id]);
    },

    async assignTable(bookingId: string, tableId: string): Promise<boolean> {
        const query = `
            UPDATE bookings 
            SET table_id = $1, status = 'CONFIRMED', updated_at = NOW()
            WHERE id = $2
                AND table_id IS NULL
                AND status != 'REJECTED'
        `;

        const result = await pool.query(query, [tableId, bookingId]);

        return (result.rowCount || 0) > 0;
    },

    // async getConfirmedBookingsForTime(
    //     restaurantId: string, 
    //     date: string, 
    //     time: string
    // ): Promise<IBooking[]> {
    //     const query = `
    //         SELECT * FROM bookings 
    //         WHERE restaurant_id = $1 
    //             AND reservation_date = $2 
    //             AND reservation_time = $3
    //             AND status = 'CONFIRMED'
    //     `;

    //     const result = await pool.query(query, [restaurantId, date, time]);

    //     return result.rows;
    // },

    // async getBookingWithDetails(id: string): Promise<any> {
    //     const query = `
    //         SELECT
    //             *,
    //             restaurants.name as restaurant_name,
    //             tables.table_number,
    //             tables.seat_count
    //         FROM bookings
    //         LEFT JOIN restaurants ON bookings.restaurant_id = restaurants.id
    //         LEFT JOIN tables ON bookings.table_id = tables.id
    //         WHERE bookings.id = $1
    //     `;

    //     const result = await pool.query(query, [id]);

    //     return result.rows[0];
    // }
} 