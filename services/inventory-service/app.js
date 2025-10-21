import express from 'express';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3003;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_TOPIC = process.env.KAFKA_TOPIC || 'inventory-events';

const kafka = new Kafka({ brokers: KAFKA_BROKERS });
const consumer = kafka.consumer({ groupId: 'inventory-group' });

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/inventory/move', (req, res) => {
  // stub: handle stock move
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`inventory-service listening on ${PORT}`));
