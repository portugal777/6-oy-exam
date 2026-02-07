import express from "express"
import cors from "cors"
import dotenv from "dotenv"
// import path from "path"
// import { fileURLToPath } from "url"
// import StudentRouter from "./router/student.routes.js"
// import botRouter from "./router/bot.routes.js"
import UserRouter from "./router/user.routes.js"
import CategoryRouter from "./router/category.routes.js"
import ProductRouter from "./router/product.routes.js"
import CartRouter from "./router/cart.routes.js"
import OrderRouter from "./router/order.routes.js"

const app = express()
dotenv.config()
app.use(cors())
app.use(express.json())
const PORT = process.env.PORT || 3000

// Serve static files from public directory
app.use(express.static("public"))

// Routes
// app.use("/api", StudentRouter)
// app.use("/api", botRouter)

// E-commerce routes
app.use("/api", UserRouter)
app.use("/api", CategoryRouter)
app.use("/api", ProductRouter)
app.use("/api", CartRouter)
app.use("/api", OrderRouter)

// Serve frontend for all non-API routes
app.get("*", (req, res) => {
    // If it's an API route, return 404
    if (req.path.startsWith("/api")) {
        return res.status(404).json({ error: "API endpoint not found" });
    }
    // Otherwise serve the index.html
    res.sendFile("index.html", { root: "public" });
})

app.listen(PORT, () => {
    console.log("Server is running at: " + PORT);
    console.log("E-Commerce API endpoints available at http://localhost:" + PORT);
})