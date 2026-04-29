-- Refined function to safely decrement stock
-- Highlights: Explicit search_path, qualified table names, and clear error handling
CREATE OR REPLACE FUNCTION decrement_stock(product_id UUID, decrement_by INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
    cur_stock INTEGER;
BEGIN
    -- 1. Check if product exists and get current stock
    SELECT stock_count INTO cur_stock 
    FROM public.products 
    WHERE id = product_id;

    IF cur_stock IS NULL THEN
        RAISE EXCEPTION 'Product % not found', product_id;
    END IF;

    -- 2. Check for sufficient stock
    IF cur_stock < decrement_by THEN
        RAISE EXCEPTION 'Insufficient stock for product %: have %, need %', product_id, cur_stock, decrement_by;
    END IF;

    -- 3. Perform atomic update
    UPDATE public.products
    SET stock_count = stock_count - decrement_by
    WHERE id = product_id AND stock_count >= decrement_by;

    -- 4. Final safety check (in case of race conditions, though the WHERE clause handles it)
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Race condition or insufficient stock occurred for product %', product_id;
    END IF;
END;
$$;
