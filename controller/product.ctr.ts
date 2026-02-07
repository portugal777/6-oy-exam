import type { NextFunction, Request, Response } from "express";
import { Product } from "../model/product.model.js";
import { Category } from "../model/category.model.js";
import type { CreateProductDto, UpdateProductDto } from "../dto/product.dto.js";
import { Op } from "sequelize";

Product.sync({ force: false });

// Get all products
export const getAllProducts = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 12;
        const offset = (page - 1) * limit;
        const search = (req.query.search as string)?.trim() || "";
        const category_id = req.query.category_id as string;
        const min_price = req.query.min_price as string;
        const max_price = req.query.max_price as string;
        const in_stock = req.query.in_stock as string;

        let whereClause: any = {};

        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.iLike]: `%${search}%` } },
                { description: { [Op.iLike]: `%${search}%` } },
                { brand: { [Op.iLike]: `%${search}%` } }
            ];
        }

        if (category_id) {
            whereClause.category_id = Number(category_id);
        }

        if (min_price || max_price) {
            whereClause.price = {};
            if (min_price) whereClause.price[Op.gte] = Number(min_price);
            if (max_price) whereClause.price[Op.lte] = Number(max_price);
        }

        if (in_stock === 'true') {
            whereClause.stock = { [Op.gt]: 0 };
        }

        const { count, rows: products } = await Product.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name']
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
            products
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get product by ID
export const getProductById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(Number(id), {
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name', 'description']
                }
            ]
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({ product });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Create product
export const createProduct = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            name,
            description,
            price,
            discount_price,
            stock,
            category_id,
            images,
            brand
        } = req.body as CreateProductDto;

        // Check if category exists
        const category = await Category.findByPk(category_id);
        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const product = await Product.create({
            name,
            description,
            price,
            discount_price,
            stock,
            category_id,
            images,
            brand
        });

        res.status(201).json({
            message: "Product created successfully",
            product
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update product
export const updateProduct = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const updateData = req.body as UpdateProductDto;

        const product = await Product.findByPk(Number(id));

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        // If category_id is being updated, check if it exists
        if (updateData.category_id) {
            const category = await Category.findByPk(updateData.category_id);
            if (!category) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }
        }

        await Product.update(updateData, { where: { id: Number(id) } });

        res.status(200).json({
            message: "Product updated successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete product
export const deleteProduct = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const product = await Product.findByPk(Number(id));

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        await Product.destroy({ where: { id: Number(id) } });

        res.status(200).json({
            message: "Product deleted successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get featured/top rated products
export const getFeaturedProducts = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const limit = parseInt(req.query.limit as string) || 8;

        const products = await Product.findAll({
            where: {
                stock: { [Op.gt]: 0 }
            },
            include: [
                {
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name']
                }
            ],
            order: [['rating', 'DESC']],
            limit
        });

        res.status(200).json({ products });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};
