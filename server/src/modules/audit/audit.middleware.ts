import { Request, Response, NextFunction } from 'express';
import { AuditService } from './audit.service';
import { AuditAction } from './models/audit-log.model';

const auditService = new AuditService();

/**
 * Middleware to log administrative actions.
 * Hooks into the `res.on('finish')` event to log after the request completes.
 * 
 * @param entity The entity being manipulated (e.g. 'Product', 'Category', 'User')
 * @returns Express Middleware
 */
export const auditLog = (entity: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        // We only care about state-changing requests (POST, PUT, PATCH, DELETE)
        // Though sometimes you might want to log a specific GET too.
        if (['GET', 'OPTIONS', 'HEAD'].includes(req.method)) {
            return next();
        }

        const { method, originalUrl, headers, ip } = req;

        // Attempt to determine the action based on HTTP method
        let action: AuditAction | string = AuditAction.OTHER;
        if (method === 'POST') action = AuditAction.CREATE;
        if (method === 'PUT' || method === 'PATCH') action = AuditAction.UPDATE;
        if (method === 'DELETE') action = AuditAction.DELETE;

        // Attach to the 'finish' event to ensure we only log if it was successful (or capture the error)
        res.on('finish', () => {
            // Typically we only want to log successful state changes for the core audit log
            // But logging failures (400, 401, 403, 500) could be useful for security audits.
            // Let's log successes (200, 201, 204) and specific security failures.
            const isSuccess = res.statusCode >= 200 && res.statusCode < 300;

            if (isSuccess && (req as any).user) {
                const adminId = (req as any).user._id.toString();

                // Extract what was changed - avoid logging massive payloads or passwords.
                const details = {
                    endpoint: originalUrl,
                    statusCode: res.statusCode,
                    method,
                    // Don't log passwords or sensitive data from body
                    body: sanitizeBody(req.body),
                    query: req.query,
                    params: req.params
                };

                // Determine Entity ID if possible (e.g., /api/products/:id)
                let entityId: string | undefined = (req.params.id as string) || undefined;

                // Async dispatch, don't await so we don't hold up the response
                auditService.logAction({
                    adminId,
                    action,
                    entity,
                    entityId,
                    details,
                    ipAddress: ip,
                    userAgent: headers['user-agent']
                }).catch(err => {
                    console.error('Failed to write audit log:', err);
                });
            }
        });

        next();
    };
};

// Helper function to remove sensitive fields
function sanitizeBody(body: any): any {
    if (!body) return body;
    const sanitized = { ...body };
    const sensitiveFields = ['password', 'confirmPassword', 'token', 'refreshToken', 'creditCard'];
    for (const field of sensitiveFields) {
        if (sanitized[field] !== undefined) {
            sanitized[field] = '[REDACTED]';
        }
    }
    return sanitized;
}
