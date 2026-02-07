import {Sequelize} from "sequelize"
import dotenv from "dotenv"

dotenv.config()

const sequelize = new Sequelize({
    dialect: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER || "postgres",
    password: String(process.env.DB_PASSWORD),
    database: String(process.env.DB_NAME || process.env.DB_DATABASE || "ecommerce_db"),
    logging: false
})

sequelize.authenticate().then(() => console.log("Connected to DB"))
.catch((error) => console.log(error.message))


export default sequelize
