import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getErrorMessage } from "../utils/handleApiError";
import type { IUser } from "../api/auth";

interface UseAuthSubmitProps {
    callbackSetIsAuth: (isAuth: boolean) => void;
    callbackSetUsername: (username: string) => void;
}

export const useAuthSubmit = ({
    callbackSetIsAuth,
    callbackSetUsername
}: UseAuthSubmitProps) => {
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const location = useLocation();

    const execute = async (
        request: () => Promise<unknown>
    ) => {
        setError("");

        try {
            const user = await request() as IUser;

            callbackSetUsername(user.username);
            callbackSetIsAuth(true);

            const from = location.state?.from;
            
            navigate(
                from
                    ? `${from.pathname}${from.search}${from.hash}`
                    : "/dashboard",
                { replace: true }
            );

        } catch (error) {
            console.error('[AUTH] ошибка авторизации:', error);
            setError(getErrorMessage(error));
        }
    };

    return {
        error,
        execute
    };
};
