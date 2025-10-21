import express from 'express';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3006;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_TOPIC = process.env.KAFKA_TOPIC || 'invoice-events';

const kafka = new Kafka({ brokers: KAFKA_BROKERS });
const producer = kafka.producer();

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/invoices/generate', async (req, res) => {
  const invoice = { id: String(Date.now()), orderId: req.body.orderId };
  try {
    await producer.connect();
    await producer.send({ topic: KAFKA_TOPIC, messages: [{ value: JSON.stringify({ type: 'INVOICE_GENERATED', payload: invoice }) }] });
  } catch (e) { console.error(e); }
  res.status(201).json(invoice);
});

app.listen(PORT, () => console.log(`invoice-service listening on ${PORT}`));
