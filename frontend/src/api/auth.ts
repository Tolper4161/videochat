import { apiRequest } from "./client";

export interface ILoginData {
    email: string;
    password: string;
}

export interface IRegisterData {
    email: string;
    username: string;
    password: string;
}

export interface IUser {
    id: number;
    username: string;
    email: string;
}

export function account() {
    return apiRequest<IUser>("/api/users/account", {
        method: "GET"
    });
}

export function login(data: ILoginData) {
    return apiRequest<IUser>("/api/users/login", {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export function register(data: IRegisterData) {
    return apiRequest<IUser>("/api/users/register", {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export function logout() {
    return apiRequest<IUser>("/api/users/logout", {
        method: "POST"
    });
}

export function editUsername(username: string) {
    return apiRequest<IUser>("/api/users/edit/username", {
        method: "PATCH",
        body: JSON.stringify({ username })
    });
}

export function editPassword(old_password: string, new_password: string) {
    return apiRequest<IUser>("/api/users/edit/password", {
        method: "PATCH",
        body: JSON.stringify({
            old_password,
            new_password
        })
    });
}
