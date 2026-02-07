import { Router, type RequestHandler } from "express";
import {
    createOrder,
    getAllOrders,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    updatePaymentStatus,
    cancelOrder
} from "../controller/order.ctr.js";

const OrderRouter: Router = Router();

OrderRouter.post("/orders", createOrder as RequestHandler);
OrderRouter.get("/orders", getAllOrders as RequestHandler);
OrderRouter.get("/orders/user/:user_id", getUserOrders as RequestHandler);
OrderRouter.get("/orders/:id", getOrderById as RequestHandler);
OrderRouter.put("/orders/:id/status", updateOrderStatus as RequestHandler);
OrderRouter.put("/orders/:id/payment", updatePaymentStatus as RequestHandler);
OrderRouter.put("/orders/:id/cancel", cancelOrder as RequestHandler);

export default OrderRouter;
