import { Kafka, Consumer } from 'kafkajs';
import { userStateRepository } from '../repositories/userState';
import { bot } from '../bot/bot';
import { KAFKA_BROKERS } from '../config/template-env-constants';

const kafka = new Kafka({
    clientId: 'telegram-bot',
    brokers: [KAFKA_BROKERS],
});

let consumer: Consumer | null = null;

export const startKafkaConsumer = async (): Promise<void> => {
    
    consumer = kafka.consumer({ 
        groupId: 'telegram-bot-group',
        sessionTimeout: 30000,
        heartbeatInterval: 3000,
    });

    await consumer.connect();

    await consumer.subscribe({ 
        topic: 'booking.events', 
        fromBeginning: false
    });

    console.log('🎧 Telegram Bot Kafka consumer connected');

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const messageValue = message.value?.toString();

                if (!messageValue) return;

                const event = JSON.parse(messageValue);
                console.log('event', event);
                
                // Ищем chatId по bookingId
                const chatId = userStateRepository.getChatByBooking(event.bookingId);
                
                if (!chatId) {
                    console.log(`Chat not found for booking ${event.bookingId}`);

                    return;
                }

                // Отправляем уведомление пользователю
                if (event.event === 'BookingConfirmed') {
                    await bot.api.sendMessage(
                        chatId,
                        `✅ *Ваше бронирование подтверждено!*\n\n` +
                        `Номер брони: \`${event.bookingId}\`\n` +
                        `Столик №: ${event.tableNumber}\n` +
                        `Кол-во мест: ${event.seatCount}\n\n` +
                        `Ждем вас в указанное время!`,
                        { parse_mode: 'Markdown' }
                    );
                
                    // Удаляем из хранилища после уведомления
                    userStateRepository.removeBooking(event.bookingId);
                
                } else if (event.event === 'BookingRejected') {
                    await bot.api.sendMessage(
                        chatId,
                        `❌ *Ваше бронирование отклонено*\n\n` +
                        `Номер брони: \`${event.bookingId}\`\n` +
                        `Причина: ${event.reason || 'Неизвестно'}\n\n` +
                        `Пожалуйста, попробуйте другое время или ресторан.`,
                        { parse_mode: 'Markdown' }
                    );
                
                    userStateRepository.removeBooking(event.bookingId);
                }
                
            } catch (error) {
                console.error('❌ Error processing Kafka message in Telegram Bot:', error);
            }
        },
    });
};

export const stopKafkaConsumer = async (): Promise<void> => {
    if (consumer) {
        await consumer.disconnect();
        consumer = null;
    }
};