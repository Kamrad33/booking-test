import express from 'express';
import bookingRoutes from './routes/bookingRoutes';
import { disconnectKafka, getKafkaProducer } from './kafka/producer';
import { initDb } from './config/db';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/bookings', bookingRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'OK', service: 'API Service' });
});

// Graceful shutdown
const shutdown = async () => {
    console.log('Shutting down gracefully...');

    await disconnectKafka();
    process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Запуск сервера
const startServer = async () => {
    try {
        await initDb();
        await getKafkaProducer();
        
        app.listen(PORT, () => {
            console.log(`API Service running on http://localhost:${PORT}`);
            console.log(`Health check: http://localhost:${PORT}/health`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();