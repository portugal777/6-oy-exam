import { DataTypes, Model } from "sequelize";
import sequelize from "../config/config.js";
import { Order } from "./order.model.js";
import { Product } from "./product.model.js";

export class OrderItem extends Model {
    id!: number;
    order_id!: number;
    product_id!: number;
    quantity!: number;
    price!: number;
    createdAt!: Date;
    updatedAt!: Date;
}

OrderItem.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'orders',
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
        validate: {
            min: 1
        }
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    }
}, {
    tableName: "order_items",
    timestamps: true,
    sequelize
});

// Relationships
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'order_items' });
