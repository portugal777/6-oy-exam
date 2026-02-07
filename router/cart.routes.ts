import { Router, type RequestHandler } from "express";
import {
    getUserCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
} from "../controller/cart.ctr.js";

const CartRouter: Router = Router();

CartRouter.get("/cart/:user_id", getUserCart as RequestHandler);
CartRouter.post("/cart", addToCart as RequestHandler);
CartRouter.put("/cart/:id", updateCartItem as RequestHandler);
CartRouter.delete("/cart/:id", removeFromCart as RequestHandler);
CartRouter.delete("/cart/clear/:user_id", clearCart as RequestHandler);

export default CartRouter;
