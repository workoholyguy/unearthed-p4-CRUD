import './dotenv.js';
import { pool } from './database.js';
import giftData from '../data/gifts.js';

const createGiftsTable = async () => {
  const createTableQuery = `
    DROP TABLE IF EXISTS gifts;

    CREATE TABLE IF NOT EXISTS gifts (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      pricePoint VARCHAR(10) NOT NULL,
      audience VARCHAR(255) NOT NULL,
      image VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      submittedBy VARCHAR(255) NOT NULL,
      submittedOn TIMESTAMP NOT NULL
    );
  `;

  await pool.query(createTableQuery);
  console.log('🎉 gifts table created successfully');
};

const seedGiftsTable = async () => {
  await createGiftsTable();

  const insertQuery = `
    INSERT INTO gifts (
      name,
      pricePoint,
      audience,
      image,
      description,
      submittedBy,
      submittedOn
    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
  `;

  for (const gift of giftData) {
    const values = [
      gift.name,
      gift.pricePoint,
      gift.audience,
      gift.image,
      gift.description,
      gift.submittedBy,
      new Date(gift.submittedOn),
    ];

    await pool.query(insertQuery, values);
    console.log(`✅ ${gift.name} added successfully`);
  }
};

const reset = async () => {
  try {
    await seedGiftsTable();
    console.log('🌱 gifts table seeded successfully');
  } catch (err) {
    console.error('⚠️ error seeding gifts table', err);
    throw err;
  } finally {
    await pool.end();
  }
};

reset()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
