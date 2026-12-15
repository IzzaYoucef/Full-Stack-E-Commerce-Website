import express from "express";  
import "dotenv/config"; 
import dbConnection from "./src/config/db.js";  

const app = express(); 
app.use(express.json()); 

const PORT = process.env.PORT || 5000; 

app.listen(PORT  , async () => {
    await dbConnection(); 
    console.log(`Server is running on port http://localhost:${PORT}`);
}); 

