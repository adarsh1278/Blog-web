import express from 'express';
import mongoose from 'mongoose';
import 'dotenv/config';
import cors from 'cors';
import admin from "firebase-admin";
import serviceAccountKey from "./react-js-blog-website-yt-firebase-adminsdk-qmx1b-59ebae4882.json" with { type: "json" };

// Route imports
import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import blogRoutes from './routes/blogRoutes.js';

const server = express();
const PORT = 3000;

// Firebase Admin initialization
admin.initializeApp({
    credential: admin.credential.cert(serviceAccountKey)
});

// Middleware
server.use(express.json());

// CORS Configuration - Allow multiple origins
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5137',
    'http://localhost:3000',
    'https://blog-web-black-nine.vercel.app'
];

server.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Database connection
mongoose.connect(process.env.DB_LOCATION, {
    autoIndex: true
})
.then(() => {
    console.log("✅ Database Connected Successfully");
})
.catch((err) => {
    console.error("❌ Database Connection Error:", err);
});

// Routes
server.use('/api', authRoutes);
server.use('/api', uploadRoutes);
server.use('/api', blogRoutes);

// Health check route
server.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Global Error Handler
server.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Something went wrong";
    
    return res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// 404 Handler
server.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
