import type { IFormValidationJson } from "../Form/Form";

export function validateRoomTitle(value: string): IFormValidationJson {
    const title = value.trim();

    if (!title.length) {
        return {
            isCorrect: false,
            message: "Room title is required"
        };
    }

    if (title.length < 8) {
        return {
            isCorrect: false,
            message: "Room title must be at least 8 characters"
        };
    }

    return { isCorrect: true };
}
