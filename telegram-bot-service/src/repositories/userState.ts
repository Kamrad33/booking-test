import { PaginationState, UserState } from '../types/booking';

// TODO Redis
// In-memory хранилище состояний пользователей
const userStates = new Map<number, UserState>();

// Хранилище связей bookingId -> chatId для уведомлений
const bookingToChat = new Map<string, number>();

export const userStateRepository = {
    // Состояние пользователя
    getUserState(chatId: number): UserState {
        return userStates.get(chatId) || { step: 'START' };
    },

    setUserState(chatId: number, state: UserState): void {
        userStates.set(chatId, state);
    },

    clearUserState(chatId: number): void {
        userStates.delete(chatId);
    },

    // Связь брони с чатом
    saveBookingChat(bookingId: string, chatId: number): void {
        bookingToChat.set(bookingId, chatId);
    },

    getChatByBooking(bookingId: string): number | undefined {
        return bookingToChat.get(bookingId);
    },

    removeBooking(bookingId: string): void {
        bookingToChat.delete(bookingId);
    },

      // Методы для пагинации
    getPagination(chatId: number): PaginationState {
        const state = userStates.get(chatId);
        return state?.restaurantPagination || { page: 0, total: 0, pageSize: 6 };
    },

    setPagination(chatId: number, pagination: PaginationState): void {
        const state = userStates.get(chatId) || { step: 'START' };
        state.restaurantPagination = pagination;
        userStates.set(chatId, state);
    },

    updatePagination(chatId: number, page: number, total: number, pageSize: number = 6): void {
        this.setPagination(chatId, { page, total, pageSize });
    }
};