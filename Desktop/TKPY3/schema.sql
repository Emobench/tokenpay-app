-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  product_id TEXT UNIQUE,
  product_name TEXT NOT NULL,
  category TEXT,
  original_price DECIMAL(10,2),
  discounted_price DECIMAL(10,2),
  quantity INTEGER DEFAULT 0,
  expiry_date DATE,
  store_location TEXT,
  vendor_id TEXT,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert sample products
INSERT INTO products (product_id, product_name, category, original_price, discounted_price, quantity, expiry_date, store_location, vendor_id) VALUES
  ('PROD_001', 'Whole Wheat Bread', 'Bakery', 12.50, 6.25, 20, CURRENT_DATE + INTERVAL '7 days', 'Lusaka Central', 'vendor_001'),
  ('PROD_002', 'Fresh Milk 2L', 'Dairy', 15.00, 10.50, 15, CURRENT_DATE + INTERVAL '3 days', 'Lusaka Central', 'vendor_001'),
  ('PROD_003', 'Organic Apples', 'Fruits', 10.00, 5.00, 30, CURRENT_DATE + INTERVAL '1 day', 'Lusaka Central', 'vendor_001');

-- Create wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id SERIAL PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  balance DECIMAL(10,2) DEFAULT 0,
  token_points INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert sample wallet
INSERT INTO wallets (user_id, balance, token_points) VALUES
  ('test_customer', 100.00, 25);

-- Show what we created
SELECT 'Products count:' as Info, COUNT(*) as Value FROM products
UNION ALL
SELECT 'Wallets count:', COUNT(*) FROM wallets;