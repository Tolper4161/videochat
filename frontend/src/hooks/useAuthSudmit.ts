
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getErrorMessage } from "../utils/handleApiError";

interface UseAuthSubmitProps {
    callbackSetIsAuth: (isAuth: boolean) => void;
}

export const useAuthSubmit = ({
    callbackSetIsAuth
}: UseAuthSubmitProps) => {
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const execute = async (
        request: () => Promise<unknown>
    ) => {
        setError("");

        try {
            await request();

            callbackSetIsAuth(true);
            navigate("/dashboard");

        } catch (error) {
            setError(getErrorMessage(error));
        }
    };

    return {
        error,
        execute
    };
};
