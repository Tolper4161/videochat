import { Form, type IFormContent, type IInput } from "../../Form/Form";
import { validateEmail, validatePassword, validateUsername } from "../../LoginForm/LoginFormValidation";
import "./AccountModal.css";

interface AccountModalProps {
    isOpen: boolean;
    closeCallback: () => void;
    initialValues: Record<string, string>;
    error: string;
    isLoading: boolean;
    onSubmit: (values: Record<string, IInput>) => void;
    onValuesChange: (values: Record<string, IInput>) => void;
    isSubmitDisabled: boolean;
}

const AccountModal = ({
    isOpen,
    closeCallback,
    initialValues,
    error,
    isLoading,
    onSubmit,
    onValuesChange,
    isSubmitDisabled
}: AccountModalProps) => {

    const content: IFormContent = [
        {
            label: { text: "Email" },
            input: {
                type: "email",
                name: "email",
                placeholder: "example@email.com",
                id: "email",
                disabled: true,
                validation: (value: string) => validateEmail(value)
            }
        },
        {
            label: { text: "Change Username" },
            input: {
                type: "text",
                name: "username",
                placeholder: "Enter your new username",
                id: "username",
                validation: (value: string) => validateUsername(value)
            }
        },
        {
            label: { text: "Current Password" },
            input: {
                type: "password",
                name: "old_password",
                placeholder: "Enter your current password",
                id: "old_password"
            }
        },
        {
            label: { text: "New Password" },
            input: {
                type: "password",
                name: "new_password",
                placeholder: "Enter your new password",
                id: "new_password",
                validation: (value: string) => {
                    if (!value) return { isCorrect: true };
                    return validatePassword(value);
                }
            }
        }
    ];

    if (!isOpen) return null;

    return (
        <div
            className="account-modal-shadow"
            onClick={closeCallback}
        >
            <div
                className="panel account-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="panel-header">
                    <b className="panel-header__title">
                        Account Settings
                    </b>

                    <button
                        className="btn-icon icon icon-close account-modal__add-btn"
                        onClick={closeCallback}
                    />
                </div>

                {isLoading ? (
                    <div>Loading account...</div>
                ) : (
                    <Form
                        className="account-modal__content"
                        content={content}
                        initialValues={initialValues}
                        submitBtnName="Save Changes"
                        error={error}
                        onSubmit={onSubmit}
                        onValuesChange={onValuesChange}
                        submitDisabled={isSubmitDisabled}
                        
                    />
                )}
            </div>
        </div>
    );
};

export default AccountModal;
