import { login } from "../../api/auth";
import type { IInput } from "../../components/Form/Form";
import LoginForm from "../../components/LoginForm/LoginForm";
import { useAuthSubmit } from "../../hooks/useAuthSudmit";

interface ILoginContainer {
    className?: string;
    callbackSetIsAuth: (isAuth: boolean) => void;
    callbackSetUsername: (username: string) => void;
}

const LoginContainer = ({
    className = "",
    callbackSetIsAuth,
    callbackSetUsername
}: ILoginContainer) => {
    const { error, execute } = useAuthSubmit({
        callbackSetIsAuth,
        callbackSetUsername
    });

    const handleSubmit = async (
        values: Record<string, IInput>
    ) => {
        const { email, password } = values;

        if (!email?.value || !password?.value) return;
        if (email.message || password.message) return;

        await execute(() => login({
            email: email.value,
            password: password.value
        }));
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
