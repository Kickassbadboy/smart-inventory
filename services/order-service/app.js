import express from 'express';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3004;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_TOPIC = process.env.KAFKA_TOPIC || 'order-events';

const kafka = new Kafka({ brokers: KAFKA_BROKERS });
const producer = kafka.producer();

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/orders', async (req, res) => {
  const order = { id: String(Date.now()), items: req.body.items || [] };
  try {
    await producer.connect();
    await producer.send({ topic: KAFKA_TOPIC, messages: [{ value: JSON.stringify({ type: 'ORDER_PLACED', payload: order }) }] });
  } catch (e) { console.error(e); }
  res.status(201).json(order);
});

app.listen(PORT, () => console.log(`order-service listening on ${PORT}`));
