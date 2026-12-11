import { apiRequest } from "./client";

export interface ICallStatus {
    active: boolean;
    isOwner: boolean;
}

export function getCallStatus(roomId: string) {
    return apiRequest<ICallStatus>(
        `/api/signaling/rooms/${encodeURIComponent(roomId)}/status`,
        { method: "GET" }
    );
}
