import z from 'zod';

export type BookingStatus = 'CREATED' | 'CHECKING_AVAILABILITY' | 'CONFIRMED' | 'REJECTED';

export interface IBooking {
    id: string;
    restaurantId: string;
    tableId?: string | null;
    guestCount: number;
    reservationStart: Date;
    reservationEnd: Date;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateBookingDTO {
    restaurantId: string;
    guestCount: number;
    reservationStart: Date;
    reservationEnd: Date;
}

export const CreateBookingSchema = z.object({
    restaurantId: z.uuid(),
    guestCount: z.number().int().positive(),
    reservationStart: z.iso.datetime({ local: true }),
    reservationEnd: z.iso.datetime({ local: true }).optional(),
});

export type CreateBookingRequest = z.infer<typeof CreateBookingSchema>;

export interface CreateBookingResponse {
    bookingId: string;
    status: BookingStatus;
}