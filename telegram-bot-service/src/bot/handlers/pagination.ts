import { Context } from 'grammy';
import { apiClient } from '../../services/apiClient';
import { userStateRepository } from '../../repositories/userState';
import { keyboards } from '../keyboards';

export const initPaginationHandlers = (bot: any) => {
    // Обработчик переключения страниц
    bot.callbackQuery(/^page_(\d+)$/, async (ctx: Context) => {
        const page = parseInt(ctx.match![1]);
        const chatId = ctx.chat?.id;
        
        if (!chatId) return;

        // Получаем сохранённую пагинацию
        const pagination = userStateRepository.getPagination(chatId);
        
        // Получаем рестораны для запрошенной страницы
        const result = await apiClient.getRestaurants(page, pagination.pageSize);
        
        if (result.restaurants.length === 0) {
            await ctx.editMessageText('😔 На этой странице нет ресторанов.');

            return;
        }

        // Обновляем пагинацию
        userStateRepository.updatePagination(
            chatId,
            result.page,
            result.total,
            result.pageSize
        );

        const replyMessage = 
            `🏨 *Рестораны (страница ${result.page + 1}/${result.totalPages}):*\n\n` +
            result.restaurants
                .map((r, index) => `${result.page * result.pageSize + index + 1}. *${r.name}*\n${r.description || ''}`)
                .join('\n\n');

        await ctx.editMessageText(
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

    // Обработчик клика на текущую страницу (ничего не делаем)
    bot.callbackQuery('page_current', async (ctx: Context) => {
        await ctx.answerCallbackQuery(); // Просто закрываем callback
    });
};