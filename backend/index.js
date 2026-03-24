require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectDB } = require("./config/db")
const http = require("http");
const { Server } = require("socket.io");
const authRoutes = require("./routes/auth.routes");
const requestRoutes = require("./routes/requests.routes");
const notificationRoutes = require("./routes/notifications.routes");
const analyticsRoutes = require("./routes/analytics.routes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true,
    },
});

// Make io accessible in routes via req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

console.log(process.env.MONGO_URL);

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }))

app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/analytics", analyticsRoutes);

app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() })
})

require("./socket/socketHandler")(io);

app.use((err, req, res, next) => {
    console.error('Error:', err.message)
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
    })
})

async function startServer() {
    try {
        await connectDB();
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`✅ Server running on port ${PORT}`)
        })
    } catch (err) {
        console.log('❌ Failed to start:', err.message)
        process.exit(1)
    }
}

startServer();