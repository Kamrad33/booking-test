export type BookingStatus = 'CREATED' | 'CHECKING_AVAILABILITY' | 'CONFIRMED' | 'REJECTED';

export interface IBooking {
    id: string;
    restaurantId: string;
    tableId: string;
    guestCount: number;
    reservationData: Date;
    status: BookingStatus;
    createdTimestamp: number;
    updatedTimestamp: number;
};

export interface CreateBookingRequest {
    restaurantId: string;
    guestCount: number;
    reservationDate: string; // ISO string
}

export interface CreateBookingResponse {
    bookingId: string;
    status: BookingStatus;
}