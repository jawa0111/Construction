import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import supassignRouter from './routes/supassignRoute.js';
import suprouter from './routes/supregisterRoute.js';
import siteRouter from './routes/siteRoute.js';
import reportRouter from './routes/reportRoute.js';
import adminRouter from './routes/adminRoute.js';
import workforceRouter from './routes/workforceRoute.js';
import materialRouter from './routes/materialRoute.js';
import supervisorProfileRouter from './routes/supervisorProfileRoute.js';
import contactRouter from './routes/contactRoute.js';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { validateEnvironment, getConfig } from './config/env.js';
import { isTokenBlacklisted } from './utils/tokenBlacklist.js';
import cors from 'cors';
// Load environment variables
dotenv.config();

// Validate environment configuration
validateEnvironment();
const config = getConfig();

let app = express();

// Add CORS middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(bodyParser.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Skip token verification for material routes
app.use((req, res, next) => {
    if (req.path.startsWith('/api/material')) {
        return next();
    }
    
    let token = req.header('authorization');
    if (token != null) {
        token = token.replace('Bearer ', '');
        if (isTokenBlacklisted(token)) {
            return res.status(401).json({ message: 'Token has been revoked. Please login again.' });
        }
        jwt.verify(token, config.jwtSecret, (err, decoded) => {
            if (!err) {
                req.user = decoded;
            }
        });
    }
    next();
});

// Database connection
mongoose.connect(config.mongoUri);
let connection = mongoose.connection;
connection.once('open', () => {
    console.log("MongoDB connection established successfully");
});

connection.on('error', (err) => {
    console.error("MongoDB connection error:", err);
});

app.use("/api/supassign", supassignRouter);
app.use("/api/supRegister", suprouter);
app.use("/api/siteRegister", siteRouter);
app.use("/api/report", reportRouter);
app.use("/api/admin", adminRouter);
app.use("/api/workforce", workforceRouter);
app.use("/api/material", materialRouter);
app.use("/api/supervisor-profiles", supervisorProfileRouter);
app.use("/api/contact", contactRouter);

// Test routes
app.get('/api/test', (req, res) => {
    console.log('Test route hit!');
    res.json({ message: 'Backend is working!' });
});

// Direct test endpoint for material assignment
app.post('/api/material/test', (req, res) => {
    console.log('Material test endpoint hit!', req.body);
    res.json({ success: true, message: 'Material test endpoint works!', data: req.body });
});

app.listen(config.port, () => {
    console.log(` Server is running on port ${config.port}`);
    console.log(` Environment: ${config.nodeEnv}`);
    console.log(` Database: Connected to MongoDB`);
});