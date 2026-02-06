import { publishBookingCreated } from '../kafka/producer';
import { bookingRepository } from '../repositories/bookingRepository';
import { CreateBookingRequest, CreateBookingResponse } from '../types/booking';

export const bookingService = {
    async createBooking(requset: CreateBookingRequest): Promise<CreateBookingResponse> {
        const {
            restaurantId,
            guestCount,
            reservationDate,
        } = requset;

        const dateTime = new Date(reservationDate);
        const date = dateTime.toISOString().split('T')[0];
        const time = dateTime.toTimeString().split(' ')[0];
        console.log(date, time);
        
        const booking = await bookingRepository.create({
            restaurantId,
            guestCount,
            reservationDate: date,
            reservationTime: time,
        });

        await publishBookingCreated({
            id: booking.id,
            restaurantId: booking.restaurantId,
            guestCount: booking.guestCount,
            reservationDate: date,
            reservationTime: time,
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