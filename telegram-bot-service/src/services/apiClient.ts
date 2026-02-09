import axios from 'axios';
import { API_URL } from '../config/template-env-constants';
import { CreateBookingRequest } from '../types/booking';

// Заглушки ресторанов для тестов
const ALL_RESTAURANTS = [
    { id: '941f0826-bc56-49f3-af01-8635c042efe2', name: '🍝 Итальянский ресторан', description: 'Паста, пицца и вино' },
    { id: '2', name: '🍣 Суши-бар', description: 'Свежие суши и роллы' },
    { id: '3', name: '🥩 Стейк-хаус', description: 'Мясо и гриль' },
    { id: '4', name: '🌯 Кальянная', description: 'Кальяны и восточная кухня' },
    { id: '5', name: '🍔 Бургерная', description: 'Лучшие бургеры в городе' },
    { id: '6', name: '🥗 Веган-кафе', description: 'Здоровая еда' },
    { id: '7', name: '🍕 Пиццерия', description: 'Дровяная печь, тонкое тесто' },
    { id: '8', name: '☕ Кофейня', description: 'Свежая обжарка, авторский кофе' },
    { id: '9', name: '🍺 Паб', description: 'Крафтовое пиво и закуски' },
    { id: '10', name: '🍰 Кондитерская', description: 'Домашние десерты' },
    { id: '11', name: '🌮 Мексиканский ресторан', description: 'Тако, буррито, кесадильи' },
    { id: '12', name: '🥘 Грузинский ресторан', description: 'Хачапури, хинкали' },
    { id: '13', name: '🍤 Рыбный ресторан', description: 'Свежие морепродукты' },
    { id: '14', name: '🥪 Сэндвич-бар', description: 'Сэндвичи на любой вкус' },
    { id: '15', name: '🍖 Бразильский стейк-хаус', description: 'Шашлыки на шпажках' }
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