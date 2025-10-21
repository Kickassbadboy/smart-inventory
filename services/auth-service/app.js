import express from 'express';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_TOPIC = process.env.KAFKA_TOPIC || 'user-events';

const kafka = new Kafka({ brokers: KAFKA_BROKERS });
const producer = kafka.producer();

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/auth/register', async (req, res) => {
  const { email } = req.body;
  // stub: create user in DB here
  const user = { id: String(Date.now()), email };
  try {
    await producer.connect();
    await producer.send({ topic: KAFKA_TOPIC, messages: [{ value: JSON.stringify({ type: 'USER_CREATED', payload: user }) }] });
  } catch (e) {
    console.error('kafka send error', e);
  }
  res.status(201).json(user);
});

app.listen(PORT, () => console.log(`auth-service listening on ${PORT}`));
