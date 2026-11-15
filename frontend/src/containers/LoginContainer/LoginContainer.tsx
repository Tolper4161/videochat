import { useState } from "react";
import { login } from "../../api/auth";
import type { IInput } from "../../components/Form/Form";
import LoginForm from "../../components/LoginForm/LoginForm";
import { ApiError } from "../../api/client";
import { useNavigate } from "react-router-dom";

interface ILoginContainer {
    className?: string;
    callbackSetIsAuth: (isAuth: boolean) => void;
}

const LoginContainer = ({
    className="",
    callbackSetIsAuth
}: ILoginContainer) => {
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (values: Record<string, IInput>) => {
        const { email, password } = values;

        if (!email?.value || !password?.value) return;
        if (email.message || password.message) return;

        setError("");

        try {
            const response = await login({
                email: email.value,
                password: password.value
            });

            console.log("Login response:", response);

            callbackSetIsAuth(true);
            console.log("Auth state updated");

            navigate("/dashboard");
            console.log("Navigation called");

        } catch (error) {
            console.error("Login exception:", error);

            if (error instanceof ApiError) {
                setError(error.data.error.message);
            } else {
                setError("Unexpected error");
            }
        }
    };

    return (
        <LoginForm
            className={className}
            onSubmit={handleSubmit}
            error={error}
        />
    );
};

export default LoginContainer;
