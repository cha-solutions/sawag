INSERT INTO profiles (id, full_name, email, role)
VALUES (
    'ec8d86d3-2b84-4af9-966b-a9ee075df7d9', 
    'Admin User', 
    'admin@njunior.com', 
    'admin'
)
ON CONFLICT (id) DO UPDATE 
SET role = 'admin', email = EXCLUDED.email;
