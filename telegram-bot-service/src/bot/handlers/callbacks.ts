import { Context } from 'grammy';
import { apiClient } from '../../services/apiClient';
import { keyboards } from '../keyboards';
import { userStateRepository } from '../../repositories/userState';

export const initCallbackHandlers = (bot: any) => {
  // Выбор ресторана
    bot.callbackQuery(/^restaurant_(.+)$/, async (ctx: Context) => {
        const restaurantId = ctx.match![1];
        const chatId = ctx.chat?.id;
        
        if (!chatId) return;

        // Сохраняем выбор ресторана
        userStateRepository.setUserState(chatId, {
            step: 'ENTER_GUESTS',
            selectedRestaurantId: restaurantId
        });

        await ctx.editMessageText(
            '👥 *Выберите количество гостей:*',
            { 
                parse_mode: 'Markdown',
                reply_markup: keyboards.guestsKeyboard()
            }
        );
    });

    // Выбор количества гостей
    bot.callbackQuery(/^guests_(\d+)$/, async (ctx: Context) => {
        const guestCount = parseInt(ctx.match![1]);
        const chatId = ctx.chat?.id;
        
        if (!chatId) return;

        const state = userStateRepository.getUserState(chatId);

        state.guestCount = guestCount;
        state.step = 'ENTER_DATE';
        userStateRepository.setUserState(chatId, state);

        const replyMessage =
            '📅 *Введите дату бронирования в формате ДД.ММ.ГГГГ:*\n\n' +
            'Например: 23.02.2026';

        await ctx.editMessageText(
            replyMessage,
            { parse_mode: 'Markdown' }
        );
    });

    // Диапазон гостей
    bot.callbackQuery('guests_7_10', async (ctx: Context) => {
        const chatId = ctx.chat?.id;

        if (!chatId) return;

        const state = userStateRepository.getUserState(chatId);

        state.guestCount = 8; // среднее значение
        state.step = 'ENTER_DATE';
        userStateRepository.setUserState(chatId, state);

        const replyMessage =
            '📅 *Введите дату бронирования в формате ДД.ММ.ГГГГ:*\n\n' +
            'Например: 23.02.2026';

        await ctx.editMessageText(
            replyMessage,
            { parse_mode: 'Markdown' }
        );
    });

    // Выбор времени
    bot.callbackQuery(/^time_(.+)$/, async (ctx: Context) => {
        const time = ctx.match![1];
        const chatId = ctx.chat?.id;
        
        if (!chatId) return;

        const state = userStateRepository.getUserState(chatId);

        state.reservationTime = time;
        state.step = 'START';
        
        // Формируем финальное сообщение
        const restaurantId = state.selectedRestaurantId;
        const guestCount = state.guestCount;
        const date = state.reservationDate;
        
        if (!restaurantId || !guestCount || !date || !time) {
            await ctx.reply('❌ Ошибка: недостаточно данных');

            return;
        }

        const restaurantList = await apiClient.getRestaurants();
        const restaurant = restaurantList.restaurants.find((r: any) => r.id === restaurantId);
        const replyMessage = 
            `📋 *Детали бронирования:*\n\n` +
            `🏨 Ресторан: ${restaurant?.name || 'Неизвестно'}\n` +
            `👥 Гостей: ${guestCount}\n` +
            `📅 Дата: ${date}\n` +
            `⏰ Время: ${time}\n\n` +
            `Подтвердить бронирование?`;
        
        await ctx.editMessageText(
            replyMessage,
            { 
                parse_mode: 'Markdown',
                reply_markup: keyboards.confirmKeyboard()
            }
        );
    });

  // Подтверждение брони
  bot.callbackQuery('confirm_booking', async (ctx: Context) => {
    const chatId = ctx.chat?.id;

    if (!chatId) return;

    const state = userStateRepository.getUserState(chatId);
    
    // Форматируем дату в ISO формат для API
    const [day, month, year] = state.reservationDate!.split('.');
    const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    
    const bookingData: any = {
        restaurantId: state.selectedRestaurantId,
        guestCount: state.guestCount,
        reservationStart: `${isoDate}T${state.reservationTime}`,
    };

    console.log('bookingData', bookingData);
    
    await ctx.editMessageText('⏳ Идет бронирование...');

    try {
        const result = await apiClient.createBooking(bookingData);
        // TODO обработка ошибок

        const { booking } = result.body;

        if (booking && booking.bookingId) {
            // Сохраняем связь bookingId -> chatId для уведомлений
            userStateRepository.saveBookingChat(booking.bookingId, chatId);

            const replyMessage = 
                `✅ *Бронирование создано!*\n\n` +
                `Номер брони: \`${booking.bookingId}\`\n` +
                `Статус: ${booking.status}\n\n` +
                `Мы уведомим вас, когда статус изменится.`;
            
            await ctx.editMessageText(
                replyMessage,
                { parse_mode: 'Markdown' }
            );
        } else {
            throw new Error('Не удалось создать бронирование');
        }
    } catch (error) {
        console.error('Booking error:', error);

        await ctx.editMessageText('❌ Не удалось создать бронирование. Пожалуйста, попробуйте позже.');
    }
  });

    // Отмена брони
    bot.callbackQuery('cancel_booking', async (ctx: Context) => {
        userStateRepository.clearUserState(ctx.chat?.id!);

        const replyMessage =
            '❌ Бронирование отменено.\n\n' +
            'Выберите "📋 Рестораны" чтобы начать заново.'

        await ctx.editMessageText(replyMessage);
    });
};