import { login } from "../../api/auth";
import type { IInput } from "../../components/Form/Form";
import LoginForm from "../../components/LoginForm/LoginForm";
import { useAuthSubmit } from "../../hooks/useAuthSudmit";

interface ILoginContainer {
    className?: string;
    callbackSetIsAuth: (isAuth: boolean) => void;
}

const LoginContainer = ({
    className = "",
    callbackSetIsAuth
}: ILoginContainer) => {
    const { error, execute } = useAuthSubmit({
        callbackSetIsAuth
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
