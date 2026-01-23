import express from 'express';
import mongoose from 'mongoose';
import 'dotenv/config';
import cors from 'cors';
import admin from "firebase-admin";

// Route imports
import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import visitorRoutes from './routes/visitorRoutes.js';

const server = express();
const PORT = process.env.PORT || 3000;

// Firebase Admin initialization using environment variables
const serviceAccount = {
    type: "service_account",
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: "https://accounts.google.com/o/oauth2/auth",
    token_uri: "https://oauth2.googleapis.com/token",
    auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
    client_x509_cert_url: process.env.FIREBASE_CERT_URL
};

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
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

// Public Health Check / Status endpoint (No CORS restrictions, No rate limit)
// Use this for UptimeRobot or any monitoring service
server.get('/status', (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({ 
        status: 'ok',
        message: 'CheeseTalk API is running',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Also allow OPTIONS for the status endpoint
server.options('/status', (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.status(200).end();
});

// Routes
server.use('/api', authRoutes);
server.use('/api', uploadRoutes);
server.use('/api', blogRoutes);
server.use('/api', visitorRoutes);

// Health check route (legacy)
server.get('/health', (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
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
