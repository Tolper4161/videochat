import { Form, type IFormContent, type IInput } from '../Form/Form';
import { validateEmail, validatePassword, validateUsername } from '../LoginForm/LoginFormValidation';

interface IRegisterForm {
    className?: string;
    error?: string;
    onSubmit: (values: Record<string, IInput>) => void;
}

const RegisterForm = ({
    className="", 
    error="",
    onSubmit
}: IRegisterForm) => {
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
            label: { text: "Username" },
            input: {
                type: "text",
                name: "username",
                placeholder: "User123",
                id: "username",
                validation: (value: string) => validateUsername(value)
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
    
    return <Form
        className={className}
        onSubmit={onSubmit}
        error={error}
        content={content}
        submitBtnName="Sign Up"
    />;
};

export default RegisterForm;
