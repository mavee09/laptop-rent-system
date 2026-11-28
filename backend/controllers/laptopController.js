import { pool } from '../config/database.js';

const demoLaptops = [
  ['Ultrabook', 'Apple', 'MacBook Air M2', '13-inch · 8GB RAM · 256GB SSD', 'ECO-APL-001', 24, 'available'],
  ['Creator', 'Apple', 'MacBook Pro 14', 'M3 Pro · 18GB RAM · 512GB SSD', 'ECO-APL-002', 38, 'available'],
  ['Professional', 'Dell', 'XPS 15', 'Core i7 · 16GB RAM · 512GB SSD', 'ECO-DLL-001', 30, 'available'],
  ['Business', 'Dell', 'Latitude 5440', 'Core i5 · 16GB RAM · 256GB SSD', 'ECO-DLL-002', 20, 'maintenance'],
  ['Business', 'Lenovo', 'ThinkPad X1 Carbon', 'Core i7 · 16GB RAM · 512GB SSD', 'ECO-LNV-001', 27, 'available'],
  ['Everyday', 'Lenovo', 'IdeaPad 5', 'Ryzen 5 · 8GB RAM · 512GB SSD', 'ECO-LNV-002', 18, 'rented'],
  ['Convertible', 'HP', 'Spectre x360', 'Core i7 · 16GB RAM · 1TB SSD', 'ECO-HP-001', 29, 'available'],
  ['Business', 'HP', 'EliteBook 840', 'Core i5 · 16GB RAM · 512GB SSD', 'ECO-HP-002', 22, 'available'],
  ['Gaming', 'ASUS', 'ROG Zephyrus G14', 'Ryzen 9 · 32GB RAM · 1TB SSD', 'ECO-ASU-001', 35, 'available'],
  ['Ultrabook', 'ASUS', 'ZenBook 14', 'Core i7 · 16GB RAM · 512GB SSD', 'ECO-ASU-002', 25, 'maintenance'],
  ['Everyday', 'Acer', 'Swift Go 14', 'Core Ultra 5 · 16GB RAM · 512GB SSD', 'ECO-ACR-001', 21, 'available'],
  ['Everyday', 'Acer', 'Aspire 5', 'Core i5 · 8GB RAM · 512GB SSD', 'ECO-ACR-002', 16, 'available'],
  ['Everyday', 'ASUS', 'VivoBook 15', 'Core i5 · 8GB RAM · 512GB SSD', 'ECO-VBK-001', 19, 'available'],
  ['Ultrabook', 'ASUS', 'VivoBook S 14', 'Core Ultra 7 · 16GB RAM · 1TB SSD', 'ECO-VBK-002', 25, 'available'],
  ['Creator', 'ASUS', 'VivoBook Pro 16', 'Ryzen 7 · 16GB RAM · 1TB SSD', 'ECO-VBK-003', 31, 'maintenance'],
];

export async function ensureDemoLaptops() {
  const [[count]] = await pool.query('SELECT COUNT(*) AS total FROM laptop');
  const categories = [...new Set(demoLaptops.map(([category]) => category))];
  for (const category of categories) await pool.query('INSERT IGNORE INTO category (category_name, description) VALUES (?, ?)', [category, `${category} rental devices`]);
  const [categoryRows] = await pool.query('SELECT category_id, category_name FROM category WHERE category_name IN (?)', [categories]);
  const categoryIds = Object.fromEntries(categoryRows.map((row) => [row.category_name, row.category_id]));
  for (const [category, brand, model, specs, serial, rate, status] of demoLaptops) {
    await pool.query('INSERT IGNORE INTO laptop (category_id, brand, model, specs, serial_number, daily_rate, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [categoryIds[category], brand, model, specs, serial, rate, status]);
  }
}

export async function listLaptops(_req, res) {
  const [rows] = await pool.query('SELECT l.laptop_id AS id, l.brand, l.model, l.specs, l.serial_number AS serialNumber, l.daily_rate AS dailyRate, l.status, c.category_name AS category FROM laptop l JOIN category c ON c.category_id = l.category_id ORDER BY l.laptop_id DESC');
  res.json(rows);
}
