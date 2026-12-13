import { register } from "../../api/auth";
import type { IInput } from "../../components/Form/Form";
import RegisterForm from "../../components/RegisterForm/RegisterForm";
import { useAuthSubmit } from "../../hooks/useAuthSudmit";

interface IRegisterContainer {
    className?: string;
    callbackSetIsAuth: (isAuth: boolean) => void;
    callbackSetUsername: (username: string) => void;
}

const RegisterContainer = ({
    className = "",
    callbackSetIsAuth,
    callbackSetUsername
}: IRegisterContainer) => {
    const { error, execute } = useAuthSubmit({
        callbackSetIsAuth,
        callbackSetUsername
    });

    const handleSubmit = async (
        values: Record<string, IInput>
    ) => {
        const { email, username, password } = values;

        if (!email?.value || !username?.value || !password?.value) return;
        if (email.message || username.message || password.message) return;

        await execute(() => register({
            email: email.value,
            username: username.value,
            password: password.value
        }));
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
