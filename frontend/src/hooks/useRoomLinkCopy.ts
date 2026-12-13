import { useCallback, useEffect, useRef, useState } from 'react';
import { copyRoomLink } from '../utils/room';

export const useRoomLinkCopy = () => {
    const [isCopied, setIsCopied] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const copyLink = useCallback(async (roomId: string | null | undefined) => {
        if (!roomId) return;

        try {
            await copyRoomLink(roomId);

            setIsCopied(true);

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                setIsCopied(false);
                timeoutRef.current = null;
            }, 10000);
        } catch (error) {
            console.error('Не удалось скопировать ссылку:', error);
        }
    }, []);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return { isCopied, copyLink };
};
