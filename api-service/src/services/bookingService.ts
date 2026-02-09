import { publishBookingCreated } from '../kafka/producer';
import { bookingRepository } from '../repositories/bookingRepository';
import { CreateBookingRequest, CreateBookingResponse } from '../types/booking';
import { transformToLocalTime } from '../utils/helpers';

export const bookingService = {
    async createBooking(request: CreateBookingRequest): Promise<CreateBookingResponse> {
        const {
            restaurantId,
            guestCount,
            reservationStart,
            reservationEnd,
        } = request;

        console.log(request);
        
        
        // TODO заглушка, по умолчанию + 2 часа от старта
        // POSTGRESS всё равно отправит как UTC +3
        const startDate = new Date(reservationStart);
        const defaultEndDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
        const endDate = reservationEnd ? new Date(reservationEnd) : defaultEndDate;

        // TODO атомарность через транзакции
        const booking = await bookingRepository.create({
            restaurantId,
            guestCount,
            reservationStart: startDate,
            reservationEnd: endDate,
        });
        
        await publishBookingCreated({
            bookingId: booking.id,
            restaurantId: booking.restaurantId,
            guestCount: booking.guestCount,
            reservationStart: transformToLocalTime(booking.reservationStart),   // абсолютное время бронирования
            reservationEnd: transformToLocalTime(booking.reservationStart),     // абсолютное время бронирования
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