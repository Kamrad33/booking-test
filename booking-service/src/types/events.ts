export type BookingEventType = 'BookingCreated' | 'BookingConfirmed' | 'BookingRejected';

export interface BookingEvent {
    event: BookingEventType;
    bookingId: string;
    timestamp: string;
}

export interface BookingCreatedEvent extends BookingEvent {
    event: 'BookingCreated',
    restaurantId: string;
    guestCount: number;
    reservationStart: string;
    reservationEnd: string;
}

export interface BookingConfirmedEvent extends BookingEvent {
    event: 'BookingConfirmed',
    tableId: string;
}

export interface BookingRejectedEvent extends BookingEvent {
    event: 'BookingRejected',
    reason?: string;
}