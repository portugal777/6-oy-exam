import { DataTypes, Model } from "sequelize";
import sequelize from "../config/config.js";
import { User } from "./user.model.js";
import { Product } from "./product.model.js";

export class Cart extends Model {
    id!: number;
    user_id!: number;
    product_id!: number;
    quantity!: number;
    createdAt!: Date;
    updatedAt!: Date;
}

Cart.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    product_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'products',
            key: 'id'
        }
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
            min: 1
        }
    }
}, {
    tableName: "cart",
    timestamps: true,
    sequelize
});

// Relationships
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
User.hasMany(Cart, { foreignKey: 'user_id', as: 'cart_items' });
Product.hasMany(Cart, { foreignKey: 'product_id', as: 'cart_items' });
