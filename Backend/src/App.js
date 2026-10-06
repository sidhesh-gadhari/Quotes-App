import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import authRouter from './routes/Auth.routes.js';
import quoteRouter from './routes/Quote.routes.js';
import dashboardRouter from './routes/Dashboard.routes.js';
import settingsRouter from './routes/Settings.routes.js';
import messageRouter from './routes/Message.routes.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// 1. GLOBAL SECURITY LAYER
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false
}));

// 2. DOMAIN REUSE / CROSS-ORIGIN ACCESS MANAGER
const frontendUrl = process.env.FRONTEND_URL?.replace(/\/$/, '');
const allowedOrigins = [
    frontendUrl,
    'https://soulful-scroll.vercel.app',
    'https://quotes-app-woad.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000'
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin like mobile apps or curl requests
        if (!origin) return callback(null, true);
        const normalizedOrigin = origin.replace(/\/$/, '');
        if (
            allowedOrigins.includes(normalizedOrigin) ||
            normalizedOrigin.endsWith('.vercel.app') ||
            process.env.NODE_ENV !== 'production'
        ) {
            callback(null, true);
        } else {
            callback(new Error('Blocked by CORS policy layer.'));
        }
    },
    credentials: true, // Crucial for parsing/sending single HttpOnly cookie states
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// 3. HTTP LOGGING PIPELINE LOGS
if (process.env.NODE_ENV === 'production') {
    app.use(morgan('combined'));
} else {
    app.use(morgan('dev'));
}

// 4. PAYLOAD STRUCTURAL PARSERS & COOKIE MANAGER
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(cookieParser());
app.use('/uploads', express.static(uploadsDir));

// 5. ISOLATED MASTER DATA API HEALTH-CHECK ROUTE
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'UP',
        message: 'API Running safely in operational state.',
        timestamp: new Date().toISOString()
    });
});

// 6. PRODUCTION API ROUTE MOUNT POINTS
// Support both /api/v1 prefix and root prefixes for bulletproof client compatibility
app.use('/api/v1/auth', authRouter);
app.use('/auth', authRouter);

app.use('/api/v1/quotes', quoteRouter);
app.use('/quotes', quoteRouter);

app.use('/api/v1/dashboard', dashboardRouter);
app.use('/dashboard', dashboardRouter);

app.use('/api/v1/settings', settingsRouter);
app.use('/settings', settingsRouter);

app.use('/api/v1/messages', messageRouter);
app.use('/messages', messageRouter);

// 7. 404 CATCH PIPELINE PREPARATION
app.use((req, res, next) => {
    const error = new Error(`Resource context not found - ${req.originalUrl}`);
    res.statusCode = 404;
    next(error);
});

// 8. CENTRALIZED GLOBAL ERROR PROCESSING ENGINE LAYER
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server System Error Interrupt.";
    
    res.status(statusCode).json({
        success: false,
        message: message,
        errors: err.errors || [],
        error: {
            statusCode: statusCode,
            status: statusCode >= 400 && statusCode < 500 ? "fail" : "error",
            ...(process.env.NODE_ENV === "development" && { stack: err.stack })
        }
    });
});

export default app;