import './DashboardPage.css';
import './panel.css';
import './mobile-nav.css';

import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';
import Room from '../components/Room/Room';
import RoomOptions from '../components/RoomOptions/RoomOptions';

import { logout } from '../api/auth';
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

    const [searchParams] = useSearchParams();

    const [roomConnection, setRoomConnection] = useState<string | null>(
        searchParams.get("room-connection")
    );

    const [myRoom, setMyRoom] = useState<IRoom | null>(null);
    const [connectedRoom, setConnectedRoom] = useState<IRoom | null>(null); 

    const handleRoomUpdated = useCallback((updatedRoom: IRoom) => {
        setMyRoom(updatedRoom);
    }, []);
    
    useEffect(() => {
        const loadRoom = async () => {
            try {
                const myRoomData = await getMyRoom();
                setMyRoom(myRoomData);

                if (
                    roomConnection &&
                    roomConnection !== myRoomData.id
                ) {
                    const connectedRoomData = await getRoom(roomConnection);
                    setConnectedRoom(connectedRoomData);
                    setState(DashboardState.Room);
                } else {
                    setConnectedRoom(null);
                }
            } catch (error) {
                console.error(error);
            }
        };

        loadRoom();
    }, [roomConnection]);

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
                    <Room />
                )}
            </main>
        </section>
    );
};

export default DashboardPage;

// myRoom | connectedRoom
// +      | -
// +      | +
