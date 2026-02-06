import z from 'zod';

export type BookingStatus = 'CREATED' | 'CHECKING_AVAILABILITY' | 'CONFIRMED' | 'REJECTED';

export interface IBooking {
    id: string;
    restaurantId: string;
    tableId: string | null;
    guestCount: number;
    reservationDate: string;
    reservationTime: string;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
}

export const CreateBookingSchema = z.object({
    restaurantId: z.uuid(),
    guestCount: z.number().int().positive(),
    reservationDate: z.iso.date(),
    reservationTime: z.iso.time(),
});

export type CreateBookingRequest = z.infer<typeof CreateBookingSchema>;

export interface CreateBookingResponse {
    bookingId: string;
    status: BookingStatus;
}