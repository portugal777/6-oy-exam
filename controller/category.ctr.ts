import type { NextFunction, Request, Response } from "express";
import { Category } from "../model/category.model.js";
import type { CreateCategoryDto, UpdateCategoryDto } from "../dto/category.dto.js";
import { Op } from "sequelize";

Category.sync({ force: false });

// Get all categories
export const getAllCategories = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const offset = (page - 1) * limit;
        const search = (req.query.search as string)?.trim() || "";

        let whereClause = {};

        if (search) {
            whereClause = {
                [Op.or]: [
                    { name: { [Op.iLike]: `%${search}%` } },
                    { description: { [Op.iLike]: `%${search}%` } }
                ]
            };
        }

        const { count, rows: categories } = await Category.findAndCountAll({
            where: whereClause,
            offset,
            limit,
            raw: true
        });

        const totalPage = Math.ceil(count / limit);

        res.status(200).json({
            totalPage,
            prev: page > 1 ? { page: page - 1, limit } : undefined,
            next: totalPage > page ? { page: page + 1, limit } : undefined,
            categories
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get category by ID
export const getCategoryById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const category = await Category.findByPk(Number(id));

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.status(200).json({ category });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Create category
export const createCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, description, image_url } = req.body as CreateCategoryDto;

        // Check if category already exists
        const existingCategory = await Category.findOne({ where: { name } });
        if (existingCategory) {
            return res.status(400).json({
                message: "Category with this name already exists"
            });
        }

        const category = await Category.create({
            name,
            description,
            image_url
        });

        res.status(201).json({
            message: "Category created successfully",
            category
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update category
export const updateCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { name, description, image_url } = req.body as UpdateCategoryDto;

        const category = await Category.findByPk(Number(id));

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const updateData: any = {};
        if (name) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (image_url !== undefined) updateData.image_url = image_url;

        await Category.update(updateData, { where: { id: Number(id) } });

        res.status(200).json({
            message: "Category updated successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete category
export const deleteCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const category = await Category.findByPk(Number(id));

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        await Category.destroy({ where: { id: Number(id) } });

        res.status(200).json({
            message: "Category deleted successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};
