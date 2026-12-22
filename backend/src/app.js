import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.rout.js";
import errorHandler from "./middleware/errorHandler.js";
import productRoutes from "./routes/product.rout.js"
import promoRoutes from "./routes/promo.routes.js";
import orderRoutes from "./routes/order.routes.js";



const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);


app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes); 
app.use("/api/promos", promoRoutes);   // add this line
app.use("/api/orders", orderRoutes);  

app.use(errorHandler);

export default app;