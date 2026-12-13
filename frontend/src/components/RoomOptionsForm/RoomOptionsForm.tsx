import { useEffect, useMemo, useState } from 'react';

import { Form, type IFormContent, type IInput } from '../Form/Form';
import { validateRoomTitle } from './RoomOptionsValidation';

import { editMyRoom, type IRoom } from '../../api/room';

interface IRoomOptionsForm {
    className?: string;
    myRoom: IRoom | null;
    onRoomUpdated: (updatedRoom: IRoom) => void;
}

const RoomOptionsForm = ({
    className = "",
    myRoom,
    onRoomUpdated
}: IRoomOptionsForm) => {

    const [values, setValues] = useState<Record<string, IInput>>({});
    const [requestError, setRequestError] = useState("");

    const content: IFormContent = [
        {
            label: { text: "Title" },
            input: {
                type: "text",
                name: "title",
                placeholder: "Room Title",
                id: "title",
                validation: validateRoomTitle
            }
        },
        {
            label: { text: "Link" },
            input: {
                type: "text",
                name: "link",
                placeholder: "https://videochat.com/...",
                id: "link",
                disabled: true
            }
        }
    ];

    // Не создаём новый объект initialValues при каждом рендере.
    const initialValues = useMemo(() => ({
        title: myRoom?.title ?? "",
        link: myRoom?.id
            ? `http://127.0.0.1:5173/dashboard?room-connection=${myRoom.id}`
            : ""
    }), [myRoom?.id, myRoom?.title]);

    // Debounce: запрос отправляется через 2 секунды после последнего изменения.
    useEffect(() => {
        if (!myRoom) return;

        const title = values.title?.value ?? "";
        const trimmedTitle = title.trim();

        // Пустое название или не пройдена валидация.
        if (!trimmedTitle.length || !validateRoomTitle(title).isCorrect) {
            return;
        }

        // Название не изменилось.
        if (trimmedTitle === myRoom.title) {
            return;
        }

        const timeoutId = setTimeout(async () => {
            try {
                setRequestError("");

                const updatedRoom = await editMyRoom(trimmedTitle);

                onRoomUpdated(updatedRoom);
            } catch (error) {
                console.error(error);
                setRequestError("Failed to update room title");
            }
        }, 2000);

        return () => clearTimeout(timeoutId);

    }, [values, myRoom, onRoomUpdated]);

    const handleValuesChange = (newValues: Record<string, IInput>) => {
        setValues(newValues);
        setRequestError("");
    };

    return (
        <Form
            className={className}
            isLineGrid={true}
            content={content}
            initialValues={initialValues}
            onValuesChange={handleValuesChange}
            error={requestError}
        />
    );
};

export default RoomOptionsForm;
