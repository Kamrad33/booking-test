export type BookingEventType = 'BookingCreated' | 'BookingConfirmed' | 'BookingRejected';

export interface BookingEvent {
    event: BookingEventType;
    bookingId: string;
    timestamp: string;
}

export interface BookingCreatedEventDTO {
    bookingId: string;
    restaurantId: string;
    guestCount: number;
    reservationStart: Date;
    reservationEnd: Date;
}

export interface BookingCreatedEvent extends BookingEvent {
    event: 'BookingCreated';
    restaurantId: string;
    guestCount: number;
    reservationStart: string;
    reservationEnd: string;
}