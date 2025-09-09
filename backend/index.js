import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import AuthRoute from "./routes/Auth.route.js"; // existing route
import AdditionalRoute from "./routes/Additional.route.js"; // example additional router
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";  // Needed to replicate __dirname

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Emulating __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
}));

// Routes
app.use('/api/auth', AuthRoute);
app.use('/api/additional', AdditionalRoute); // using another router if you want

// Production: Serve frontend static files
if (process.env.NODE_ENV === "production") {
    const frontendPath = path.join(__dirname, "../frontend/dist");
    const fs = await import('fs');
    if (fs.existsSync(frontendPath)) {
        app.use(express.static(frontendPath));
        app.get("*", (req, res) => {
            res.sendFile(path.join(frontendPath, "index.html"));
        });
    } else {
        console.log("Frontend dist not found; running as API only");
    }
}

// DB Connection
async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_CONN);
        console.log("Database Connection Successful");
    } catch (err) {
        console.error("Database Connection lost", err);
        process.exit(1);
    }
}

await connectDB();

// Local dev: Start server if not running serverless
if (process.env.VERCEL === undefined) {
    app.listen(PORT, () => {
        console.log("Server is running on PORT:", PORT);
    });
}

// Export for serverless
export default app;
