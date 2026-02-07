import { Context } from 'grammy';
import { userStateRepository } from '../../repositories/userState';
import { keyboards } from '../keyboards';

export const initMessageHandlers = (bot: any) => {
    // Обработка ввода даты
    bot.on('message:text', async (ctx: Context) => {
        const chatId = ctx.chat?.id;
        const text = ctx.message?.text;
        
        if (!chatId || !text) return;

        const state = userStateRepository.getUserState(chatId);
        
        // Если пользователь вводит дату
        if (state.step === 'ENTER_DATE') {
        // Проверяем формат даты ДД.ММ.ГГГГ
        const dateRegex = /^(\d{2})\.(\d{2})\.(\d{4})$/;
        const match = text.match(dateRegex);
        
        if (!match) {
            const replyMessage =
                '❌ Неверный формат даты.\n' +
                'Пожалуйста, введите дату в формате ДД.ММ.ГГГГ\n' +
                'Например: 25.12.2024';

            await ctx.reply(replyMessage);

            return;
        }

        // Проверяем валидность даты
        const [_, day, month, year] = match;
        const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        
        if (isNaN(date.getTime())) {
            await ctx.reply('❌ Неверная дата. Пожалуйста, проверьте и попробуйте снова.');
            return;
        }

        // Проверяем, что дата не в прошлом
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (date < today) {
            await ctx.reply('❌ Нельзя бронировать на прошедшую дату.');
            return;
        }

        // Сохраняем дату
        state.reservationDate = text;
        state.step = 'ENTER_TIME';
        userStateRepository.setUserState(chatId, state);

        await ctx.reply(
            '⏰ *Выберите время бронирования:*',
            { 
                parse_mode: 'Markdown',
                reply_markup: keyboards.timeKeyboard()
            }
        );
        }
    });
};