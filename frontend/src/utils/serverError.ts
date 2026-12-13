let onServerError: (() => void) | null = null;

export const setServerErrorHandler = (handler: (() => void) | null) => {
    onServerError = handler;
};

export const triggerServerError = () => {
    onServerError?.();
};
