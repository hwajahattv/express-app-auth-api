import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import pool from "../config/db.js"
import userRoutes from "../routes/users.js"
import authRoutes from "../routes/auth.js"


dotenv.config();


const app = express();
const port = process.env.PORT || 3000;

//middlewares

app.use(express.json());
app.use(cors());
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);


app.get('/', async (req, res) => {
    const result = await pool.query('SELECT current_database()');
    res.send(result.rows[0].current_database);
    res.end();
})

app.listen(port, () => {
    console.log(`Server is listening on port: ${port}`)
})