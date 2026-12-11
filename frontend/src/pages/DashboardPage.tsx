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
    
    useEffect(() => {
        const loadRoom = async () => {
            try {
                const myRoomData = await getMyRoom();
                setMyRoom(myRoomData);

                // Если комната в URL не указана — перенаправляем в свою
                if (!roomConnection) {
                    setSearchParams(
                        { "room-connection": myRoomData.id },
                        { replace: true }
                    );
                    return;
                }

                // Пользователь открыл собственную комнату
                if (roomConnection === myRoomData.id) {
                    setConnectedRoom(myRoomData);
                    setIsOwner(true);
                    setIsCallActive(false);
                    setState(DashboardState.Room);
                    return;
                }

                // Пользователь подключается к чужой комнате
                const connectedRoomData = await getRoom(roomConnection);
                setConnectedRoom(connectedRoomData);

                const callStatus = await getCallStatus(roomConnection);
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
                callbackLogout={async () => await logout()}
            />

            <main className="dashboard__content">
                {state === DashboardState.Home && (
                    <RoomOptions
                        myRoom={myRoom}
                        onRoomUpdated={handleRoomUpdated}
                    />
                )}

                {state === DashboardState.Room && (
                    <Room
                        myRoom={myRoom}
                        connectedRoom={connectedRoom}
                        isCallActive={isCallActive}
                        isOwner={ isOwner }
                    />
                )}
            </main>
        </section>
    );
};

export default DashboardPage;
