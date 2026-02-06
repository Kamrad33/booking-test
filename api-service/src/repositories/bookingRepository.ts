import { randomUUID } from 'crypto';
import { BookingStatus, IBooking } from '../types/booking';
import { pool } from '../config/db';

export const bookingRepository = {
    // TODO отдельный интерфейс
    async create(bookingData: {
        restaurantId: string;
        guestCount: number;
        reservationDate: string;
        reservationTime: string;
    }): Promise<IBooking> {
        const id = randomUUID();
        const query = `
            INSERT INTO bookings (
                id,
                restaurant_id,
                guest_count,
                reservation_date,
                reservation_time,
                status
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;

        const values = [
            id,
            bookingData.restaurantId,
            bookingData.guestCount,
            bookingData.reservationDate,
            bookingData.reservationTime,
            'CREATED' as BookingStatus
        ];
        
        const result = await pool.query(query, values);
        const row = result.rows[0];

        return {
            id: row.id,
            restaurantId: row.restaurant_id,
            tableId: row.table_id,
            guestCount: row.guest_count,
            reservationDate: row.reservation_date,
            reservationTime: row.reservation_time,
            status: row.status,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    },

    async findById(id: string): Promise<IBooking | null> {
        const query = 'SELECT * FROM bookings WHERE id = $1';
        const result = await pool.query(query, [id]);

        return result.rows[0] || null;
    },

    async updateStatus(id: string, status: BookingStatus): Promise<void> {
        const query = `
            UPDATE bookings
            SET status = $1, updated_at = NOW()
            WHERE id = $2
        `;

        await pool.query(query, [status, id]);
    },

    async findByRestaurantAndTime(
        restaurantId: string,
        date: string,
        time: string,
    ): Promise<IBooking[]> {
        const query = `
            SELECT * FROM bookings
            WHERE restaurant_id = $1
                AND reservation_date = $2
                AND reservation_time = $3
                AND status = 'CONFIRMED'
        `;

        const result = await pool.query(query, [restaurantId, date, time]);

        return result.rows;
    },
};