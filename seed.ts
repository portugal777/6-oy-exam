import sequelize from "./config/config.js";
import { User } from "./model/user.model.js";
import { Category } from "./model/category.model.js";
import { Product } from "./model/product.model.js";
import { Cart } from "./model/cart.model.js";
import { Order } from "./model/order.model.js";
import { OrderItem } from "./model/orderItem.model.js";
import bcrypt from "bcryptjs";

async function seed() {
    try {
        console.log("Connecting to database...");
        await sequelize.sync({ force: true });
        console.log("Database synced!");

        console.log("Creating categories...");
        const categories = await Category.bulkCreate([
            {
                name: "Electronics",
                description: "Electronic devices and accessories",
            },
            {
                name: "Fashion",
                description: "Clothing and fashion items",
            },
            {
                name: "Home",
                description: "Home and living products",
            },
            {
                name: "Books",
                description: "Books and educational materials",
            },
            {
                name: "Sports",
                description: "Sports equipment and gear",
            },
        ]);
        console.log(`Created ${categories.length} categories`);

        console.log("Creating users...");
        const hashedPassword = await bcrypt.hash("password123", 10);
        await User.bulkCreate([
            {
                email: "admin@shophub.com",
                password: hashedPassword,
                full_name: "Admin User",
                phone: "+1234567890",
                address: "123 Admin St",
                role: "admin",
            },
            {
                email: "customer@test.com",
                password: hashedPassword,
                full_name: "John Doe",
                phone: "+1234567891",
                address: "456 Customer Ave",
                role: "customer",
            },
        ]);
        console.log("Created 2 users");

        console.log("Creating products...");
        const products = await Product.bulkCreate([
            {
                name: "iPhone 15 Pro",
                description: "Latest Apple iPhone with advanced features",
                price: 1199.99,
                discount_price: 1099.99,
                stock: 50,
                category_id: 1,
                images: [
                    "https://images.unsplash.com/photo-1695048064544-95ad32d23c7a",
                    "https://images.unsplash.com/photo-1695048133611-310d2b7c2664"
                ],
                brand: "Apple",
                rating: 4.8,
                reviews_count: 324,
            },
            {
                name: "Samsung Galaxy S24",
                description: "Powerful Android flagship phone",
                price: 999.99,
                discount_price: 899.99,
                stock: 40,
                category_id: 1,
                images: ["https://images.unsplash.com/photo-1610945415295-d9bbf067e59c"],
                brand: "Samsung",
                rating: 4.7,
                reviews_count: 256,
            },
            {
                name: "MacBook Pro 16",
                description: "Professional laptop with M3 chip",
                price: 2499.99,
                stock: 25,
                category_id: 1,
                images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8"],
                brand: "Apple",
                rating: 4.9,
                reviews_count: 189,
            },
            {
                name: "Sony WH-1000XM5",
                description: "Premium noise-cancelling headphones",
                price: 399.99,
                discount_price: 349.99,
                stock: 60,
                category_id: 1,
                images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e"],
                brand: "Sony",
                rating: 4.8,
                reviews_count: 512,
            },
            {
                name: "Designer T-Shirt",
                description: "Premium cotton t-shirt with modern design",
                price: 49.99,
                discount_price: 39.99,
                stock: 100,
                category_id: 2,
                images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"],
                brand: "FashionBrand",
                rating: 4.5,
                reviews_count: 128,
            },
            {
                name: "Men's Jeans",
                description: "Classic fit denim jeans",
                price: 79.99,
                discount_price: 59.99,
                stock: 80,
                category_id: 2,
                images: ["https://images.unsplash.com/photo-1542272604-787c3835535d"],
                brand: "DenimCo",
                rating: 4.6,
                reviews_count: 95,
            },
            {
                name: "Running Shoes",
                description: "Comfortable athletic shoes for running",
                price: 129.99,
                discount_price: 99.99,
                stock: 70,
                category_id: 5,
                images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff"],
                brand: "SportsPro",
                rating: 4.7,
                reviews_count: 234,
            },
            {
                name: "Yoga Mat",
                description: "Non-slip exercise mat for yoga and fitness",
                price: 39.99,
                stock: 150,
                category_id: 5,
                images: ["https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f"],
                brand: "FitLife",
                rating: 4.4,
                reviews_count: 87,
            },
            {
                name: "Coffee Maker",
                description: "Automatic drip coffee maker",
                price: 89.99,
                discount_price: 69.99,
                stock: 45,
                category_id: 3,
                images: ["https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6"],
                brand: "HomeBrew",
                rating: 4.5,
                reviews_count: 156,
            },
            {
                name: "Desk Lamp",
                description: "LED desk lamp with adjustable brightness",
                price: 45.99,
                discount_price: 34.99,
                stock: 90,
                category_id: 3,
                images: ["https://images.unsplash.com/photo-1507473885765-e6ed057f782c"],
                brand: "BrightHome",
                rating: 4.3,
                reviews_count: 72,
            },
            {
                name: "Programming Book",
                description: "Learn TypeScript and modern web development",
                price: 59.99,
                discount_price: 44.99,
                stock: 120,
                category_id: 4,
                images: ["https://images.unsplash.com/photo-1532012197267-da84d127e765"],
                brand: "TechBooks",
                rating: 4.8,
                reviews_count: 203,
            },
            {
                name: "Fiction Novel",
                description: "Bestselling fiction novel",
                price: 24.99,
                stock: 200,
                category_id: 4,
                images: ["https://images.unsplash.com/photo-1543002588-bfa74002ed7e"],
                brand: "ReadWell",
                rating: 4.6,
                reviews_count: 445,
            },
        ]);
        console.log(`Created ${products.length} products`);

        console.log("\n========================================");
        console.log("Seed completed successfully!");
        console.log("========================================");
        console.log("\nTest Users:");
        console.log("Admin: admin@shophub.com / password123");
        console.log("Customer: customer@test.com / password123");
        console.log("\nYou can now start the server and test the application.");
        console.log("========================================\n");

        process.exit(0);
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
}

seed();
