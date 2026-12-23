import { toastService } from './toastService';

export const API_BASE_URL = '/api/v1';

export class ApiError extends Error {
    public status: number;
    public errorCode: string;
    public details: any;

    constructor(message: string, status: number, errorCode: string = 'API_ERROR', details: any = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errorCode = errorCode;
        this.details = details;
    }
}

export interface ApiOptions extends RequestInit {
    body?: any;
    requireAuth?: boolean;
    timeoutMs?: number;
    silent?: boolean; // If true, don't show global error toasts
}

/**
 * Enhanced fetch wrapper with robust error handling, timeouts, and network detection.
 */
export async function apiFetch<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { requireAuth = true, headers = {}, body, timeoutMs = 15000, silent = false, ...restOptions } = options;

    if (!navigator.onLine) {
        const err = new ApiError('You are offline. Please check your internet connection.', 0, 'OFFLINE');
        if (!silent) toastService.error(err.message);
        throw err;
    }

    const requestHeaders = new Headers(headers as HeadersInit);
    if (!requestHeaders.has('Content-Type') && !(body instanceof FormData)) {
        requestHeaders.set('Content-Type', 'application/json');
    }

    if (requireAuth) {
        const token = localStorage.getItem('risk_tracker_token');
        if (token) {
            requestHeaders.set('Authorization', `Bearer ${token}`);
        } else {
            console.warn('No authentication token found for protected route:', endpoint);
        }
    }

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);

    const config: RequestInit = {
        ...restOptions,
        headers: requestHeaders,
        signal: controller.signal,
    };

    if (body) {
        config.body = body instanceof FormData ? body : JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        clearTimeout(id);

        if (response.status === 401 && requireAuth) {
            localStorage.removeItem('risk_tracker_token');
            localStorage.removeItem('risk_tracker_session');
            window.location.href = '/login';
            throw new ApiError('Session expired. Please log in again.', 401, 'UNAUTHORIZED');
        }

        const contentType = response.headers.get('content-type');
        const isJson = contentType && contentType.includes('application/json');

        let responseData;
        try {
            responseData = isJson ? await response.json() : await response.text();
        } catch (e) {
            responseData = null;
        }

        if (!response.ok) {
            const errorMsg = isJson && responseData?.message ? responseData.message : 'API request failed';
            const errorCode = isJson && responseData?.errorCode ? responseData.errorCode : `HTTP_${response.status}`;
            const details = isJson && responseData?.details ? responseData.details : null;

            throw new ApiError(errorMsg, response.status, errorCode, details);
        }

        // Auto-unwrap the MVC strict format
        if (isJson && responseData && typeof responseData === 'object' && responseData.data !== undefined) {
            return responseData.data as T;
        }

        return responseData as T;

    } catch (error: any) {
        clearTimeout(id);

        let finalError: ApiError;

        if (error.name === 'AbortError') {
            finalError = new ApiError('Request timed out. Please try again.', 408, 'TIMEOUT');
        } else if (error instanceof ApiError) {
            finalError = error;
        } else {
            finalError = new ApiError(error.message || 'Network connection failed.', 0, 'NETWORK_ERROR');
        }

        if (!silent && finalError.errorCode !== 'UNAUTHORIZED') {
            toastService.error(finalError.message);
        }

        throw finalError;
    }
}

/**
 * Fetch with automatic retry logic for idempotent requests
 */
export async function apiFetchWithRetry<T>(endpoint: string, options: ApiOptions = {}, retries = 2, backoff = 1000): Promise<T> {
    try {
        return await apiFetch<T>(endpoint, { ...options, silent: true }); // Make inner fetches silent
    } catch (error: any) {
        // Retry only on network errors or 5xx server errors
        if (retries > 0 && (error.status === 0 || error.status >= 500 || error.errorCode === 'TIMEOUT')) {
            await new Promise(res => setTimeout(res, backoff));
            return apiFetchWithRetry<T>(endpoint, options, retries - 1, backoff * 2);
        } else {
            if (!options.silent && error.errorCode !== 'UNAUTHORIZED') {
                toastService.error(error.message);
            }
            throw error;
        }
    }
}
