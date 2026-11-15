import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { register } from "../../api/auth";
import type { IInput } from "../../components/Form/Form";
import RegisterForm from "../../components/RegisterForm/RegisterForm";
import { ApiError } from "../../api/client";

interface IRegisterContainer {
    className?: string;
    callbackSetIsAuth: (isAuth: boolean) => void;
}

const RegisterContainer = ({
    className = "",
    callbackSetIsAuth
}: IRegisterContainer) => {
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (values: Record<string, IInput>) => {
        const { email, username, password } = values;

        if (!email?.value || !username?.value || !password?.value) return;
        if (email.message || username.message || password.message) return;

        setError("");

        try {
            await register({
                email: email.value,
                username: username.value,
                password: password.value
            });

            callbackSetIsAuth(true);
            navigate("/dashboard");
        } catch (error) {
            if (error instanceof ApiError) {
                setError(error.data.error.message);
            } else {
                setError("Unexpected error");
            }
        }
    };

    return (
        <RegisterForm
            className={className}
            onSubmit={handleSubmit}
            error={error}
        />
    );
};

export default RegisterContainer;
