import { pool } from '../config/database.js';

// Each entry stores its PHP daily rate, 30-day ceiling, and legacy seed rates for migration.
const demoLaptops = [
  ['Ultrabook', 'Apple', 'MacBook Air M2', '13-inch Â· 8GB RAM Â· 256GB SSD', 'ECO-APL-001', 85, 2500, 1320, 24, 'available'],
  ['Creator', 'Apple', 'MacBook Pro 14', 'M3 Pro Â· 18GB RAM Â· 512GB SSD', 'ECO-APL-002', 100, 3000, 2090, 38, 'available'],
  ['Professional', 'Dell', 'XPS 15', 'Core i7 Â· 16GB RAM Â· 512GB SSD', 'ECO-DLL-001', 90, 2500, 1650, 30, 'available'],
  ['Business', 'Dell', 'Latitude 5440', 'Core i5 Â· 16GB RAM Â· 256GB SSD', 'ECO-DLL-002', 75, 2000, 1100, 20, 'maintenance'],
  ['Business', 'Lenovo', 'ThinkPad X1 Carbon', 'Core i7 Â· 16GB RAM Â· 512GB SSD', 'ECO-LNV-001', 90, 2500, 1485, 27, 'available'],
  ['Everyday', 'Lenovo', 'IdeaPad 5', 'Ryzen 5 Â· 8GB RAM Â· 512GB SSD', 'ECO-LNV-002', 70, 2000, 990, 18, 'rented'],
  ['Convertible', 'HP', 'Spectre x360', 'Core i7 Â· 16GB RAM Â· 1TB SSD', 'ECO-HP-001', 95, 2500, 1595, 29, 'available'],
  ['Business', 'HP', 'EliteBook 840', 'Core i5 Â· 16GB RAM Â· 512GB SSD', 'ECO-HP-002', 85, 2500, 1210, 22, 'available'],
  ['Gaming', 'ASUS', 'ROG Zephyrus G14', 'Ryzen 9 Â· 32GB RAM Â· 1TB SSD', 'ECO-ASU-001', 100, 3000, 1925, 35, 'available'],
  ['Ultrabook', 'ASUS', 'ZenBook 14', 'Core i7 Â· 16GB RAM Â· 512GB SSD', 'ECO-ASU-002', 85, 2500, 1375, 25, 'maintenance'],
  ['Everyday', 'Acer', 'Swift Go 14', 'Core Ultra 5 Â· 16GB RAM Â· 512GB SSD', 'ECO-ACR-001', 80, 2000, 1155, 21, 'available'],
  ['Everyday', 'Acer', 'Aspire 5', 'Core i5 Â· 8GB RAM Â· 512GB SSD', 'ECO-ACR-002', 65, 2000, 880, 16, 'available'],
  ['Everyday', 'ASUS', 'VivoBook 15', 'Core i5 Â· 8GB RAM Â· 512GB SSD', 'ECO-VBK-001', 70, 2000, 1045, 19, 'available'],
  ['Ultrabook', 'ASUS', 'VivoBook S 14', 'Core Ultra 7 Â· 16GB RAM Â· 1TB SSD', 'ECO-VBK-002', 85, 2500, 1375, 25, 'available'],
  ['Creator', 'ASUS', 'VivoBook Pro 16', 'Ryzen 7 Â· 16GB RAM Â· 1TB SSD', 'ECO-VBK-003', 95, 3000, 1705, 31, 'maintenance'],
];

export async function ensureDemoLaptops() {
  // Remove duplicate seed rows produced by older malformed imports only when
  // a good row for the same model exists and no rental references the duplicate.
  await pool.query(`
    DELETE duplicate FROM laptop AS duplicate
    INNER JOIN laptop AS valid
      ON valid.brand = duplicate.brand AND valid.model = duplicate.model
      AND valid.laptop_id <> duplicate.laptop_id
      AND valid.serial_number REGEXP '^ECO-[A-Z]+-[0-9]+$'
    LEFT JOIN rental_detail AS rental ON rental.laptop_id = duplicate.laptop_id
    WHERE duplicate.serial_number NOT REGEXP '^ECO-[A-Z]+-[0-9]+$'
      AND rental.rental_id IS NULL
  `);
  const categories = [...new Set(demoLaptops.map(([category]) => category))];
  for (const category of categories) await pool.query('INSERT IGNORE INTO category (category_name, description) VALUES (?, ?)', [category, `${category} rental devices`]);
  const [categoryRows] = await pool.query('SELECT category_id, category_name FROM category WHERE category_name IN (?)', [categories]);
  const categoryIds = Object.fromEntries(categoryRows.map((row) => [row.category_name, row.category_id]));
  for (const [category, brand, model, specs, serial, rate, monthlyCap, previousPesoRate, previousDollarRate, status] of demoLaptops) {
    const [[existing]] = await pool.query('SELECT laptop_id, serial_number, daily_rate, status FROM laptop WHERE brand = ? AND model = ? ORDER BY laptop_id LIMIT 1', [brand, model]);
    if (existing) {
      const hasCorruptSeed = !/^ECO-[A-Z]+-\d+$/.test(String(existing.serial_number)) || !existing.status;
      const hasLegacyPrice = [previousDollarRate, previousPesoRate].includes(Number(existing.daily_rate));
      if (hasCorruptSeed || hasLegacyPrice) {
        await pool.query(
          "UPDATE laptop SET serial_number = ?, daily_rate = ?, monthly_cap = ?, status = IF(status = '', ?, status) WHERE laptop_id = ?",
          [serial, rate, monthlyCap, status, existing.laptop_id],
        );
      }
    } else {
      await pool.query('INSERT IGNORE INTO laptop (category_id, brand, model, specs, serial_number, daily_rate, monthly_cap, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [categoryIds[category], brand, model, specs, serial, rate, monthlyCap, status]);
    }
  }
}

export async function listLaptops(_req, res) {
  const [rows] = await pool.query('SELECT l.laptop_id AS id, l.brand, l.model, l.specs, l.serial_number AS serialNumber, l.daily_rate AS dailyRate, l.monthly_cap AS monthlyCap, l.status, c.category_name AS category FROM laptop l JOIN category c ON c.category_id = l.category_id ORDER BY l.laptop_id DESC');
  res.json(rows);
}


