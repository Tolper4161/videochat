import type { IFormValidationJson } from "../Form/Form";

export function validateEmail(value: string): IFormValidationJson {
    if (!value.length) {
        return ({
            isCorrect: false,
            message: "Email is required" 
        });
    }

    if ((value.match(/@/g) || []).length !== 1) {
        return ({
            isCorrect: false,
            message: "Email must contain \"@\" symbol" 
        });
    }

    if (value.includes(" ")) {
        return ({
            isCorrect: false,
            message: "Email must not contain any spaces" 
        });
    }

    if (!/.+@.+\..+/.test(value)) {
        return ({
            isCorrect: false,
            message: "Email must match the template \"email@example.com\"" 
        });
    }

    return { isCorrect: true };
}

export function validateUsername(value: string): IFormValidationJson {
    if (!value.length) {
        return ({
            isCorrect: false,
            message: "Username is required" 
        });
    }

    return { isCorrect: true };
}

export function validatePassword(value: string): IFormValidationJson {
    if (!value.length) {
        return ({
            isCorrect: false,
            message: "Password is required" 
        });
    }

    if (value.length < 8) {
        return ({
            isCorrect: false,
            message: "The password must be at least 8 characters" 
        });
    }

    return { isCorrect: true };
}

export function validateConfirmPassword(value: string, correct: string): IFormValidationJson {
    if (!value.length) {
        return ({
            isCorrect: false,
            message: "Password confirmation is required" 
        });
    }

    if (value === correct) {
        return ({
            isCorrect: false,
            message: "Passwords must match" 
        });
    }

    return { isCorrect: true };
}
