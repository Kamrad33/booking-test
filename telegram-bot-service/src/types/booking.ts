export type BookingStatus = 'CREATED' | 'CHECKING_AVAILABILITY' | 'CONFIRMED' | 'REJECTED';

export interface IRestaurant {
    id: string;
    name: string;
    description?: string;
    openTime: string;
    closeTime: string;
    createdAt: Date;
}

export interface CreateBookingRequest {
    restaurantId: string;
    guestCount: number;
    reservationStart: string;
    reservationEnd: string;
}

export interface BookingResponse {
    bookingId: string;
    status: BookingStatus;
}

export type BookingStep = 'START' | 'SELECT_RESTAURANT' | 'ENTER_GUESTS' | 'ENTER_DATE' | 'ENTER_TIME';

export interface PaginationState {
    page: number;
    total: number;
    pageSize: number;
}

export interface UserState {
    step: BookingStep;
    selectedRestaurantId?: string;
    guestCount?: number;
    reservationDate?: string;
    reservationTime?: string;
    restaurantPagination?: PaginationState;
}