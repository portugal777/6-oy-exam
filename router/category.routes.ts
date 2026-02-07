import { Router, type RequestHandler } from "express";
import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from "../controller/category.ctr.js";

const CategoryRouter: Router = Router();

CategoryRouter.get("/categories", getAllCategories as RequestHandler);
CategoryRouter.get("/categories/:id", getCategoryById as RequestHandler);
CategoryRouter.post("/categories", createCategory as RequestHandler);
CategoryRouter.put("/categories/:id", updateCategory as RequestHandler);
CategoryRouter.delete("/categories/:id", deleteCategory as RequestHandler);

export default CategoryRouter;
