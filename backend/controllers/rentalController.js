import { pool } from '../config/database.js';
import { recordAuditLog } from '../utils/auditLog.js';

function sqlDateTime(date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

export async function listRentals(req, res) {
  const customerScope = req.user.role === 'customer' ? 'WHERE c.user_id = ?' : '';
  const params = req.user.role === 'customer' ? [req.user.id] : [];
  const [rows] = await pool.execute(
    `SELECT r.rental_id AS id, c.customer_name AS customer, c.user_id AS customerUserId,
      s.staff_name AS staff, l.brand, l.model, l.serial_number AS serialNumber,
      rd.days_rented AS days, rd.duration_hours AS durationHours,
      rd.daily_rate AS dailyRate, rd.monthly_cap AS monthlyCap, rd.subtotal AS total,
      DATE_FORMAT(r.rental_start_at, '%Y-%m-%dT%H:%i:%sZ') AS startAt,
      DATE_FORMAT(r.expected_return_at, '%Y-%m-%dT%H:%i:%sZ') AS expectedReturnAt,
      DATE_FORMAT(r.actual_return_at, '%Y-%m-%dT%H:%i:%sZ') AS actualReturnAt,
      r.rental_date AS rentalDate, r.expected_return_date AS expectedReturnDate,
      r.actual_return_date AS actualReturnDate, r.rental_status AS status
     FROM rental r
     JOIN customer c ON c.customer_id = r.customer_id
     JOIN staff s ON s.staff_id = r.staff_id
     JOIN rental_detail rd ON rd.rental_id = r.rental_id
     JOIN laptop l ON l.laptop_id = rd.laptop_id
     ${customerScope}
     ORDER BY r.rental_id DESC`,
    params,
  );
  res.json(rows.map(({ customerUserId: _customerUserId, ...row }) => row));
}

export async function createRental(req, res) {
  const laptopId = Number(req.body.laptopId);
  const durationHours = Number(req.body.durationHours);
  const startTimestamp = typeof req.body.startAt === 'string' ? Date.parse(req.body.startAt) : NaN;
  if (!Number.isInteger(laptopId) || laptopId < 1 || !Number.isInteger(durationHours) || durationHours < 1 || durationHours > 30 * 24 || !Number.isFinite(startTimestamp)) {
    return res.status(400).json({ message: 'Choose a laptop, a valid start time, and a rental duration between 1 hour and 30 days.' });
  }
  if (startTimestamp < Date.now() - 60_000) {
    return res.status(400).json({ message: 'The rental start time must be now or later.' });
  }

  const startAt = new Date(startTimestamp);
  const expectedReturnAt = new Date(startTimestamp + durationHours * 60 * 60 * 1000);
  const rentalDate = startAt.toISOString().slice(0, 10);
  const expectedReturnDate = expectedReturnAt.toISOString().slice(0, 10);
  const days = Math.ceil(durationHours / 24);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[laptop]] = await connection.execute(
      'SELECT laptop_id, brand, model, serial_number, daily_rate, monthly_cap, status FROM laptop WHERE laptop_id = ? FOR UPDATE',
      [laptopId],
    );
    if (!laptop) {
      await connection.rollback();
      return res.status(404).json({ message: 'That laptop could not be found.' });
    }
    if (laptop.status !== 'available') {
      await connection.rollback();
      return res.status(409).json({ message: 'That laptop is no longer available. Please choose another device.' });
    }

    const [[customer]] = await connection.execute('SELECT customer_id FROM customer WHERE user_id = ?', [req.user.id]);
    if (!customer) {
      await connection.rollback();
      return res.status(403).json({ message: 'A customer account is required to rent a laptop.' });
    }
    const [[staff]] = await connection.execute(
      "SELECT staff_id, staff_name FROM staff WHERE role IN ('admin', 'staff') ORDER BY CASE WHEN role = 'staff' THEN 0 ELSE 1 END, staff_id LIMIT 1",
    );
    if (!staff) {
      await connection.rollback();
      return res.status(409).json({ message: 'No staff account is available to process rentals.' });
    }

    const monthlyCap = Number(laptop.monthly_cap);
    const total = Number(Math.min(Number(laptop.daily_rate) * durationHours / 24, monthlyCap).toFixed(2));
    const [rentalResult] = await connection.execute(
      `INSERT INTO rental (customer_id, staff_id, rental_date, expected_return_date,
        rental_start_at, expected_return_at, rental_status)
       VALUES (?, ?, ?, ?, ?, ?, 'reserved')`,
      [customer.customer_id, staff.staff_id, rentalDate, expectedReturnDate, sqlDateTime(startAt), sqlDateTime(expectedReturnAt)],
    );
    await connection.execute(
      `INSERT INTO rental_detail (rental_id, laptop_id, quantity, days_rented, duration_hours,
        daily_rate, monthly_cap, subtotal)
       VALUES (?, ?, 1, ?, ?, ?, ?, ?)`,
      [rentalResult.insertId, laptop.laptop_id, days, durationHours, laptop.daily_rate, monthlyCap, total],
    );
    await connection.execute(
      "INSERT INTO payment (rental_id, amount, payment_method, payment_status) VALUES (?, ?, 'Pay at pickup', 'pending')",
      [rentalResult.insertId, total],
    );
    await connection.execute("UPDATE laptop SET status = 'rented' WHERE laptop_id = ?", [laptop.laptop_id]);
    await recordAuditLog({
      userId: req.user.id,
      email: req.user.email,
      role: req.user.role,
      action: 'rental.created',
      entityType: 'rental',
      entityId: rentalResult.insertId,
      details: { laptopId: laptop.laptop_id, laptop: `${laptop.brand} ${laptop.model}`, serialNumber: laptop.serial_number, startAt: startAt.toISOString(), durationHours, monthlyCap, total, currency: 'PHP' },
      ipAddress: req.ip,
    }, connection);
    await connection.commit();
    return res.status(201).json({ id: rentalResult.insertId, message: 'Rental booked successfully.', durationHours, total, monthlyCap, currency: 'PHP' });
  } catch (error) {
    await connection.rollback();
    console.error('Rental creation failed:', error.message);
    return res.status(500).json({ message: 'The rental could not be completed. Please try again.' });
  } finally {
    connection.release();
  }
}

