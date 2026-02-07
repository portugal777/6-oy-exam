import type { NextFunction, Request, Response } from "express";
import { User } from "../model/user.model.js";
import type { RegisterUserDto, LoginUserDto, UpdateUserDto } from "../dto/user.dto.js";
import { Op } from "sequelize";

User.sync({ force: false });

// Register new user
export const registerUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { email, password, full_name, phone, address } = req.body as RegisterUserDto;

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                message: "User with this email already exists"
            });
        }

        // Create user (in production, hash password with bcrypt)
        const user = await User.create({
            email,
            password, // TODO: Hash password with bcrypt
            full_name,
            phone,
            address,
            role: 'customer'
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                phone: user.phone,
                role: user.role
            }
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Login user
export const loginUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { email, password } = req.body as LoginUserDto;

        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // In production, use bcrypt.compare()
        if (user.password !== password) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        res.status(200).json({
            message: "Login successful",
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                phone: user.phone,
                address: user.address,
                role: user.role
            }
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all users (admin)
export const getAllUsers = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = (page - 1) * limit;
        const search = (req.query.search as string)?.trim() || "";

        let whereClause = {};

        if (search) {
            whereClause = {
                [Op.or]: [
                    { full_name: { [Op.iLike]: `%${search}%` } },
                    { email: { [Op.iLike]: `%${search}%` } },
                    { phone: { [Op.iLike]: `%${search}%` } }
                ]
            };
        }

        const { count, rows: users } = await User.findAndCountAll({
            where: whereClause,
            offset,
            limit,
            attributes: { exclude: ['password'] },
            raw: true
        });

        const totalPage = Math.ceil(count / limit);

        res.status(200).json({
            totalPage,
            prev: page > 1 ? { page: page - 1, limit } : undefined,
            next: totalPage > page ? { page: page + 1, limit } : undefined,
            users
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get user by ID
export const getUserById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(Number(id), {
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({ user });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update user
export const updateUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;
        const { full_name, phone, address, password } = req.body as UpdateUserDto;

        const user = await User.findByPk(Number(id));

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const updateData: any = {};
        if (full_name) updateData.full_name = full_name;
        if (phone) updateData.phone = phone;
        if (address !== undefined) updateData.address = address;
        if (password) updateData.password = password; // TODO: Hash with bcrypt

        await User.update(updateData, { where: { id: Number(id) } });

        res.status(200).json({
            message: "User updated successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete user
export const deleteUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params;

        const user = await User.findByPk(Number(id));

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await User.destroy({ where: { id: Number(id) } });

        res.status(200).json({
            message: "User deleted successfully"
        });
    } catch (error: any) {
        res.status(500).json({
            message: error.message
        });
    }
};
