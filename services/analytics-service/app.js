import express from 'express';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3008;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');

const kafka = new Kafka({ brokers: KAFKA_BROKERS });
const consumer = kafka.consumer({ groupId: 'analytics-group' });

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`analytics-service listening on ${PORT}`));
