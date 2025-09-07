import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import AuthRoute from "./routes/Auth.route.js";
import cookieParser from "cookie-parser";
import path from "path";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000; 
const __dirname = path.resolve();

// Middleware
app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
}));

app.use('/api/auth', AuthRoute);

// Production: Serve frontend static files (only if frontend/dist exists; skip in pure API mode)
if (process.env.NODE_ENV === "production") {
    const frontendPath = path.join(__dirname, "../frontend/dist");
    // Check if path exists to avoid errors in serverless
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

// DB Connection (awaited for startup)
async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_CONN);
        console.log("Database Connection Successful");
    } catch (err) {
        console.error("Database Connection lost", err);
        process.exit(1); // Exit if DB fails (prevents partial startup)
    }
}

// Connect DB before exporting/starting
await connectDB();

// For local dev/Render: Listen if not serverless
if (process.env.VERCEL === undefined) {  // Skip in Vercel serverless
    app.listen(PORT, function() {
        console.log("Server is running on PORT: ", PORT);
    });
}

// Export for Vercel serverless (or other platforms)
export default app;