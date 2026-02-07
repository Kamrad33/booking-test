import { Bot, session, type Context, type SessionFlavor } from 'grammy';
import { initCommandHandlers } from './handlers/commands';
import { initCallbackHandlers } from './handlers/callbacks';
import { initMessageHandlers } from './handlers/messages';
import { BOT_TOKEN } from '../config/template-env-constants';
import { UserState } from '../types/booking';
import { initPaginationHandlers } from './handlers/pagination';

export const bot = new Bot<Context & SessionFlavor<UserState>>(BOT_TOKEN);

bot.use(session({
    initial: (): UserState => ({ step: 'START' })
}));

// Настраиваем обработчики
initCommandHandlers(bot);
initCallbackHandlers(bot);
initMessageHandlers(bot);
initPaginationHandlers(bot)

// Обработка ошибок
bot.catch((err) => {
    console.error('Bot error:', err);
});

export const startBot = async (): Promise<void> => {
    try {
        bot.start({
            drop_pending_updates: true,
            allowed_updates: ['message', 'callback_query'],
            onStart: (info) => {
                console.log(`🤖 Bot @${info.username} started successfully`);
            }
        });

        return Promise.resolve();
    } catch (error) {
        console.error('ERROR | startBot | ', error);

        throw error;
    }
};

export const stopBot = async (): Promise<void> => {
    await bot.stop();

    console.log('🤖 Telegram Bot stopped');
};