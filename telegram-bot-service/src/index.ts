import { startBot, stopBot } from './bot/bot';
import { BOT_TOKEN } from './config/template-env-constants';
import { startKafkaConsumer, stopKafkaConsumer } from './kafka/consumer';

// Проверяем обязательные переменные окружения
if (!BOT_TOKEN) {
    console.error('❌ BOT_TOKEN is required in .env file');
    process.exit(1);
}

// Graceful shutdown
const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    
    try {
        await stopKafkaConsumer();
        await stopBot();

        console.log('✅ Telegram Bot stopped');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
};

// Обработка сигналов
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Обработка необработанных ошибок
process.on('uncaughtException', (error) => {
    console.error('💥 Uncaught Exception:', error);
    shutdown('UNCAUGHT_EXCEPTION');
});

// Запуск приложения
const startApp = async () => {
    try {
        console.log('🚀 Starting Telegram Bot...');
        
        // Запускаем бота
        await startBot();
        
        // Запускаем Kafka Consumer для уведомлений
        await startKafkaConsumer();
        
        console.log('✅ Telegram Bot started successfully');
        
    } catch (error) {
        console.error('❌ Failed to start Telegram Bot:', error);
        process.exit(1);
    }
};

startApp();