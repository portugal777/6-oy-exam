import { Router, type RequestHandler } from "express";
import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getFeaturedProducts
} from "../controller/product.ctr.js";

const ProductRouter: Router = Router();

ProductRouter.get("/products", getAllProducts as RequestHandler);
ProductRouter.get("/products/featured", getFeaturedProducts as RequestHandler);
ProductRouter.get("/products/:id", getProductById as RequestHandler);
ProductRouter.post("/products", createProduct as RequestHandler);
ProductRouter.put("/products/:id", updateProduct as RequestHandler);
ProductRouter.delete("/products/:id", deleteProduct as RequestHandler);

export default ProductRouter;
