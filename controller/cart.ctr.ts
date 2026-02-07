import type { NextFunction, Request, Response } from "express";
import { Cart } from "../model/cart.model.js";
import { Product } from "../model/product.model.js";
import { User } from "../model/user.model.js";
import type { AddToCartDto, UpdateCartItemDto } from "../dto/cart.dto.js";

Cart.sync({ force: false });

// Get user's cart
export const getUserCart = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { user_id } = req.params;

        const cartItems = await Cart.findAll({
            where: { user_id: Number(user_id) },
            include: [
                {
                    model: Product,
                    as: 'product',
                    attributes: ['id', 'name', 'price', 'discount_price', 'images', 'stock']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Calculate total
        let total = 0;
        const items = cartItems.map((item: any) => {
            const product = item.product;
            const price = product.discount_price || product.price;
            const itemTotal = price * item.quantity;
            total += itemTotal;

            return {
                id: item.id,
                product_id: product.id,
                name: product.name,
                price: product.price,
                discount_price: product.discount_price,
                images: product.images,
                stock: product.stock,
                quantity: item.quantity,
                itemTotal
            };
        });

        res.status(200).json({
            cart_items: items,
            total: total.toFixed(2)
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Add item to cart
export const addToCart = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { user_id, product_id, quantity } = req.body as AddToCartDto;

        // Check if user exists
        const user = await User.findByPk(user_id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Check if product exists and has stock
        const product = await Product.findByPk(product_id);
        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                message: `Only ${product.stock} items available in stock`
            });
        }

        // Check if item already in cart
        const existingCartItem = await Cart.findOne({
            where: { user_id, product_id }
        });

        if (existingCartItem) {
            // Update quantity
            const newQuantity = existingCartItem.quantity + quantity;

            if (product.stock < newQuantity) {
                return res.status(400).json({
                    message: `Only ${product.stock} items available in stock`
                });
            }

            await Cart.update(
                { quantity: newQuantity },
                { where: { id: existingCartItem.id } }
            );

            return res.status(200).json({
                message: "Cart updated successfully"
            });
        }

        // Add new item to cart
        await Cart.create({
            user_id,
            product_id,
            quantity
        });

        res.status(201).json({
            message: "Item added to cart successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update cart item quantity
export const updateCartItem = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body as UpdateCartItemDto;

        const cartItem = await Cart.findByPk(Number(id), {
            include: [{ model: Product, as: 'product' }]
        });

        if (!cartItem) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        const product = (cartItem as any).product;
        if (product.stock < quantity) {
            return res.status(400).json({
                message: `Only ${product.stock} items available in stock`
            });
        }

        await Cart.update(
            { quantity },
            { where: { id: Number(id) } }
        );

        res.status(200).json({
            message: "Cart item updated successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Remove item from cart
export const removeFromCart = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const cartItem = await Cart.findByPk(Number(id));

        if (!cartItem) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        await Cart.destroy({ where: { id: Number(id) } });

        res.status(200).json({
            message: "Item removed from cart successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Clear user's cart
export const clearCart = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { user_id } = req.params;

        await Cart.destroy({ where: { user_id: Number(user_id) } });

        res.status(200).json({
            message: "Cart cleared successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};
