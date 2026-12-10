import { apiRequest } from "./client";

export interface IRoom {
    id: string;
    title: string;
}

export function getMyRoom() {
    return apiRequest<IRoom>("/api/rooms/general/my", {
        method: "GET"
    });
}

export function getRoom(roomId: string) {
    return apiRequest<IRoom>(
        `/api/rooms/general/${encodeURIComponent(roomId)}`,
        {
            method: "GET"
        }
    );
}

export function editMyRoom(title: string) {
    return apiRequest<IRoom>("/api/rooms/edit", {
        method: "PATCH",
        body: JSON.stringify({ title })
    });
}
