import swaggerJSDoc from 'swagger-jsdoc';
import path from 'node:path';

const options: swaggerJSDoc.Options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'Online Learning Platform Authentication API',
            version: '1.0.0',
            description:
                'Authentication, user management, and health-check endpoints.',
        },
        servers: [{ url: '/', description: 'Current server' }],
        tags: [
            { name: 'Authentication', description: 'Register and sign in' },
            { name: 'Users', description: 'Authenticated user management' },
            { name: 'Health', description: 'Service health checks' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                User: {
                    type: 'object',
                    required: [
                        'id',
                        'firstname',
                        'lastname',
                        'email',
                        'hash',
                        'role',
                        'createdAt',
                        'updatedAt',
                    ],
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        firstname: { type: 'string' },
                        lastname: { type: 'string' },
                        email: { type: 'string', format: 'email' },
                        hash: {
                            type: 'string',
                            description:
                                'Sensitive password hash currently included in user responses.',
                        },
                        role: {
                            type: 'string',
                            enum: ['ADMIN', 'STUDENT', 'INSTRUCTOR'],
                        },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                Credentials: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email' },
                        password: {
                            type: 'string',
                            format: 'password',
                            minLength: 8,
                        },
                    },
                },
                Registration: {
                    allOf: [
                        { $ref: '#/components/schemas/Credentials' },
                        {
                            type: 'object',
                            required: ['firstname', 'lastname'],
                            properties: {
                                firstname: { type: 'string' },
                                lastname: { type: 'string' },
                                role: {
                                    type: 'string',
                                    enum: ['student', 'admin', 'instructor'],
                                    description:
                                        'Optional; defaults to student.',
                                },
                            },
                        },
                    ],
                },
                AuthResponse: {
                    type: 'object',
                    required: ['user', 'token'],
                    properties: {
                        user: { $ref: '#/components/schemas/User' },
                        token: { type: 'string' },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    required: ['errcode', 'message'],
                    properties: {
                        errcode: { type: 'string' },
                        message: { type: 'string' },
                    },
                },
                ValidationErrorResponse: {
                    type: 'object',
                    required: ['errcode', 'message'],
                    properties: {
                        errcode: { type: 'string', example: 'BAD_REQUEST' },
                        message: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    type: { type: 'string' },
                                    value: {},
                                    msg: { type: 'string' },
                                    path: { type: 'string' },
                                    location: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                HealthResponse: {
                    type: 'object',
                    required: ['uptime', 'message', 'timestamp'],
                    properties: {
                        uptime: { type: 'number' },
                        message: { type: 'string', example: 'OK' },
                        timestamp: { type: 'integer', format: 'int64' },
                        db: { type: 'boolean' },
                    },
                },
            },
        },
    },
    apis: [path.join(__dirname, '..', 'routes', '*.{ts,js}')],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
