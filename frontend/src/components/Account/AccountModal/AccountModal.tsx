import { Form, type IFormContent } from "../../Form/Form";
import { validateEmail, validatePassword, validateUsername } from "../../LoginForm/LoginFormValidation";
import "./AccountModal.css";

interface AccountModalProps {
    isOpen: boolean;
    closeCallback: () => void;
}

const AccountModal = ({
    isOpen,
    closeCallback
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
            label: { text: "Change Password" },
            input: {
                type: "password",
                name: "password",
                placeholder: "Enter your new password",
                id: "password",
                validation: (value: string) => validatePassword(value)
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

                <Form
                    className="account-modal__content"
                    content={content}
                    submitBtnName="Save Changes"
                />
            </div>
        </div>
    );
};

export default AccountModal;
