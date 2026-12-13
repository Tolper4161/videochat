import './DashboardPage.css';
import './panel.css';
import './mobile-nav.css';

import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';
import Room from '../components/Room/Room';
import RoomOptions from '../components/RoomOptions/RoomOptions';

import { logout } from '../api/auth';
import { getCallStatus } from '../api/signaling';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getMyRoom, getRoom, type IRoom } from "../api/room";

interface DashboardPageProps {
    username: string;
    setUsername: (newUsername: string) => void;
    callbackSetIsAuth: (isAuth: boolean) => void;
}

export enum DashboardState {
    Home = "HOME",
    Room = "ROOM"
}

const isValidUUID = (value: string): boolean => {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
};

const DashboardPage = ({
    username,
    setUsername,
    callbackSetIsAuth
}: DashboardPageProps) => {
    const [state, setState] = useState(DashboardState.Home);

    const [searchParams, setSearchParams] = useSearchParams();

    const roomConnection = searchParams.get("room-connection");

    const [myRoom, setMyRoom] = useState<IRoom | null>(null);
    const [connectedRoom, setConnectedRoom] = useState<IRoom | null>(null);
    const [isCallActive, setIsCallActive] = useState(false);
    const [isOwner, setIsOwner] = useState(false);

    const handleRoomUpdated = useCallback((updatedRoom: IRoom) => {
        setMyRoom(updatedRoom);
    }, []);

    const [startCallRequested, setStartCallRequested] = useState(false);
    
    useEffect(() => {
        const loadRoom = async () => {
            try {
                // Сначала получаем собственную комнату
                const myRoomData = await getMyRoom();
                setMyRoom(myRoomData);

                // Проверяем UUID непосредственно из URL
                const requestedRoomId = roomConnection;

                if (
                    !requestedRoomId ||
                    !isValidUUID(requestedRoomId)
                ) {
                    setSearchParams(
                        { "room-connection": myRoomData.id },
                        { replace: true }
                    );
                    return;
                }

                // Дальше используем только проверенный идентификатор
                if (requestedRoomId === myRoomData.id) {
                    setConnectedRoom(myRoomData);
                    setIsOwner(true);
                    setIsCallActive(false);
                    setState(DashboardState.Home);
                    return;
                }

                let connectedRoomData: IRoom;

                try {
                    connectedRoomData = await getRoom(requestedRoomId);
                } catch (error) {
                    console.error("Failed to load connected room:", error);

                    setSearchParams(
                        { "room-connection": myRoomData.id },
                        { replace: true }
                    );
                    return;
                }

                if (
                    !connectedRoomData ||
                    connectedRoomData.id !== requestedRoomId
                ) {
                    setSearchParams(
                        { "room-connection": myRoomData.id },
                        { replace: true }
                    );
                    return;
                }

                setConnectedRoom(connectedRoomData);

                const callStatus = await getCallStatus(requestedRoomId);

                setIsCallActive(callStatus.active);
                setIsOwner(callStatus.isOwner);

                setState(DashboardState.Room);

            } catch (error) {
                console.error(error);
                setIsCallActive(false);
            }
        };

        loadRoom();
    }, [roomConnection, setSearchParams]);

const handleStartMyCall = useCallback(() => {
    console.log("[START] handleStartMyCall");

    if (!myRoom) return;

    setConnectedRoom(myRoom);
    setIsOwner(true);
    setIsCallActive(false);

    setStartCallRequested(true);
    setState(DashboardState.Room);
}, [myRoom]);

    const handleStartCallRequestHandled = useCallback(() => {
        setStartCallRequested(false);
    }, []);

    const handleRefreshCallStatus = useCallback(async () => {
        if (!connectedRoom?.id) return;

        try {
            const callStatus = await getCallStatus(connectedRoom.id);

            setIsCallActive(callStatus.active);
            setIsOwner(callStatus.isOwner);
        } catch (error) {
            console.error("Failed to refresh call status:", error);
        }
    }, [connectedRoom?.id]);

    return (
        <section className="dashboard">
            <Navbar
                state={state}
                setState={setState}
            />

            <Sidebar
                username={username}
                setUsername={setUsername}
                callbackSetIsAuth={callbackSetIsAuth}
                callbackLogout={logout}
            />

            <main className="dashboard__content">
                {state === DashboardState.Home && (
                    <RoomOptions
                        myRoom={myRoom}
                        onRoomUpdated={handleRoomUpdated}
                        onStartCall={handleStartMyCall}
                    />
                )}

                {state === DashboardState.Room && (
                    <Room
                        myRoom={myRoom}
                        connectedRoom={connectedRoom}
                        isCallActive={isCallActive}
                        isOwner={isOwner}
                        startCallRequested={startCallRequested}
                        onStartCallRequestHandled={handleStartCallRequestHandled}
                        onRefreshCallStatus={handleRefreshCallStatus}
                    />
                )}
            </main>
        </section>
    );
};

export default DashboardPage;
