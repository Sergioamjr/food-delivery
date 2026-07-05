// Test env vars — loaded before every test file
process.env.DATABASE_URL = 'postgresql://food:food@localhost:5432/food_delivery_test';
process.env.JWT_SECRET = 'test-secret-key';
