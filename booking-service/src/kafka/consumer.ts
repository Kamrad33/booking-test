import { Kafka, Consumer } from 'kafkajs';
import { BookingCreatedEvent } from '../types/events';
import { bookingService } from '../services/bookingService';

const kafka = new Kafka({
    clientId: 'booking-service-consumer',
    brokers: [process.env.KAFKA_BROKERS || 'localhost:29092'],
});

let consumer: Consumer | null = null;

export const startKafkaConsumer = async (): Promise<void> => {
    consumer = kafka.consumer({ 
        groupId: 'booking-processor-group',
        sessionTimeout: 30000,
        heartbeatInterval: 3000,
    });

    await consumer.connect();

    await consumer.subscribe({ 
        topic: 'booking.events', 
        fromBeginning: false // начинаем с текущих сообщений
    });

    console.log('🎧 Kafka consumer connected and subscribed');

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const messageValue = message.value?.toString();

                if (!messageValue) {
                    console.warn('Empty message received');

                    return;
                }

                const event = JSON.parse(messageValue);
                console.log(`📨 Received event: ${event.event} for booking: ${event.bookingId}`);

                // Обрабатываем только события BookingCreated
                if (event.event === 'BookingCreated') {
                    await bookingService.createBooking(event as BookingCreatedEvent);
                } else {
                    console.log(`ℹ️ Ignoring event type: ${event.event}`);
                }

            } catch (error) {
                console.error('❌ Error processing Kafka message:', error);
            }
        },
    });

    console.log('🚀 Booking service consumer is running...');
};

export const stopKafkaConsumer = async (): Promise<void> => {
    if (consumer) {
        await consumer.disconnect();

        consumer = null;

        console.log('🛑 Kafka consumer stopped');
    }
};