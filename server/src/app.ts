// Core dependencies
import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import path from 'path';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';

// Sentry Error Tracking & APM
import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

Sentry.init({
    dsn: process.env.SENTRY_DSN || '',
    integrations: [
        nodeProfilingIntegration(),
    ],
    tracesSampleRate: 1.0,
    profilesSampleRate: 1.0,
});

// Configuration & Utils
import { FRONTEND_URL, CORS_ORIGINS, NODE_ENV } from './modules/core/config/env.config';
import logger from './modules/core/utils/logger';
import { specs } from './modules/core/config/swagger.config';
import { errorHandler, notFound } from './modules/core/middleware/error.middleware';
import { sanitize } from './modules/core/middleware/validation.middleware';
import apiRoutes from './modules/core/routes/index';

const app: Express = express();

// Trust Proxy (Required for Rate Limiting behind Load Balancers/Reverse Proxies)
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet());

// Global Rate Limiting - Should be applied early to save resources
app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 1000,
        message: {
            success: false,
            message: 'Too many requests from this IP, please try again later.'
        },
        standardHeaders: true,
        legacyHeaders: false,
    })
);

// CORS Configuration
const allowedOrigins = CORS_ORIGINS.split(',').map(origin => origin.trim());
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}));

app.use(cookieParser());
app.use(compression());
app.use(express.json({
    limit: '10kb',
    type: (req) => {
        const request = req as express.Request;
        return !request.originalUrl.startsWith('/api/v1/payment/webhook') && request.is('application/json') !== false;
    }
}));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Sanitize inputs (Mongo & XSS)
// app.use(mongoSanitize()); // FIXME: Incompatible with Express 5 (req.query is read-only)
app.use(sanitize);

// Logger Middleware
const morganFormat = NODE_ENV === 'development' ? 'dev' : 'combined';
app.use(morgan(morganFormat, {
    stream: {
        write: (message) => logger.http(message.trim()),
    },
}));

// Rate Limiting
app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 1000,
        message: {
            success: false,
            message: 'Too many requests from this IP, please try again later.'
        },
        standardHeaders: true,
        legacyHeaders: false,
    })
);

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// API Routes
app.use('/api/v1', apiRoutes);

// Root Route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: '✅ Server is running!',
        environment: NODE_ENV,
        timestamp: new Date().toISOString()
    });
});

// Sentry Error Handler MUST be the first error handler
Sentry.setupExpressErrorHandler(app);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
