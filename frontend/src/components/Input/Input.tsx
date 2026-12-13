import './Input.css';
import type { IFormValidationJson } from '../Form/Form';

export interface InputProps {
    type: string;
    name: string;
    placeholder: string;
    value?: string;
    id: string;
    disabled?: boolean;
    onChange?: (value: string) => void;
    validation?: (...args: any[]) => IFormValidationJson;
    error?: (message: string) => void;
}

const Input = ({
    type,
    name,
    placeholder,
    value = "",
    id,
    disabled = false,
    onChange,
    validation,
    error
}: InputProps) => {

    const handleChange = (newValue: string) => {
        onChange?.(newValue);

        if (validation) {
            const result = validation(newValue);

            error?.(
                result.isCorrect
                    ? ""
                    : result.message || "Unrecoverable error"
            );
        }
    };

    return (
        <input
            type={type}
            name={name}
            placeholder={placeholder}
            value={value}
            id={id}
            className="form-line-input"
            onChange={(event) => handleChange(event.target.value)}
            disabled={disabled}
        />
    );
};

export default Input;
