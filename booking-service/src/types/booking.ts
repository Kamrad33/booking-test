export type BookingStatus = 'CREATED' | 'CHECKING_AVAILABILITY' | 'CONFIRMED' | 'REJECTED';

export interface IBooking {
    id: string;
    restaurantId: string;
    tableId?: string;
    guestCount: number;
    reservationDate: string;
    reservationTime: string;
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
    createdAt: Date;
}