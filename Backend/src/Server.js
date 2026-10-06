import dotenv from 'dotenv';
dotenv.config({ quiet: true });

import app from './App.js';
import { connectDatabase } from './config/Db.js';

// 1. UNCAUGHT EXCEPTION BOUNDARY GUARD
// Catches synchronous programming faults before they compromise process integrity
process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION SYSTEM EMERGENCY CRASH -> Purging server layer...');
    console.error(err.name, err.message, err.stack);
    process.exit(1);
});

// 2. CONNECT STORAGE ARCHITECTURE
connectDatabase();

import { Server } from 'socket.io';

// 3. ESTABLISH HTTP SOCKET LISTENER
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` SERVER OPERATIONAL RUNNING ON PORT: ${PORT}`);
    console.log(` ACTIVE PROFILE CONFIGURATION TARGET: ${process.env.NODE_ENV || 'development'}`);
    console.log(`====================================================`);
});

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            const normalizedOrigin = origin.replace(/\/$/, '');
            if (
                normalizedOrigin === (process.env.FRONTEND_URL?.replace(/\/$/, '')) ||
                normalizedOrigin.endsWith('.vercel.app') ||
                normalizedOrigin.includes('localhost') ||
                process.env.NODE_ENV !== 'production'
            ) {
                callback(null, true);
            } else {
                callback(new Error('Blocked by CORS policy layer.'));
            }
        },
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true
    }
});

app.set('socketio', io);

io.on('connection', (socket) => {
    // User joins their unique room
    socket.on('join', (userId) => {
        socket.join(userId);
    });

    // Real-time message exchange
    socket.on('send_message', (data) => {
        const { id, senderId, receiverId, text, timestamp, quote, reactions } = data;
        io.to(receiverId).emit('receive_message', {
            id: id || Date.now().toString(),
            senderId,
            sender: 'them',
            text,
            timestamp,
            quote,
            reactions: reactions || []
        });
    });

    socket.on('disconnect', () => {
        // Graceful cleanup
    });
});

// 4. UNHANDLED ASYNCHRONOUS PROMISE REJECTION WRAPPER
// Catches unhandled promise bugs and safely tears down the runtime process
process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION DETECTED -> Triggering structured teardown...');
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});

// 5. SYSTEM GRACEFUL SHUTDOWN SIGNAL MANAGEMENT
// Standardized process lifecycle handles to prevent active database pool corruption
const handleGracefulShutdown = (signal) => {
    console.log(`Received ${signal}. Gracefully decommissioning system processing loops...`);
    server.close(() => {
        console.log('HTTP network pools fully released.');
        // Mongoose closes down automatically when Node unbinds the master process loop
        process.exit(0);
    });
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));