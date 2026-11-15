import { Form, type IFormContent, type IInput } from '../Form/Form.tsx';
import { validateEmail, validatePassword } from './LoginFormValidation.ts';

interface ILoginForm {
    className?: string;
    error?: string;
    onSubmit: (values: Record<string, IInput>) => void;
}

const LoginForm = ({
    className="",
    error="",
    onSubmit
}: ILoginForm) => {
    const content: IFormContent = [
        {
            label: { text: "Email" },
            input: {
                type: "email",
                name: "email",
                placeholder: "example@email.com",
                id: "email",
                validation: (value: string) => validateEmail(value)
            }
        },
        {
            label: { text: "Password" },
            input: {
                type: "password",
                name: "password",
                placeholder: "Enter your password",
                id: "password",
                validation: (value: string) => validatePassword(value)
            }
        }
    ];

    return (
        <Form
            className={ className }
            error={error}
            submitBtnName="Sign In"
            onSubmit={(values: Record<string, IInput>) => onSubmit(values)}
            content={ content }
        />
    );
};

export default LoginForm;
