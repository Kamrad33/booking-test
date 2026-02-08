import { publishBookingConfirmed, publishBookingRejected } from '../kafka/producer';
import { bookingRepository } from '../repositories/bookingRepository';
import { tableRepository } from '../repositories/tableRepository';
import { BookingCreatedEvent } from '../types/events';

export const bookingService = {
    async createBooking(event: BookingCreatedEvent): Promise<void> {
        // TODO LOG
        try {
            // обновление статуса на CHECKING_AVAILABILITY
            await bookingRepository.updateStatus(event.bookingId, 'CHECKING_AVAILABILITY');
            // return
            // поиск свободных столов
            const freeTables = await tableRepository.findFreeTables(
                event.restaurantId,
                event.guestCount,
                event.reservationStart,
                event.reservationEnd
            );
            console.log(freeTables);
            
            // подтвержднеие если есть свободный отклоняем если нет
            if (freeTables.length > 0) {
                const selectedTable = freeTables[0];
                
                const isAssigned = await bookingRepository.assignTable(event.bookingId, selectedTable.id);

                if (isAssigned) {
                    await publishBookingConfirmed({
                        bookingId: event.bookingId,
                        tableId: selectedTable.id,
                        tableNumber: selectedTable.tableNumber,
                        seatCount: selectedTable.seatCount
                    });
                } else {
                    // Стол уже был занят другим бронированием
                    await bookingRepository.updateStatus(event.bookingId, 'REJECTED');

                    await publishBookingRejected({
                        bookingId: event.bookingId,
                        reason: 'Стол уже занят другим бронированием'
                    });
                }
            } else {
                await bookingRepository.updateStatus(event.bookingId, 'REJECTED');

                await publishBookingRejected({
                    bookingId: event.bookingId,
                    reason: 'Нет свободных столов на это время'
                });
            }
        } catch (error) {
            console.error(`Error processing booking ${event.bookingId}:`, error);
      
            // В случае ошибки отклоняем бронь
            try {
                await bookingRepository.updateStatus(event.bookingId, 'REJECTED');

                await publishBookingRejected({
                    bookingId: event.bookingId,
                    reason: 'Серверная ошибка во время обновления'
                });
            } catch (fallbackError) {
                console.error('Fallback error:', fallbackError);
            }
        }
    }
};