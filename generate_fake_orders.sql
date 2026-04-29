-- N'Junior Fake Data Generator
-- Run this in the Supabase SQL Editor to test the Admin Dashboard

-- 1. Create a temporary function to handle data generation
DO $$ 
DECLARE
    p_starter_id UUID;
    p_deluxe_id UUID;
    p_master_id UUID;
    o1_id UUID;
    o2_id UUID;
    o3_id UUID;
    o4_id UUID;
BEGIN
    -- Get Product IDs
    SELECT id INTO p_starter_id FROM products WHERE sku = 'nj-starter-01';
    SELECT id INTO p_deluxe_id FROM products WHERE sku = 'nj-deluxe-02';
    SELECT id INTO p_master_id FROM products WHERE sku = 'nj-master-03';

    -- Clear existing test orders (optional, be careful)
    -- DELETE FROM orders WHERE full_name LIKE 'Test %';

    -- Order 1: Pending (Starter Set)
    INSERT INTO orders (full_name, phone, address, total, status, created_at)
    VALUES ('Djamel Eddine', '0555112233', '123 Rue de la Liberté, Algiers', 2999, 'pending', now() - interval '2 hours')
    RETURNING id INTO o1_id;

    INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
    VALUES (o1_id, p_starter_id, 1, 2999, 2999);

    -- Order 2: Confirmed (Deluxe + Starter)
    INSERT INTO orders (full_name, phone, address, total, status, created_at)
    VALUES ('Sarah Bentley', '0661998877', 'Villa 45, Hydra, Algiers', 7998, 'confirmed', now() - interval '1 day')
    RETURNING id INTO o2_id;

    INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
    VALUES 
    (o2_id, p_deluxe_id, 1, 4999, 4999),
    (o2_id, p_starter_id, 1, 2999, 2999);

    -- Order 3: Shipped (Master Builder)
    INSERT INTO orders (full_name, phone, address, total, status, created_at)
    VALUES ('Karim Benmoussa', '0770445566', 'Cité des 500 logements, Oran', 8999, 'shipped', now() - interval '3 days')
    RETURNING id INTO o3_id;

    INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
    VALUES (o3_id, p_master_id, 1, 8999, 8999);

    -- Order 4: Delivered (2x Deluxe)
    INSERT INTO orders (full_name, phone, address, total, status, created_at)
    VALUES ('Amira Mansouri', '0550123456', 'Quartier Résidentiel, Constantine', 9998, 'delivered', now() - interval '5 days')
    RETURNING id INTO o4_id;

    INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
    VALUES (o4_id, p_deluxe_id, 2, 4999, 9998);

    RAISE NOTICE 'Fake data generated successfully!';
END $$;
