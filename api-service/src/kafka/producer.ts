import { Kafka, Producer } from 'kafkajs';
import { KAFKA_BROKERS } from '../config/template-env-constants';
import { BookingCreatedEvent, BookingCreatedEventDTO } from '../types/events';

const kafka = new Kafka({
    clientId: 'api-service',
    brokers: [KAFKA_BROKERS],
});

let producer: Producer | null = null;

export const getKafkaProducer = async (): Promise<Producer> => {
    if (!producer) {
        producer = kafka.producer();

        await producer.connect();
    }

    return producer;
};

export const publishBookingCreated = async (event: BookingCreatedEventDTO): Promise<void> => {
    const producer = await getKafkaProducer();

    const createEvent: BookingCreatedEvent = {
        event: 'BookingCreated',
        bookingId: event.bookingId,
        restaurantId: event.restaurantId,
        guestCount: event.guestCount,
        reservationStart: event.reservationStart.toISOString(),
        reservationEnd: event.reservationEnd.toISOString(), 
        timestamp: new Date().toISOString()
    };
    
    await producer.send({
        topic: 'booking.events',
        messages: [{ value: JSON.stringify(createEvent) }]
    });

    console.log(`BookingCreated event | bookingId: ${event.bookingId}`);
};

export const disconnectKafka = async (): Promise<void> => {
    if (producer) {
        await producer.disconnect();

        producer = null;
    }
};