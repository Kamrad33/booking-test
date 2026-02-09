import axios from 'axios';
import { API_URL } from '../config/template-env-constants';
import { CreateBookingRequest } from '../types/booking';

// Заглушки ресторанов для тестов
const ALL_RESTAURANTS = [
    { id: '941f0826-bc56-49f3-af01-8635c042efe2', name: 'Макдак', description: 'Вкусно и точка' },
    { id: '74f888ee-77d9-4e23-ad2c-3960d4d2be91', name: 'Бургер кинг', description: 'Невкусно и запятая' },
    { id: '17c30a23-a8d7-49ed-abcd-3364f7971fe0', name: 'КФС', description: 'Нормально' },
];

export const apiClient = {
    async getRestaurants(page: number = 0, pageSize: number = 6): Promise<{
        restaurants: any[];
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
    }> {
        const start = page * pageSize;
        const end = start + pageSize;
        const paginatedRestaurants = ALL_RESTAURANTS.slice(start, end);

        try {
            return {
                restaurants: paginatedRestaurants,
                total: ALL_RESTAURANTS.length,
                page,
                pageSize,
                totalPages: Math.ceil(ALL_RESTAURANTS.length / pageSize)
            };
        } catch (error) {
            console.error('Error fetching restaurants:', error);

            return {
                restaurants: [],
                total: 0,
                page,
                pageSize,
                totalPages: 0
            };
        }
    },

    async getRestaurantById(id: string): Promise<any> {
        return ALL_RESTAURANTS.find(r => r.id === id) || null;
    },

    async createBooking(bookingData: CreateBookingRequest) {
        try {
            const response = await axios.post(`${API_URL}/bookings`, {
                ...bookingData
            })

            return response.data;
        } catch (error) {
            console.error('Error creating booking:', error);

            return null;
        }
    },

    async getBooking(bookingId: string) {
        try {
            const response = await axios.get(`${API_URL}/bookings/${bookingId}`);

            if (response.status !== 200) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return response.data;
        } catch (error) {
            console.error('Error fetching booking:', error);

            return null;
        }
    }
};