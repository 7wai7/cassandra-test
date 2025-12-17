import cassandra from 'cassandra-driver';
import { env } from './config/index.js';

const contactPoints = [env.CASSANDRA_CONTACT_POINT || '127.0.0.1'];
const localDataCenter = env.CASSANDRA_LOCAL_DC || 'datacenter1';

export const client = new cassandra.Client({
  contactPoints,
  localDataCenter,
  // note: не вказуємо keyspace тут, щоб спочатку створити keyspace при необхідності
});

export async function ensureSchema() {
  // створюємо keyspace і таблицю якщо потрібно
  const createKs = `
    CREATE KEYSPACE IF NOT EXISTS ${env.CASSANDRA_KEYSPACE}
    WITH replication = {'class': 'SimpleStrategy', 'replication_factor': '1'}
  `;
  const createTable = `
    CREATE TABLE IF NOT EXISTS ${env.CASSANDRA_KEYSPACE}.messages (
      id uuid PRIMARY KEY,
      username text,
      content text,
      created_at timestamp
    )
  `;
  await client.connect();
  await client.execute(createKs);
  await client.execute(createTable);
  // тепер можна або 1) виконувати запити з повною назвою keyspace.table або
  // 2) створити новий клієнт з keyspace — але для простоти використовуються повні імена.
}
