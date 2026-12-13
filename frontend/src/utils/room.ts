export const copyRoomLink = async (roomId: string): Promise<void> => {
    const roomLink = `${window.location.origin}/dashboard?room-connection=${roomId}`;

    await navigator.clipboard.writeText(roomLink);
};
