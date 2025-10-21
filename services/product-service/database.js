import mongoose from 'mongoose';
import dotenv from 'dotenv';

/*
 * MongoDB connection and product helper for adding product details.
 * Converted to ESM and exports named functions for use by the service.
 */

dotenv.config();

// prefer DATABASE_URL (set by docker-compose) then MONGO_URI, then fallback to localhost for local dev
function _normalizeMongoUri(raw) {
    if (!raw) return raw;
    // if credentials are present and authSource not set, Mongo official image creates root user in admin DB
    // so append authSource=admin unless already present
    try {
        const hasAuthSource = /authSource=/i.test(raw);
        const hasCredentials = /:\/\/.+:.+@/.test(raw);
        if (hasCredentials && !hasAuthSource) {
            // append with ? or & depending on existing query
            return raw.includes('?') ? `${raw}&authSource=admin` : `${raw}?authSource=admin`;
        }
    } catch (e) {
        // fall back to raw
    }
    return raw;
}

const MONGO_URI = _normalizeMongoUri(process.env.DATABASE_URL) || _normalizeMongoUri(process.env.MONGO_URI) || 'mongodb://127.0.0.1:27017/smart-inventory';
const DEFAULT_OPTIONS = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    autoIndex: true,
    serverSelectionTimeoutMS: 5000,
};

export async function connectDB(uri = MONGO_URI, options = DEFAULT_OPTIONS) {
    if (mongoose.connection.readyState === 1) return mongoose;
    try {
        await mongoose.connect(uri, options);
        mongoose.connection.on('error', (err) => {
            console.error('MongoDB connection error:', err);
        });
        mongoose.connection.on('disconnected', () => {
            console.warn('MongoDB disconnected');
        });
        console.log('Connected to MongoDB');
        return mongoose;
    } catch (err) {
        console.error('Failed to connect to MongoDB:', err);
        throw err;
    }
}

export async function disconnectDB() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}

/* Product schema */
const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        sku: { type: String, required: true, unique: true, index: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 0, default: 0 },
        description: { type: String, default: '' },
        category: { type: String, default: '' },
        metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

/* Add a product. `details` should contain at least name, sku, price, quantity. */
export async function addProduct(details) {
    await connectDB();
    try {
        const product = new Product(details);
        return await product.save();
    } catch (err) {
        throw err;
    }
}

export async function getProductById(id) {
    await connectDB();
    return Product.findById(id).lean();
}

export async function findProductBySKU(sku) {
    await connectDB();
    return Product.findOne({ sku }).lean();
}

export async function listProducts(filter = {}, options = {}) {
    await connectDB();
    const { limit = 50, skip = 0, sort = { createdAt: -1 } } = options;
    return Product.find(filter).sort(sort).skip(skip).limit(limit).lean();
}

export async function updateProduct(id, updates) {
    await connectDB();
    return Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
}

export async function deleteProduct(id) {
    await connectDB();
    return Product.findByIdAndDelete(id).lean();
}