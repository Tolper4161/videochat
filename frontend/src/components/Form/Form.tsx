import { useEffect, useState } from 'react';
import Button from '../Button/Button';
import Input, { type InputProps } from '../Input/Input';
import './Form.css';

export interface LabelProps {
    text: string
}

export interface IFormLine {
    label: LabelProps,
    input: InputProps
}

export interface IFormContent extends Array<IFormLine> {}

export interface IInput {
    value: string;
    message: string;
}

interface IForm {
    className?: string;
    submitBtnName?: string;
    isLineGrid?: boolean;
    onSubmit?: (values: Record<string, IInput>) => void;
    error?: string;
    content: IFormContent;
    initialValues?: Record<string, string>;
    submitDisabled?: boolean;
    onValuesChange?: (values: Record<string, IInput>) => void;
}

export interface IFormValidationJson {
    isCorrect: boolean;
    message?: string;
    correct?: string;
}

const EMPTY_INITIAL_VALUES: Record<string, string> = {};

const Form = ({
    className="",
    error="",
    submitBtnName,
    isLineGrid=false,
    onSubmit,
    content,
    initialValues = EMPTY_INITIAL_VALUES,
    submitDisabled = false,
    onValuesChange
}: IForm) => {
    const [inputs, setInputs] = useState<Record<string, IInput>>(() => {
        const initialInputs: Record<string, IInput> = {};

        Object.entries(initialValues).forEach(([name, value]) => {
            initialInputs[name] = {
                value,
                message: ""
            };
        });

        return initialInputs;
    });
    
    useEffect(() => {
        setInputs(prev => {
            const updated = { ...prev };
            let hasChanges = false;

            Object.entries(initialValues).forEach(([name, value]) => {
                if (prev[name]?.value !== value) {
                    updated[name] = {
                        value,
                        message: ""
                    };
                    hasChanges = true;
                }
            });

            return hasChanges ? updated : prev;
        });
    }, [initialValues]);

    const handleError = (name: string, message: string) => {
        setInputs(prev => ({
            ...prev,
            [name]: {
                ...prev[name],
                message,
                value: prev[name]?.value ?? ""
            }
        }));
    };

    const handleChange = (name: string, value: string) => {
        const updated = {
            ...inputs,
            [name]: {
                ...inputs[name],
                value,
                message: ""
            }
        };

        setInputs(updated);
        onValuesChange?.(updated);
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const newInputs: Record<string, IInput> = {};
        let isValid = true;

        content.forEach(({ input }) => {
            const value = inputs[input.name]?.value ?? "";
            const validationResult = input.validation?.(value);

            const message = validationResult && !validationResult.isCorrect
                ? validationResult.message || "Invalid value"
                : "";

            if (message) {
                isValid = false;
            }

            newInputs[input.name] = {
                value,
                message
            };
        });

        setInputs(newInputs);

        if (!isValid) {
            return;
        }

        if (onSubmit) onSubmit(newInputs);
    };

    return (
        <form className={`form ${className}`} onSubmit={handleSubmit}>
            <div className="form-line-group">
                {
                    content.map((formLine: IFormLine) => {
                        const { label, input } = formLine;

                        return (
                            <div
                                key={input.id}
                                className={isLineGrid ? "form-line-grid" : "form-line"}
                            >
                                <label
                                    htmlFor={ input.id }
                                    className="form-line-label"
                                >
                                    { label.text }
                                </label>
                                <Input
                                    type={ input.type }
                                    name={ input.name }
                                    placeholder={ input.placeholder }
                                    value={inputs[input.name]?.value ?? ""}
                                    id={ input.id }
                                    onChange={ (value: string) => handleChange(input.name, value) }
                                    validation={ input?.validation }
                                    error={ (message: string) => handleError(input.name, message) }
                                    disabled={ input?.disabled }
                                />
                                <span className="form-line-error">{ inputs[input.name]?.message || "" }</span>
                            </div>
                        );
                    })
                }
                {error && (
                    <span className="color-red form-error">
                        {error}
                    </span>
                )}
            </div>
            {submitBtnName ? (
                <Button
                    className="form__btn"
                    type="submit"
                    disabled={submitDisabled}
                >
                    {submitBtnName}
                </Button>
            ) : ""}
        </form>
    );
};

export { Form };
