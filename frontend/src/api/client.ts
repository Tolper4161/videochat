import { triggerServerError } from "../utils/serverError";

interface IErrorData {
    error: {
		code: string;
		message: string;
	};
}

const API_URL = import.meta.env.VITE_API_URL;

function getCSRFToken(): string | null {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("csrftoken="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : null;
}

export class ApiError extends Error {
    public status: number;
    public data: IErrorData;

    constructor(status: number, data: IErrorData) {
        super(data.error.message);

        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

async function fetchCSRFToken(): Promise<void> {
    await fetch(`${API_URL}/api/csrf`, {
        method: "GET",
        credentials: "include"
    });
}


export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const method = (options.method || "GET").toUpperCase();

    if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
        if (!getCSRFToken()) {
            await fetchCSRFToken();
        }
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
            ...(getCSRFToken()
                ? { "X-CSRFToken": getCSRFToken()! }
                : {})
        }
    });

    if (response.status === 500) {
        triggerServerError();
        throw new Error("Internal Server Error");
    }

    if (!response.ok) {
        const data: IErrorData = await response.json();
        throw new ApiError(response.status, data);
    }

    const text = await response.text();

    if (!text) {
        return undefined as T;
    }

    return JSON.parse(text);
}