export async function returnRental(req, res) {
  const rentalId = Number(req.params.id);
  if (!Number.isInteger(rentalId) || rentalId < 1) return res.status(400).json({ message: 'Invalid rental record.' });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[rental]] = await connection.execute(
      `SELECT r.rental_id, r.rental_status, r.expected_return_at, r.customer_id, c.user_id,
        rd.laptop_id, rd.subtotal, rd.duration_hours, l.brand, l.model
       FROM rental r
       JOIN customer c ON c.customer_id = r.customer_id
       JOIN rental_detail rd ON rd.rental_id = r.rental_id
       JOIN laptop l ON l.laptop_id = rd.laptop_id
       WHERE r.rental_id = ? FOR UPDATE`,
      [rentalId],
    );
    if (!rental) {
      await connection.rollback();
      return res.status(404).json({ message: 'Rental record not found.' });
    }
    if (req.user.role === 'customer' && Number(rental.user_id) !== Number(req.user.id)) {
      await connection.rollback();
      return res.status(403).json({ message: 'You can only return a laptop rented from your account.' });
    }
    if (!['reserved', 'active', 'overdue'].includes(rental.rental_status)) {
      await connection.rollback();
      return res.status(409).json({ message: 'This rental has already been returned or closed.' });
    }

    const returnedAt = new Date();
    await connection.execute(
      "UPDATE rental SET rental_status = 'completed', actual_return_date = ?, actual_return_at = ? WHERE rental_id = ?",
      [returnedAt.toISOString().slice(0, 10), sqlDateTime(returnedAt), rentalId],
    );
    await connection.execute("UPDATE laptop SET status = 'available' WHERE laptop_id = ?", [rental.laptop_id]);
    await recordAuditLog({
      userId: req.user.id,
      email: req.user.email,
      role: req.user.role,
      action: 'rental.returned',
      entityType: 'rental',
      entityId: rentalId,
      details: { laptop: `${rental.brand} ${rental.model}`, durationHours: rental.duration_hours, chargedAmount: Number(rental.subtotal), earlyReturn: returnedAt < new Date(rental.expected_return_at), currency: 'PHP' },
      ipAddress: req.ip,
    }, connection);
    await connection.commit();
    return res.json({ message: 'Laptop returned. The original rental charge remains unchanged.', total: Number(rental.subtotal), currency: 'PHP' });
  } catch (error) {
    await connection.rollback();
    console.error('Rental return failed:', error.message);
    return res.status(500).json({ message: 'The laptop could not be returned. Please try again.' });
  } finally {
    connection.release();
  }
}
