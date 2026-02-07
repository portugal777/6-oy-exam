import { Router, type RequestHandler } from "express";
import {
    registerUser,
    loginUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} from "../controller/user.ctr.js";

const UserRouter: Router = Router();

// Auth routes
UserRouter.post("/register", registerUser as RequestHandler);
UserRouter.post("/login", loginUser as RequestHandler);

// User CRUD routes
UserRouter.get("/users", getAllUsers as RequestHandler);
UserRouter.get("/users/:id", getUserById as RequestHandler);
UserRouter.put("/users/:id", updateUser as RequestHandler);
UserRouter.delete("/users/:id", deleteUser as RequestHandler);

export default UserRouter;
