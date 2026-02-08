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

export interface ITable {
    id: string;
    restaurantId: string;
    tableNumber: string;
    seatCount: number;
    createdAt: Date;
}

export interface IRestaurant {
    id: string;
    name: string;
    description?: string;
    openTime: string;
    closeTime: string;
    createdAt: Date;
}