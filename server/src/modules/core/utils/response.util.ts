
export class ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
    statusCode: number;

    constructor(statusCode: number, message: string, data?: T) {
        this.statusCode = statusCode;
        this.success = statusCode < 400;
        this.message = message;
        this.data = data;
    }

    static success<T>(message: string, data?: T, statusCode = 200): ApiResponse<T> {
        return new ApiResponse(statusCode, message, data);
    }

    static created<T>(message: string, data?: T): ApiResponse<T> {
        return new ApiResponse(201, message, data);
    }

    static noContent(message: string): ApiResponse<null> {
        return new ApiResponse(204, message);
    }
}
