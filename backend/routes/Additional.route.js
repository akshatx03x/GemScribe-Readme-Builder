import express from "express";
const router = express.Router();

// Example route
router.get("/", (req, res) => {
    res.send("Hello from Additional Route!");
});

export default router;
