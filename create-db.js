import pkg from 'pg';
const { Client } = pkg;
import dotenv from 'dotenv';

dotenv.config();

async function createDatabase() {
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        database: 'postgres'
    });

    try {
        await client.connect();
        console.log('Connected to PostgreSQL');

        const dbName = process.env.DB_NAME || 'ecommerce_shop';

        
        const checkDb = await client.query(
            `SELECT 1 FROM pg_database WHERE datname = $1`,
            [dbName]
        );

        if (checkDb.rows.length > 0) {
            console.log(`Database '${dbName}' already exists!`);
        } else {
            
            await client.query(`CREATE DATABASE ${dbName}`);
            console.log(`Database '${dbName}' created successfully!`);
        }

        await client.end();
        console.log('\nYou can now run: npm run seed');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        console.log('\nPlease check:');
        console.log('1. PostgreSQL is running');
        console.log('2. Your .env file has correct database credentials');
        console.log('   DB_USER=postgres');
        console.log('   DB_PASSWORD=7777');
        console.log('   DB_HOST=localhost');
        console.log('   DB_PORT=5432');
        process.exit(1);
    }
}

createDatabase();
