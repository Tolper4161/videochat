import { useEffect, useState, useMemo } from "react";
import AccountModal from "../../components/Account/AccountModal/AccountModal";
import {
    account,
    editPassword,
    editUsername,
    type IUser
} from "../../api/auth";
import type { IInput } from "../../components/Form/Form";
import {
    validatePassword,
    validateUsername
} from "../../components/LoginForm/LoginFormValidation";
import { getErrorMessage } from "../../utils/handleApiError";

interface AccountModalContainerProps {
    isOpen: boolean;
    closeCallback: () => void;
    setUsername: (newUsername: string) => void;
}

const AccountModalContainer = ({
    isOpen,
    closeCallback,
    setUsername
}: AccountModalContainerProps) => {
    const [user, setUser] = useState<IUser | null>(null);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const [formValues, setFormValues] =
        useState<Record<string, IInput>>({});

    useEffect(() => {
        if (!isOpen) return;

        let isActive = true;

        const fetchAccount = async () => {
            setIsLoading(true);
            setError("");
            setUser(null);
            setFormValues({});

            try {
                const response = await account();

                if (isActive) {
                    setUser(response);
                }
            } catch (error) {
                if (isActive) {
                    setError(getErrorMessage(error, "Failed to load account"));
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };

        fetchAccount();

        return () => {
            isActive = false;
        };
    }, [isOpen]);

    const handleValuesChange = (
        values: Record<string, IInput>
    ) => {
        setFormValues(values);
    };

    const username = formValues.username?.value ?? user?.username ?? "";
    const oldPassword = formValues.old_password?.value ?? "";
    const newPassword = formValues.new_password?.value ?? "";

    const usernameChanged =
        !!user && username.trim() !== user.username;

    const passwordChanged = newPassword.length > 0;

    const isSubmitDisabled = (() => {
        if (!user || isLoading || isSaving) return true;

        if (!usernameChanged && !passwordChanged) {
            return true;
        }

        if (
            usernameChanged &&
            !validateUsername(username).isCorrect
        ) {
            return true;
        }

        if (
            passwordChanged &&
            !validatePassword(newPassword).isCorrect
        ) {
            return true;
        }

        if (passwordChanged && !oldPassword.trim()) {
            return true;
        }

        return false;
    })();

    const handleSubmit = async (
        values: Record<string, IInput>
    ) => {
        if (!user || isSubmitDisabled || isSaving) return;

        const username = values.username?.value ?? user.username;
        const oldPassword = values.old_password?.value ?? "";
        const newPassword = values.new_password?.value ?? "";

        setError("");
        setIsSaving(true);

        try {
            if (username.trim() !== user.username) {
                const new_username = username.trim();
                setUsername(new_username);
                await editUsername(new_username);
            }

            if (newPassword) {
                await editPassword(oldPassword, newPassword);
            }

            const updatedUser = await account();

            setUser(updatedUser);

            closeCallback();

        } catch (error) {
            try {
                const updatedUser = await account();
                setUser(updatedUser);
            } catch {
                // Не перезаписываем основную ошибку
            }

            setError(getErrorMessage(error));

        } finally {
            setIsSaving(false);
        }
    };

    const initialValues = useMemo(() => ({
        email: user?.email ?? "",
        username: user?.username ?? "",
        old_password: "",
        new_password: ""
    }), [user]);

    return (
        <AccountModal
            isOpen={isOpen}
            closeCallback={closeCallback}
            initialValues={initialValues}
            error={error}
            isLoading={isLoading}
            isSubmitDisabled={isSubmitDisabled}
            onSubmit={handleSubmit}
            onValuesChange={handleValuesChange}
        />
    );
};

export default AccountModalContainer;
