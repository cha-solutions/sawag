-- ========================================
-- FAKE DATA: Product Variants & Offers
-- (Compatible with existing schema)
-- ========================================

-- Step 1: Mark some products as having variants
UPDATE products SET has_variants = TRUE WHERE id IN (
  SELECT id FROM products LIMIT 5
);

-- Step 2: Insert Product Variants (Different sizes/sets for building toys)
-- Assuming first 5 products now have variants

-- Product 1 Variants (Small, Medium, Large sets)
INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-SM',
  'Small Set (80 pieces)',
  'Petit Ensemble (80 pièces)',
  'مجموعة صغيرة (80 قطعة)',
  -500,
  45
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 0)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-MD',
  'Medium Set (150 pieces)',
  'Ensemble Moyen (150 pièces)',
  'مجموعة متوسطة (150 قطعة)',
  0,
  32
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 0)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-LG',
  'Large Set (300 pieces)',
  'Grand Ensemble (300 pièces)',
  'مجموعة كبيرة (300 قطعة)',
  1200,
  18
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 0)
ON CONFLICT (sku) DO NOTHING;

-- Product 2 Variants (Color options)
INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-RED',
  'Red Edition',
  'Édition Rouge',
  'نسخة حمراء',
  0,
  25
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 1)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-BLUE',
  'Blue Edition',
  'Édition Bleue',
  'نسخة زرقاء',
  0,
  30
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 1)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-MIX',
  'Mixed Colors',
  'Couleurs Mixtes',
  'ألوان مختلطة',
  200,
  40
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 1)
ON CONFLICT (sku) DO NOTHING;

-- Product 3 Variants (Age groups)
INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-3Y',
  'For Ages 3-5',
  'Pour 3-5 ans',
  'للأعمار 3-5',
  -300,
  50
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 2)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-6Y',
  'For Ages 6-8',
  'Pour 6-8 ans',
  'للأعمار 6-8',
  0,
  35
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 2)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-9Y',
  'For Ages 9+',
  'Pour 9 ans et plus',
  'للأعمار 9+',
  400,
  22
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 2)
ON CONFLICT (sku) DO NOTHING;

-- Product 4 Variants (Bundle options)
INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-SOLO',
  'Single Pack',
  'Pack Individuel',
  'حزمة واحدة',
  0,
  60
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 3)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-DUO',
  'Double Pack',
  'Pack Double',
  'حزمة مزدوجة',
  800,
  28
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 3)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-FAMILY',
  'Family Pack (4 sets)',
  'Pack Familial (4 ensembles)',
  'حزمة عائلية (4 مجموعات)',
  2000,
  12
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 3)
ON CONFLICT (sku) DO NOTHING;

-- Product 5 Variants (Material quality)
INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-STD',
  'Standard Quality',
  'Qualité Standard',
  'جودة قياسية',
  0,
  55
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 4)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, name_en, name_fr, name_ar, price_modifier, stock_count)
SELECT 
  id,
  sku || '-PREM',
  'Premium Quality',
  'Qualité Premium',
  'جودة ممتازة',
  600,
  20
FROM products WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 4)
ON CONFLICT (sku) DO NOTHING;

-- Step 3: Create Active Offers (check what columns exist first)
-- Insert offers with only the columns that exist in your schema
DO $$
DECLARE
  has_valid_from BOOLEAN;
  has_valid_until BOOLEAN;
BEGIN
  -- Check if valid_from column exists
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'offers' AND column_name = 'valid_from'
  ) INTO has_valid_from;
  
  -- Check if valid_until column exists
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'offers' AND column_name = 'valid_until'
  ) INTO has_valid_until;
  
  -- Insert based on available columns
  IF has_valid_from AND has_valid_until THEN
    INSERT INTO offers (name, type, params, is_active, valid_from, valid_until) VALUES
    ('Buy 2 Get 1 Free - Building Sets', 'bogo', '{"buy_qty": 2, "get_qty": 1}', TRUE, NOW() - INTERVAL '7 days', NOW() + INTERVAL '30 days'),
    ('Summer Sale - 20% Off Orders Over 5000 DZD', 'percentage', '{"discount_val": 20, "min_total": 5000}', TRUE, NOW() - INTERVAL '3 days', NOW() + INTERVAL '60 days'),
    ('Tiered Discount - Buy More, Save More', 'tiered', '{"tiers": [{"min_qty": 3, "discount": 10}, {"min_qty": 5, "discount": 15}, {"min_qty": 10, "discount": 25}]}', TRUE, NOW() - INTERVAL '1 day', NOW() + INTERVAL '90 days'),
    ('Fixed 1000 DZD Off on Orders Above 8000 DZD', 'fixed_discount', '{"discount_val": 1000, "min_total": 8000}', TRUE, NOW(), NOW() + INTERVAL '45 days');
  ELSE
    -- Fallback: insert with only basic columns
    INSERT INTO offers (name, type, params, is_active) VALUES
    ('Buy 2 Get 1 Free - Building Sets', 'bogo', '{"buy_qty": 2, "get_qty": 1}', TRUE),
    ('Summer Sale - 20% Off Orders Over 5000 DZD', 'percentage', '{"discount_val": 20, "min_total": 5000}', TRUE),
    ('Tiered Discount - Buy More, Save More', 'tiered', '{"tiers": [{"min_qty": 3, "discount": 10}, {"min_qty": 5, "discount": 15}, {"min_qty": 10, "discount": 25}]}', TRUE),
    ('Fixed 1000 DZD Off on Orders Above 8000 DZD', 'fixed_discount', '{"discount_val": 1000, "min_total": 8000}', TRUE);
  END IF;
END $$;

-- Step 4: Update some products to have low stock (for testing "Out of Stock" UI)
UPDATE products SET stock_count = 3 WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 5);
UPDATE products SET stock_count = 0 WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 6);
UPDATE products SET stock_count = 1 WHERE id = (SELECT id FROM products ORDER BY created_at LIMIT 1 OFFSET 7);

-- Step 5: Set one variant to out of stock
UPDATE product_variants 
SET stock_count = 0 
WHERE id = (SELECT id FROM product_variants ORDER BY created_at LIMIT 1);

COMMIT;
