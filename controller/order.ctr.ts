import type { NextFunction, Request, Response } from "express";
import { Order } from "../model/order.model.js";
import { OrderItem } from "../model/orderItem.model.js";
import { Cart } from "../model/cart.model.js";
import { Product } from "../model/product.model.js";
import { User } from "../model/user.model.js";
import type { CreateOrderDto, UpdateOrderStatusDto, UpdatePaymentStatusDto } from "../dto/order.dto.js";
import sequelize from "../config/config.js";

Order.sync({ force: false });
OrderItem.sync({ force: false });

// Create order (checkout)
export const createOrder = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const transaction = await sequelize.transaction();

    try {
        const {
            user_id,
            shipping_address,
            shipping_city,
            shipping_postal_code,
            shipping_phone,
            payment_method,
            notes
        } = req.body as CreateOrderDto;

        // Check if user exists
        const user = await User.findByPk(user_id);
        if (!user) {
            await transaction.rollback();
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Get user's cart items
        const cartItems = await Cart.findAll({
            where: { user_id },
            include: [
                {
                    model: Product,
                    as: 'product'
                }
            ]
        });

        if (cartItems.length === 0) {
            await transaction.rollback();
            return res.status(400).json({
                message: "Cart is empty"
            });
        }

        // Calculate total and validate stock
        let total = 0;
        for (const item of cartItems) {
            const product = (item as any).product;

            if (product.stock < item.quantity) {
                await transaction.rollback();
                return res.status(400).json({
                    message: `Insufficient stock for ${product.name}. Only ${product.stock} available.`
                });
            }

            const price = product.discount_price || product.price;
            total += price * item.quantity;
        }

        // Create order
        const order = await Order.create({
            user_id,
            total_amount: total,
            shipping_address,
            shipping_city,
            shipping_postal_code,
            shipping_phone,
            payment_method,
            payment_status: 'pending',
            status: 'pending',
            notes
        }, { transaction });

        // Create order items and update product stock
        for (const item of cartItems) {
            const product = (item as any).product;
            const price = product.discount_price || product.price;

            await OrderItem.create({
                order_id: order.id,
                product_id: product.id,
                quantity: item.quantity,
                price
            }, { transaction });

            // Update product stock
            await Product.update(
                { stock: product.stock - item.quantity },
                { where: { id: product.id }, transaction }
            );
        }

        // Clear cart
        await Cart.destroy({ where: { user_id }, transaction });

        await transaction.commit();

        res.status(201).json({
            message: "Order created successfully",
            order: {
                id: order.id,
                total_amount: order.total_amount,
                status: order.status
            }
        });
    } catch (error: any) {
        await transaction.rollback();
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all orders (admin)
export const getAllOrders = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = (page - 1) * limit;
        const status = req.query.status as string;

        let whereClause: any = {};
        if (status) {
            whereClause.status = status;
        }

        const { count, rows: orders } = await Order.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'full_name', 'email', 'phone']
                },
                {
                    model: OrderItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            attributes: ['id', 'name', 'images']
                        }
                    ]
                }
            ],
            offset,
            limit,
            order: [['createdAt', 'DESC']]
        });

        const totalPage = Math.ceil(count / limit);

        res.status(200).json({
            totalPage,
            prev: page > 1 ? { page: page - 1, limit } : undefined,
            next: totalPage > page ? { page: page + 1, limit } : undefined,
            orders
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get user's orders
export const getUserOrders = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { user_id } = req.params;

        const orders = await Order.findAll({
            where: { user_id: Number(user_id) },
            include: [
                {
                    model: OrderItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            attributes: ['id', 'name', 'images']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({ orders });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get order by ID
export const getOrderById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const order = await Order.findByPk(Number(id), {
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'full_name', 'email', 'phone']
                },
                {
                    model: OrderItem,
                    as: 'items',
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            attributes: ['id', 'name', 'images', 'price']
                        }
                    ]
                }
            ]
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({ order });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update order status
export const updateOrderStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { status } = req.body as UpdateOrderStatusDto;

        const order = await Order.findByPk(Number(id));

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        await Order.update({ status }, { where: { id: Number(id) } });

        res.status(200).json({
            message: "Order status updated successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update payment status
export const updatePaymentStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { payment_status } = req.body as UpdatePaymentStatusDto;

        const order = await Order.findByPk(Number(id));

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        await Order.update({ payment_status }, { where: { id: Number(id) } });

        res.status(200).json({
            message: "Payment status updated successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Cancel order
export const cancelOrder = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const transaction = await sequelize.transaction();

    try {
        const { id } = req.params;

        const order = await Order.findByPk(Number(id), {
            include: [{ model: OrderItem, as: 'items' }]
        });

        if (!order) {
            await transaction.rollback();
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (order.status === 'delivered' || order.status === 'cancelled') {
            await transaction.rollback();
            return res.status(400).json({
                message: "Cannot cancel this order"
            });
        }

        // Restore product stock
        const items = (order as any).items;
        for (const item of items) {
            const product = await Product.findByPk(item.product_id);
            if (product) {
                await Product.update(
                    { stock: product.stock + item.quantity },
                    { where: { id: product.id }, transaction }
                );
            }
        }

        // Update order status
        await Order.update(
            { status: 'cancelled' },
            { where: { id: Number(id) }, transaction }
        );

        await transaction.commit();

        res.status(200).json({
            message: "Order cancelled successfully"
        });
    } catch (error: any) {
        await transaction.rollback();
        res.status(500).json({
            message: error.message
        });
    }
};
