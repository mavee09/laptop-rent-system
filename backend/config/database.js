import mysql from 'mysql2/promise';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const connectionOptions = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 5000),
};
const databaseName = process.env.DB_NAME || 'laptop_rental';

// The database is created before this pool is used, so a fresh checkout can start
// without requiring a manual schema import.
export const pool = mysql.createPool({
  ...connectionOptions,
  database: databaseName,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  multipleStatements: true,
});

export async function initializeDatabase() {
  const adminConnection = await mysql.createConnection(connectionOptions);
  try {
    await adminConnection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName.replaceAll('`', '``')}\``);
  } finally {
    await adminConnection.end();
  }

  const schemaPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../database/schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schema.replace(/^CREATE DATABASE IF NOT EXISTS [^;]+;\s*USE [^;]+;\s*/i, ''));

  const columnsToAdd = [
    ['laptop', 'monthly_cap', 'DECIMAL(10, 2) NOT NULL DEFAULT 2500.00'],
    ['rental', 'rental_start_at', 'DATETIME NULL'],
    ['rental', 'expected_return_at', 'DATETIME NULL'],
    ['rental', 'actual_return_at', 'DATETIME NULL'],
    ['rental_detail', 'duration_hours', 'SMALLINT UNSIGNED NOT NULL DEFAULT 24'],
    ['rental_detail', 'monthly_cap', 'DECIMAL(10, 2) NOT NULL DEFAULT 2500.00'],
  ];
  for (const [tableName, columnName, definition] of columnsToAdd) {
    const [columns] = await pool.execute(
      'SELECT column_name FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?',
      [tableName, columnName],
    );
    if (!columns.length) await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}
