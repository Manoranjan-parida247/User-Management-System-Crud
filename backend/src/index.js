import express from "express";
import dotenv from "dotenv";
import {connectDB} from "./config/db.js";
import rateLimit from "express-rate-limit"
import cors from "cors"
import userRotes from "./routes/user.route.js"

dotenv.config();
const app = express();


app.use(cors({
    origin: "http://localhost:5173",
}))
//TODO: implement rate limit
const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 40,
    message: "request limit exceed"
})

const PORT = process.env.PORT || 3000;
app.use(limiter);
app.use(express.json());


app.use("/api", userRotes)


connectDB().then(() => {
    console.log("Database connected successfully!")
    app.listen(PORT, () => console.log("server is running on PORT " + PORT));
}).catch((err) => {
    console.log("Database can not be connected...." + err.meassage);
    process.exit(1);
})