import { DataTypes, Model } from "sequelize";
import sequelize from "../config/config.js";

export class User extends Model {
    id!: number;
    email!: string;
    password!: string;
    full_name!: string;
    phone!: string;
    address?: string;
    role!: 'customer' | 'admin';
    createdAt!: Date;
    updatedAt!: Date;
}

User.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    full_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: false
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    role: {
        type: DataTypes.ENUM('customer', 'admin'),
        allowNull: false,
        defaultValue: 'customer'
    }
}, {
    tableName: "users",
    timestamps: true,
    sequelize
});
