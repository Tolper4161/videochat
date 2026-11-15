import { useState } from 'react';
import './Input.css'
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
    value,
    id,
    disabled=false,
    onChange,
    validation,
    error
}: InputProps) => {
    const [currentValue, setCurrentValue] = useState(value || "");

    const handleChange = (value: string) => {
        setCurrentValue(value);

        if (onChange) {
            onChange(value);
        }

        if (validation) {
            const validationResult = validation(value);

            if (error) {
                if (!validationResult.isCorrect) {
                    error(validationResult.message || "Unrecoverable error");
                } else {
                    error("");
                }
            }
        }
    };

    return (
        <input
            type={ type }
            name={ name }
            placeholder={ placeholder }
            value={ currentValue }
            id={ id }
            className="form-line-input"
            onChange={(event) => handleChange(event.target.value)}
            disabled={ disabled }
        />
    );
};

export default Input;
