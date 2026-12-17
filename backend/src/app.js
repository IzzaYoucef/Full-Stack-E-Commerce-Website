import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.rout.js";
import errorHandler from "./middleware/errorHandler.js";
import productRoutes from "./routes/product.rout.js"

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);


app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes); 

app.use(errorHandler);

export default app;