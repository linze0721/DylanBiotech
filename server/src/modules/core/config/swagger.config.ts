
import swaggerJsdoc from 'swagger-jsdoc';
import { PORT } from './env.config';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'DylanBiotech API Documentation',
            version: '1.0.0',
            description: 'API documentation for the DylanBiotech e-commerce platform.',
            contact: {
                name: 'API Support',
                email: 'support@dylanbiotech.com',
            },
        },
        servers: [
            {
                url: `http://localhost:${PORT}/api/v1`,
                description: 'Development Server',
            },
            {
                url: 'https://api.dylanbiotech.com/api/v1',
                description: 'Production Server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    // Paths to files containing OpenAPI definitions
    apis: ['./src/modules/**/*.routes.ts', './src/modules/**/*.model.ts'],
};

export const specs = swaggerJsdoc(options);
