import { DataTypes, Model } from "sequelize";
import sequelize from "../config/config.js";

export class Category extends Model {
    id!: number;
    name!: string;
    description?: string;
    image_url?: string;
    createdAt!: Date;
    updatedAt!: Date;
}

Category.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    image_url: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: "categories",
    timestamps: true,
    sequelize
});
