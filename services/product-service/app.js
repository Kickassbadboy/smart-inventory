import express from 'express';
import dotenv from 'dotenv';
import { Kafka } from 'kafkajs';
import {
  connectDB,
  addProduct,
  getProductById,
  listProducts,
  updateProduct,
  deleteProduct,
} from './database.js';

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3002;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_TOPIC = process.env.KAFKA_TOPIC || 'product-events';

const kafka = new Kafka({ brokers: KAFKA_BROKERS });
const producer = kafka.producer();

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/products', async (req, res) => {
  const { name } = req.body;
  const details = req.body;
  try {
    const product = await addProduct(details);
    // produce event
    await producer.connect();
    await producer.send({ topic: KAFKA_TOPIC, messages: [{ value: JSON.stringify({ type: 'PRODUCT_CREATED', payload: product }) }] });
    return res.status(201).json(product);
  } catch (e) {
    console.error('Error creating product:', e);
    return res.status(500).json({ error: e.message || 'failed to create' });
  }
});
// List products
app.get('/products', async (req, res) => {
  try {
    const items = await listProducts({}, { limit: 100 });
    return res.json(items);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || 'failed to list' });
  }
});

// Get product by id
app.get('/products/:id', async (req, res) => {
  try {
    const p = await getProductById(req.params.id);
    if (!p) return res.status(404).json({ error: 'not found' });
    return res.json(p);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || 'failed to get' });
  }
});

// Update product
app.put('/products/:id', async (req, res) => {
  try {
    const updated = await updateProduct(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'not found' });
    await producer.connect();
    await producer.send({ topic: KAFKA_TOPIC, messages: [{ value: JSON.stringify({ type: 'PRODUCT_UPDATED', payload: updated }) }] });
    return res.json(updated);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || 'failed to update' });
  }
});

// Delete product
app.delete('/products/:id', async (req, res) => {
  try {
    const deleted = await deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'not found' });
    await producer.connect();
    await producer.send({ topic: KAFKA_TOPIC, messages: [{ value: JSON.stringify({ type: 'PRODUCT_DELETED', payload: deleted }) }] });
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || 'failed to delete' });
  }
});


async function start() {
  try {
    await connectDB();
    await producer.connect();
    app.listen(PORT, '0.0.0.0', () => console.log(`product-service listening on ${PORT}`));
  } catch (e) {
    console.error('Failed to start service', e);
    process.exit(1);
  }
}

start();
