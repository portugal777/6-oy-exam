import { DataTypes, Model } from "sequelize";
import sequelize from "../config/config.js";
import { User } from "./user.model.js";

export class Order extends Model {
    id!: number;
    user_id!: number;
    total_amount!: number;
    status!: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    shipping_address!: string;
    shipping_city!: string;
    shipping_postal_code!: string;
    shipping_phone!: string;
    payment_method!: 'cash' | 'card' | 'online';
    payment_status!: 'pending' | 'paid' | 'failed';
    notes?: string;
    createdAt!: Date;
    updatedAt!: Date;
}

Order.init({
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
    total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },
    status: {
        type: DataTypes.ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending'
    },
    shipping_address: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    shipping_city: {
        type: DataTypes.STRING,
        allowNull: false
    },
    shipping_postal_code: {
        type: DataTypes.STRING,
        allowNull: false
    },
    shipping_phone: {
        type: DataTypes.STRING,
        allowNull: false
    },
    payment_method: {
        type: DataTypes.ENUM('cash', 'card', 'online'),
        allowNull: false,
        defaultValue: 'cash'
    },
    payment_status: {
        type: DataTypes.ENUM('pending', 'paid', 'failed'),
        allowNull: false,
        defaultValue: 'pending'
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: "orders",
    timestamps: true,
    sequelize
});

// Relationships
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
