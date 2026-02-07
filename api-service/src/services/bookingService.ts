import { publishBookingCreated } from '../kafka/producer';
import { bookingRepository } from '../repositories/bookingRepository';
import { CreateBookingRequest, CreateBookingResponse } from '../types/booking';

export const bookingService = {
    async createBooking(request: CreateBookingRequest): Promise<CreateBookingResponse> {
        const {
            restaurantId,
            guestCount,
            reservationDate,
            reservationTime,
        } = request;
        
        const booking = await bookingRepository.create({
            restaurantId,
            guestCount,
            reservationDate,
            reservationTime,
        });

        await publishBookingCreated({
            id: booking.id,
            restaurantId: booking.restaurantId,
            guestCount: booking.guestCount,
            reservationDate,
            reservationTime,
        });

        return {
            bookingId: booking.id,
            status: booking.status,
        };
    },

    async getBookingById(id: string) {
        return bookingRepository.findById(id);
    },
};