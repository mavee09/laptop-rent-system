CREATE DATABASE IF NOT EXISTS laptop_rental;
USE laptop_rental;

-- Requires MySQL 8.0.16+ for enforced CHECK constraints.
-- 0. USERS Table (authentication and role management)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    surname VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff', 'customer') NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_users_email_not_empty CHECK (CHAR_LENGTH(TRIM(email)) > 0),
    CONSTRAINT chk_users_password_hash_not_empty CHECK (CHAR_LENGTH(password_hash) > 0),
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- 1. CATEGORY Table
CREATE TABLE IF NOT EXISTS CATEGORY (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    CONSTRAINT chk_category_name_not_empty CHECK (CHAR_LENGTH(TRIM(category_name)) > 0)
) ENGINE=InnoDB;

-- 2. CUSTOMER Table
CREATE TABLE IF NOT EXISTS CUSTOMER (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    email VARCHAR(255) UNIQUE,
    address TEXT,
    CONSTRAINT fk_customer_user FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_customer_name (customer_name)
) ENGINE=InnoDB;

-- 3. STAFF Table
CREATE TABLE IF NOT EXISTS STAFF (
    staff_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    staff_name VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(50) NOT NULL,
    CONSTRAINT fk_staff_user FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT chk_staff_role_not_empty CHECK (CHAR_LENGTH(TRIM(role)) > 0)
) ENGINE=InnoDB;

-- 4. LAPTOP Table
CREATE TABLE IF NOT EXISTS LAPTOP (
    laptop_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    specs TEXT,
    serial_number VARCHAR(100) UNIQUE NOT NULL,
    daily_rate DECIMAL(10, 2) NOT NULL,
    monthly_cap DECIMAL(10, 2) NOT NULL DEFAULT 2500.00,
    status ENUM('available', 'rented', 'maintenance', 'retired') NOT NULL DEFAULT 'available',
    CONSTRAINT fk_laptop_category FOREIGN KEY (category_id) REFERENCES CATEGORY(category_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_laptop_daily_rate CHECK (daily_rate >= 0),
    INDEX idx_laptop_category_status (category_id, status),
    INDEX idx_laptop_status (status)
) ENGINE=InnoDB;

-- 5. RENTAL Table
CREATE TABLE IF NOT EXISTS RENTAL (
    rental_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    staff_id INT NOT NULL,
    rental_date DATE NOT NULL,
    expected_return_date DATE NOT NULL,
    rental_start_at DATETIME,
    expected_return_at DATETIME,
    actual_return_date DATE,
    actual_return_at DATETIME,
    rental_status ENUM('reserved', 'active', 'completed', 'overdue', 'cancelled') NOT NULL DEFAULT 'reserved',
    CONSTRAINT fk_rental_customer FOREIGN KEY (customer_id) REFERENCES CUSTOMER(customer_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_rental_staff FOREIGN KEY (staff_id) REFERENCES STAFF(staff_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_rental_dates CHECK (expected_return_date >= rental_date),
    CONSTRAINT chk_rental_actual_return CHECK (actual_return_date IS NULL OR actual_return_date >= rental_date),
    INDEX idx_rental_customer (customer_id),
    INDEX idx_rental_staff (staff_id),
    INDEX idx_rental_status_dates (rental_status, expected_return_date)
) ENGINE=InnoDB;

-- 6. RENTAL_DETAIL Table
CREATE TABLE IF NOT EXISTS RENTAL_DETAIL (
    rental_detail_id INT AUTO_INCREMENT PRIMARY KEY,
    rental_id INT NOT NULL,
    laptop_id INT NOT NULL,
    quantity INT NOT NULL,
    days_rented INT NOT NULL,
    duration_hours SMALLINT UNSIGNED NOT NULL DEFAULT 24,
    daily_rate DECIMAL(10, 2) NOT NULL,
    monthly_cap DECIMAL(10, 2) NOT NULL DEFAULT 2500.00,
    subtotal DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_rental_detail_rental FOREIGN KEY (rental_id) REFERENCES RENTAL(rental_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_rental_detail_laptop FOREIGN KEY (laptop_id) REFERENCES LAPTOP(laptop_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT uq_rental_laptop UNIQUE (rental_id, laptop_id),
    CONSTRAINT chk_rental_detail_quantity CHECK (quantity > 0),
    CONSTRAINT chk_rental_detail_days CHECK (days_rented > 0),
    CONSTRAINT chk_rental_detail_duration CHECK (duration_hours BETWEEN 1 AND 720),
    CONSTRAINT chk_rental_detail_rate CHECK (daily_rate >= 0),
    CONSTRAINT chk_rental_detail_subtotal CHECK (subtotal >= 0),
    INDEX idx_rental_detail_laptop (laptop_id)
) ENGINE=InnoDB;

-- 6a. AUDIT_LOG Table (user activity history for administrators)
CREATE TABLE IF NOT EXISTS AUDIT_LOG (
    audit_log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    user_email VARCHAR(255),
    user_role VARCHAR(30),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT,
    details JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_log_user FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_audit_log_created_at (created_at),
    INDEX idx_audit_log_user (user_id),
    INDEX idx_audit_log_action (action)
) ENGINE=InnoDB;

-- 7. PAYMENT Table
CREATE TABLE IF NOT EXISTS PAYMENT (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    rental_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
    CONSTRAINT fk_payment_rental FOREIGN KEY (rental_id) REFERENCES RENTAL(rental_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_payment_amount CHECK (amount >= 0),
    INDEX idx_payment_rental_date (rental_id, payment_date),
    INDEX idx_payment_status (payment_status)
) ENGINE=InnoDB;

-- 8. MAINTENANCE Table
CREATE TABLE IF NOT EXISTS MAINTENANCE (
    maintenance_id INT AUTO_INCREMENT PRIMARY KEY,
    laptop_id INT NOT NULL,
    maintenance_date DATE NOT NULL,
    description TEXT,
    cost DECIMAL(10, 2) NOT NULL,
    maintenance_status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
    CONSTRAINT fk_maintenance_laptop FOREIGN KEY (laptop_id) REFERENCES LAPTOP(laptop_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_maintenance_cost CHECK (cost >= 0),
    INDEX idx_maintenance_laptop_date (laptop_id, maintenance_date),
    INDEX idx_maintenance_status (maintenance_status)
) ENGINE=InnoDB;
