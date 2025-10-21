import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Use DATABASE_URL if provided (docker-compose sets this to mysql://user:pass@host:3306/db)
const databaseUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;

let sequelize;
if (databaseUrl) {
  sequelize = new Sequelize(databaseUrl, {
    logging: false,
  });
} else {
  // fallback to individual env vars
  sequelize = new Sequelize(process.env.MYSQL_DATABASE || 'auth_db', process.env.MYSQL_USER || 'root', process.env.MYSQL_PASSWORD || '', {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    dialect: 'mysql',
    logging: false,
  });
}

export default sequelize;
