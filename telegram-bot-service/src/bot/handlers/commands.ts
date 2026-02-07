import { Context } from 'grammy';
import { apiClient } from '../../services/apiClient';
import { keyboards } from '../keyboards';
import { userStateRepository } from '../../repositories/userState';

export const initCommandHandlers = (bot: any) => {
    bot.command('start', async (ctx: Context) => {
        const replyMessage = 
            '👋 Добро пожаловать в приложение бронирования столиков!\n\n' +
            'Выберите действие:';

        await ctx.reply(
            replyMessage,
            { reply_markup: keyboards.mainMenu() }
        );
    });

    bot.command('faq', async (ctx: Context) => {
        const replyMessage = 
            '📖 *FAQ:*\n\n' +
            '1. Нажмите "📋 Рестораны" чтобы выбрать ресторан\n' +
            '2. Выберите/напишите количество гостей\n' +
            '3. Выберите/напишите дату и время\n' +
            '4. Подтвердите бронирование\n\n' +
            'Вам придёт уведомление о статусе брони.\n';

        await ctx.reply(
            replyMessage,
            { parse_mode: 'Markdown' }
        );
    });

    bot.hears('📋 Рестораны', async (ctx: Context) => {
        const result = await apiClient.getRestaurants(0, 6);

        const replyMessage =
            `*Выберите ресторан (страница ${result.page + 1}/${result.totalPages}):*\n\n` +
            result.restaurants
                .map((r, index) => `${result.page + index + 1}. *${r.name}*\n${r.description || ''}`)
                .join('\n\n');
        
        if (result.restaurants.length === 0) {
            await ctx.reply('Рестораны временно недоступны. Попробуйте позже!');

            return;
        }

        // Сохраняем пагинацию в состоянии пользователя
        userStateRepository.updatePagination(
            ctx.chat?.id!,
            result.page,
            result.total,
            result.pageSize
        );

        await ctx.reply(
            replyMessage,
            { 
                parse_mode: 'Markdown',
                reply_markup: keyboards.restaurantsKeyboard(
                    result.restaurants,
                    result.page,
                    result.totalPages
                )
            }
        );
    });

    bot.hears('📅 Мои брони', async (ctx: Context) => {
        await ctx.reply('📋 Пока недоступно');
    });

    bot.hears('🆘 Помощь', async (ctx: Context) => {
        const replyMessage = 
            'Используйте команду /faq\n\n' +
            'Либо для помощи обратитесь:\n' +
            '• Телефон: +7 (999) 123-45-67\n' +
            '• Email: support@test.test\n\n';

        await ctx.reply(replyMessage);
    });
};