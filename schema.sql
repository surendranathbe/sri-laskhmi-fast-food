-- Sri Laxmi Online — PostgreSQL Database Schema & Seed Script (Supabase Compatible)

-- 1. Users Table (Admin authentication)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Menu Table (Dish catalog details)
CREATE TABLE IF NOT EXISTS menu (
    id VARCHAR(10) PRIMARY KEY, -- e.g., 'M01', 'M02'
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'Breakfast', 'Lunch', 'Fast Food', 'Beverages'
    description TEXT,
    veg BOOLEAN DEFAULT TRUE,
    spicy BOOLEAN DEFAULT FALSE,
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Restaurant Tables
CREATE TABLE IF NOT EXISTS tables (
    table_number VARCHAR(10) PRIMARY KEY, -- e.g., '04'
    status VARCHAR(20) DEFAULT 'AVAILABLE', -- 'AVAILABLE', 'OCCUPIED', 'RESERVED'
    capacity INT DEFAULT 4
);

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(20) PRIMARY KEY, -- e.g., 'SL1001'
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(15) NOT NULL,
    customer_address TEXT, -- Null for Dine-in orders
    order_type VARCHAR(20) NOT NULL, -- 'Delivery', 'Takeaway', 'Dine-in'
    table_number VARCHAR(10),
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'NEW', -- 'NEW', 'PREPARING', 'READY', 'COMPLETED'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (table_number) REFERENCES tables(table_number) ON DELETE SET NULL
);

-- 5. Order Items Junction Table
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(20) NOT NULL,
    food_id VARCHAR(10) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (food_id) REFERENCES menu(id)
);

-- 6. Booked Tables Table (Dine-in Bookings)
CREATE TABLE IF NOT EXISTS booked_tables (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    booking_date DATE NOT NULL,
    booking_time VARCHAR(20) NOT NULL,
    guests INT NOT NULL DEFAULT 2,
    special_request TEXT,
    status VARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Confirmed', 'Completed', 'Cancelled'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ----------------------------------------------------
-- SEED INITIAL DATA
-- ----------------------------------------------------

-- Seed default administrator (admin / admin123)
INSERT INTO users (username, password, role) 
VALUES ('admin', 'admin123', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Seed Restaurant Tables (1 to 10)
INSERT INTO tables (table_number, capacity) VALUES 
('01', 2), ('02', 2), ('03', 4), ('04', 4), ('05', 4),
('06', 6), ('07', 6), ('08', 8), ('09', 8), ('10', 10)
ON CONFLICT (table_number) DO NOTHING;

-- Seed Initial Food Menu Catalog
INSERT INTO menu (id, name, price, category, description, veg, spicy, available) VALUES
('M01', 'Masala Dosa', 80.00, 'Breakfast', 'Golden crispy dosa folded with potato masala, served with chutney and sambar.', TRUE, FALSE, TRUE),
('M02', 'Idli (3 Pcs)', 40.00, 'Breakfast', 'Steamed soft rice cakes served with groundnut chutney and piping hot sambar.', TRUE, FALSE, TRUE),
('M03', 'Puri Curry', 50.00, 'Breakfast', 'Puffed deep-fried wheat breads served with traditional Bombay potato curry.', TRUE, TRUE, TRUE),
('M04', 'South Indian Meals', 120.00, 'Lunch', 'Rice, sambar, rasam, curd, dry curry, pappu, papad, and pickle served fresh.', TRUE, FALSE, TRUE),
('M05', 'Chicken Biryani', 180.00, 'Lunch', 'Aromatic basmati rice cooked with tender chicken pieces, local spices and ghee.', FALSE, TRUE, TRUE),
('M06', 'Veg Fried Rice', 90.00, 'Fast Food', 'Stir-fried basmati rice tossed with fresh mixed vegetables and soy sauce.', TRUE, TRUE, TRUE),
('M07', 'Double Egg Noodles', 100.00, 'Fast Food', 'Street-style noodles tossed with stir-fried cabbage, carrots, and double eggs.', FALSE, TRUE, TRUE),
('M08', 'Filter Coffee', 20.00, 'Beverages', 'Traditional South Indian frothy filter hot coffee brewed with premium beans.', TRUE, FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;
