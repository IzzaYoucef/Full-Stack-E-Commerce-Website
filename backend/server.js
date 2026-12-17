import "dotenv/config";
import app from "./src/app.js";
import dbConnection from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    await dbConnection();
    console.log(`Server running on http://localhost:${PORT}`);
});