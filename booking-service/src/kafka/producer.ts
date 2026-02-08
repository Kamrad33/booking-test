import { Kafka, Producer } from 'kafkajs';

const kafka = new Kafka({
    clientId: 'booking-service',
    brokers: [process.env.KAFKA_BROKERS || 'localhost:29092'],
});

let producer: Producer | null;

export const getKafkaProducer = async (): Promise<Producer> => {
    if (!producer) {
        producer = kafka.producer();
        await producer.connect();
    }

    return producer;
};

export const publishBookingConfirmed = async (data: {
    bookingId: string;
    tableId: string;
    tableNumber: string;
    seatCount: number;
}): Promise<void> => {
    const producer = await getKafkaProducer();
    
    await producer.send({
        topic: 'booking.events',
        messages: [
            {
                key: data.bookingId,
                value: JSON.stringify({
                    event: 'BookingConfirmed',
                    bookingId: data.bookingId,
                    tableId: data.tableId,
                    tableNumber: data.tableNumber,
                    seatCount: data.seatCount,
                    timestamp: new Date().toISOString()
                }),
            },
        ],
    });
};

export const publishBookingRejected = async (data: {
  bookingId: string;
  reason?: string;
}): Promise<void> => {
    const producer = await getKafkaProducer();
    
    await producer.send({
        topic: 'booking.events',
        messages: [
            {
                key: data.bookingId,
                value: JSON.stringify({
                    event: 'BookingRejected',
                    bookingId: data.bookingId,
                    reason: data.reason,
                    timestamp: new Date().toISOString()
                }),
            },
        ],
    });
};

export const disconnectKafka = async (): Promise<void> => {
    if (producer) {
        await producer.disconnect();
        producer = null;
    }
};