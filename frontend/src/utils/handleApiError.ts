import { ApiError } from "../api/client";

export const getErrorMessage = (
    error: unknown,
    fallback = "Unexpected error"
): string => {
    if (error instanceof ApiError) {
        return error.message;
    }

    return fallback;
};
