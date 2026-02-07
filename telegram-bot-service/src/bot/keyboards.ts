import { InlineKeyboard, Keyboard } from 'grammy';

export const keyboards = {
    // Главное меню
    mainMenu() {
        return new Keyboard()
            .text('📋 Рестораны')
            .text('📅 Мои брони')
            .row()
            .text('🆘 Помощь')
            .resized();
    },

    // Клавиатура с ресторанами
    restaurantsKeyboard(restaurants: any[], currentPage: number, totalPages: number) {
        const keyboard = new InlineKeyboard();
        
        restaurants.forEach((restaurant, index) => {
            keyboard.text(restaurant.name, `restaurant_${restaurant.id}`);

            if (index % 2 === 1) keyboard.row();
        });

        if (totalPages > 1) {
            keyboard.row();
            
            // Кнопка "Назад" если не первая страница
            if (currentPage > 0) {
                keyboard.text('◀️ Назад', `page_${currentPage - 1}`);
            }
            
            // Номер страницы
            keyboard.text(`${currentPage + 1}/${totalPages}`, 'page_current');
            
            // Кнопка "Вперёд" если не последняя страница
            if (currentPage < totalPages - 1) {
                keyboard.text('Вперёд ▶️', `page_${currentPage + 1}`);
            }
        }

        return keyboard;
    },

    // Количество гостей
    guestsKeyboard() {
        return new InlineKeyboard()
            .text('1', 'guests_1').text('2', 'guests_2').text('3', 'guests_3').row()
            .text('4', 'guests_4').text('5', 'guests_5').text('6', 'guests_6').row()
            .text('7-10', 'guests_7_10').text('10+', 'guests_10_plus');
    },

    // Время бронирования
    timeKeyboard() {
        return new InlineKeyboard()
            .text('12:00', 'time_12:00').text('13:00', 'time_13:00').text('14:00', 'time_14:00').row()
            .text('15:00', 'time_15:00').text('16:00', 'time_16:00').text('17:00', 'time_17:00').row()
            .text('18:00', 'time_18:00').text('19:00', 'time_19:00').text('20:00', 'time_20:00').row()
            .text('21:00', 'time_21:00').text('22:00', 'time_22:00').text('23:00', 'time_23:00');
    },

    // Подтверждение брони
    confirmKeyboard() {
        return new InlineKeyboard()
            .text('✅ Подтвердить', 'confirm_booking')
            .text('❌ Отменить', 'cancel_booking');
    }
};