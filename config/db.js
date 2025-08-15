import pkg from "pg";
import dotenv from "dotenv";


const { Pool } = pkg;
dotenv.config();

console.log(process.env.DB_PASSWORD)
const pool = new Pool({
    user: process.env.DB_USERNAME,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
    password: process.env.DB_PASSWORD
})

pool.on("connect", () => {
    console.log("connection pool established with DB");
})

export default pool