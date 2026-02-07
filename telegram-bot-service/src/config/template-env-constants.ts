import 'dotenv/config';

export const BOT_TOKEN = process.env.BOT_TOKEN || '';
export const KAFKA_BROKERS = process.env.KAFKA_BROKERS || 'localhost:29092';
export const API_URL = process.env.API_URL || 'http://localhost:3000';