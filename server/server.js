import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import passport from 'passport';

/**
 * LIFEFLOW BACKEND SERVER
 * Core entry point for the Blood Bank Management System API.
 * Handles HTTP requests, Socket.IO realtime events, and authentication.
 */

// Load environment configuration
dotenv.config();

// ROUTE DEFINITIONS
import authRoutes from './routes/auth.js';
import donorRoutes from './routes/donors.js';
import requestRoutes from './routes/requests.js';
import bankRoutes from './routes/banks.js';
import adminRoutes from './routes/admin.js';
import locationRoutes from './routes/locations.js';
import uploadRoutes from './routes/upload.js';
import bloodBankUserRoutes from './routes/bloodBankUser.js';

// MIDDLEWARE & CONFIG
import { errorHandler } from './middleware/errorHandler.js';
import { testConnection } from './config/db.js';
import './config/passport.js';
import { setupSocket } from './socket/index.js';

const app = express();
const httpServer = createServer(app);

// REALTIME ENGINE SETUP (Socket.IO)
// Enables instant notifications for blood requests and donor updates
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true
    }
});

// Broadcast 'io' instance to all express routes
app.set('io', io);

// GLOBAL MIDDLEWARES
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json({ limit: '10mb' })); // Higher limit for avatar uploads
app.use(cookieParser());

// SESSION CONFIGURATION
// Essential for Passport.js OAuth workflows (Google Login)
app.use(session({
    secret: process.env.SESSION_SECRET || 'blood-bank-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours persistence
    }
}));

app.use(passport.initialize());
app.use(passport.session());

// SYSTEM HEALTH MONITOR
app.get('/api/health', (req, res) => {
    res.json({
        status: 'active',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// ROUTE REGISTRATION
app.use('/auth', authRoutes); // Authentication, OTP, and Profile
app.use('/api/donors', donorRoutes); // Donor registry management
app.use('/api/requests', requestRoutes); // Blood request broadcasting
app.use('/api/banks', bankRoutes); // Inventory and Stock tracking
app.use('/api/admin', adminRoutes); // Administrative controls
app.use('/api/locations', locationRoutes); // Regional and Spatial data
app.use('/api/upload', uploadRoutes); // Cloudinary asset handling
app.use('/api/blood-bank-user', bloodBankUserRoutes); // Manager-specific ops

// FINAL ERROR HANDLER (Catches all unhandled exceptions)
app.use(errorHandler);

// INITIALIZE SOCKET EVENTS
setupSocket(io);

// SERVER INITIALIZATION SEQUENCE
const PORT = process.env.PORT || 3001;

const startServer = async () => {
    try {
        // Step 1: Verify Database connectivity
        await testConnection();
        console.log('--- DATABASE SYNC SUCCESSFUL ---');

        // Step 2: Bind to port
        httpServer.listen(PORT, () => {
            console.log(`--- LIFEFLOW BACKEND ACTIVE ON PORT ${PORT} ---`);
            console.log(`--- ENVIRONMENT: ${process.env.NODE_ENV || 'DEVELOPMENT'} ---`);
        });
    } catch (error) {
        console.error('--- CRITICAL SYSTEM STARTUP ERROR ---');
        console.error(error);
        process.exit(1);
    }
};

startServer();
