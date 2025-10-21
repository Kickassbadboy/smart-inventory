import express from 'express';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3005;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_TOPIC = process.env.KAFKA_TOPIC || 'payment-events';

const kafka = new Kafka({ brokers: KAFKA_BROKERS });
const producer = kafka.producer();

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/payments/initiate', async (req, res) => {
  const payment = { id: String(Date.now()), amount: req.body.amount };
  try {
    await producer.connect();
    await producer.send({ topic: KAFKA_TOPIC, messages: [{ value: JSON.stringify({ type: 'PAYMENT_INITIATED', payload: payment }) }] });
  } catch (e) { console.error(e); }
  res.status(201).json(payment);
});

app.listen(PORT, () => console.log(`payment-service listening on ${PORT}`));
