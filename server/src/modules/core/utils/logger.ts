
import winston from 'winston';
import path from 'path';

// Define levels
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};

// Define colors (for console)
const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'white',
};

// Link colors to winston
winston.addColors(colors);

// Custom format for JSON logging (Production)
const jsonFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
    winston.format.json()
);

// Custom format for Console logging (Development)
const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
    winston.format.colorize({ all: true }),
    winston.format.printf(
        (info) => `${info.timestamp} ${info.level}: ${info.message} ${info.metadata ? JSON.stringify(info.metadata) : ''}`
    )
);

// Transports
const transports = [
    // Console Transport
    new winston.transports.Console({
        format: process.env.NODE_ENV === 'development' ? consoleFormat : jsonFormat,
    }),

    // File Transport (for errors)
    new winston.transports.File({
        filename: path.join(__dirname, '../../../../logs/error.log'),
        level: 'error',
        format: winston.format.uncolorize(), // No colors in file logs
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    }),

    // File Transport (for all logs)
    new winston.transports.File({
        filename: path.join(__dirname, '../../../../logs/all.log'),
        format: winston.format.uncolorize(),
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    }),
];

const logger = winston.createLogger({
    level: process.env.NODE_ENV === 'development' ? 'debug' : 'warn',
    levels,
    transports,
});

export default logger;
