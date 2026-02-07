import { Kafka, Producer } from 'kafkajs';
import { KAFKA_BROKERS } from '../config/template-env-constants';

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

export const publishBookingCreated = async (booking: {
    id: string;
    restaurantId: string;
    guestCount: number;
    reservationDate: string;
    reservationTime: string;
}): Promise<void> => {
    const producer = await getKafkaProducer();
    
    await producer.send({
        topic: 'booking.events',
        messages: [
            {
                key: booking.id,
                value: JSON.stringify({
                    event: 'BookingCreated',
                    bookingId: booking.id,
                    restaurantId: booking.restaurantId,
                    guestCount: booking.guestCount,
                    reservationDate: booking.reservationDate,
                    reservationTime: booking.reservationTime,
                    timestamp: new Date().toISOString()
                }),
            },
        ],
    });

    console.log(`BookingCreated event | bookingId: ${booking.id}`);
};

export const disconnectKafka = async (): Promise<void> => {
    if (producer) {
        await producer.disconnect();

        producer = null;
    }
};