import { startKafkaConsumer, stopKafkaConsumer } from './kafka/consumer';
import { checkDatabaseConnection } from './config/db';
import { disconnectKafka } from './kafka/producer';

// Graceful shutdown
const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    
    try {
        await stopKafkaConsumer();
        await disconnectKafka();

        console.log('✅ All connections closed');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
};

// Обработка сигналов завершения
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Обработка необработанных ошибок
process.on('uncaughtException', (error) => {
    console.error('💥 Uncaught Exception:', error);
    shutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    shutdown('UNHANDLED_REJECTION');
});

const startServer = async () => {
  try {
    console.log('🚀 Starting Booking Service...');
    
    const dbConnected = await checkDatabaseConnection();

    if (!dbConnected) {
        throw new Error('Failed to connect to database');
    }
    
    // Запускаем Kafka Consumer
    await startKafkaConsumer();
    
    console.log('✅ Booking Service started successfully');
    
  } catch (error) {
    console.error('❌ Failed to start Booking Service:', error);
    process.exit(1);
  }
};

startServer();