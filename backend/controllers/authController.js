import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';
import { recordAuditLog } from '../utils/auditLog.js';

const secret = process.env.JWT_SECRET || 'development-secret-change-me';
const publicUser = ({ password_hash: _passwordHash, ...user }) => user;

export async function ensureDemoUsers() {
  const demoUsers = [
    ['System', '', 'Administrator', '', 'admin@example.com', 'Admin123!', 'admin'],
    ['Rental', '', 'Staff', '', 'staff@example.com', 'Staff123!', 'staff'],
    ['Demo', '', 'Customer', '', 'customer@example.com', 'Customer123!', 'customer'],
  ];
  for (const [firstName, middleName, surname, phone, email, password, role] of demoUsers) {
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (!rows.length) await pool.query('INSERT INTO users (first_name, middle_name, surname, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?, ?, ?)', [firstName, middleName, surname, phone, email, await bcrypt.hash(password, 10), role]);
  }
  await pool.query(`INSERT IGNORE INTO staff (user_id, staff_name, phone, role)
    SELECT id, CONCAT_WS(' ', first_name, middle_name, surname), phone, role FROM users
    WHERE role IN ('admin', 'staff') AND id NOT IN (SELECT user_id FROM staff WHERE user_id IS NOT NULL)`);
  await pool.query(`INSERT IGNORE INTO customer (user_id, customer_name, phone, email)
    SELECT id, CONCAT_WS(' ', first_name, middle_name, surname), phone, email FROM users
    WHERE role = 'customer' AND id NOT IN (SELECT user_id FROM customer WHERE user_id IS NOT NULL)`);
}

export async function register(req, res) {
  const { firstName, middleName = '', surname, phone, email, password, confirmPassword } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();
  if (!firstName?.trim() || !surname?.trim() || !phone?.trim() || !normalizedEmail || !password || !confirmPassword) return res.status(400).json({ message: 'All required registration fields must be completed.' });
  if (password !== confirmPassword) return res.status(400).json({ message: 'Password and confirm password do not match.' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
  if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });
  const [userResult] = await pool.query('INSERT INTO users (first_name, middle_name, surname, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?, ?, ?)', [firstName.trim(), middleName.trim(), surname.trim(), phone.trim(), normalizedEmail, await bcrypt.hash(password, 10), 'customer']);
  await pool.query('INSERT INTO customer (user_id, customer_name, phone, email) VALUES (?, ?, ?, ?)', [userResult.insertId, [firstName.trim(), middleName.trim(), surname.trim()].filter(Boolean).join(' '), phone.trim(), normalizedEmail]);
  await recordAuditLog({ userId: userResult.insertId, email: normalizedEmail, role: 'customer', action: 'auth.registered', entityType: 'user', entityId: userResult.insertId, ipAddress: req.ip });
  return res.status(201).json({ message: 'Registration successful. You can now log in.' });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const [rows] = await pool.query('SELECT id, first_name, middle_name, surname, phone, email, password_hash, role FROM users WHERE email = ?', [email?.trim().toLowerCase()]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    await recordAuditLog({ email: email?.trim().toLowerCase() || null, action: 'auth.login_failed', entityType: 'auth', ipAddress: req.ip });
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  const result = { id: user.id, firstName: user.first_name, middleName: user.middle_name, surname: user.surname, phone: user.phone, email: user.email, role: user.role };
  const token = jwt.sign({ id: result.id, role: result.role, email: result.email }, secret, { expiresIn: '8h' });
  await recordAuditLog({ userId: result.id, email: result.email, role: result.role, action: 'auth.login', entityType: 'user', entityId: result.id, ipAddress: req.ip });
  return res.json({ token, user: publicUser(result) });
}

export function listRoles(_req, res) { res.json(['admin', 'staff', 'customer']); }
