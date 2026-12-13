import Control from "./Control/Control";
import "./Room.css";
import RoomVideo, { type IUserData } from "./RoomVideo/RoomVideo";
import avatar1Img from "../../assets/img/avatars/avatar-boy.svg";
import avatar2Img from "../../assets/img/avatars/avatar-woman1.svg";
import avatar3Img from "../../assets/img/avatars/avatar-man2.svg";
import avatar4Img from "../../assets/img/avatars/avatar-man1.svg";
import NoAccess from "../NoAccess/NoAccess";
import type { IRoom } from "../../api/room";
import { useEffect, useRef, useState } from "react";
import { CallManager, type CallStatus } from '../../call/CallManager';
import type { Participant } from '../../call/signaling/signaling.types';
import { useRoomLinkCopy } from "../../hooks/useRoomLinkCopy";
import { useNavigate } from "react-router-dom";

interface RoomProps {
    myRoom: IRoom | null;
    connectedRoom: IRoom | null;
    isCallActive: boolean;
    isOwner: boolean;
}

const Room = ({
    myRoom,
    connectedRoom,
    isCallActive,
    isOwner
}: RoomProps) => {
    const usersData: IUserData[] = [
        {
            username: "Tolper4161",
            avatar: avatar1Img,
            isOwner: true
        },
        {
            username: "User123",
            avatar: avatar2Img
        },
        {
            username: "Lorem Ipsum",
            avatar: avatar3Img
        },
        {
            username: "Dolor",
            avatar: avatar4Img
        }
    ];

    const navigate = useNavigate();
    
    const [title] = useState(connectedRoom?.title || myRoom?.title || "Room");

    const managerRef = useRef<CallManager | null>(null);

    const [callStatus, setCallStatus] = useState<CallStatus>('idle');
    const [socketReady, setSocketReady] = useState(false);

    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [participants, setParticipants] = useState<Participant[]>([]);

    const [remoteStreams, setRemoteStreams] = useState<
        Record<string, MediaStream>
    >({});

    const [isCameraEnabled, setIsCameraEnabled] = useState(true);
    const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(true);

    const { isCopied, copyLink } = useRoomLinkCopy();

    const roomId = connectedRoom?.id ?? myRoom?.id;

    const handleCopyLink = () => {
        void copyLink(roomId);
    };

    const [connectionAttempt, setConnectionAttempt] = useState(0);

    useEffect(() => {
        const roomId = connectedRoom?.id ?? myRoom?.id;

        if (!roomId) return;

        const apiUrl = import.meta.env.VITE_API_URL
            .replace(/\/$/, '')
            .replace(/^http/, 'ws');

        const websocketUrl = `${apiUrl}/ws/signaling/${roomId}`;

        const manager = new CallManager(websocketUrl, {
            onStatusChange: setCallStatus,

            onParticipantsChange: setParticipants,

            onLocalStreamChange: setLocalStream,

            onRemoteStreamChange: (participantId, stream) => {
                setRemoteStreams(previous => {
                    const updated = { ...previous };

                    if (stream) {
                        updated[participantId] = stream;
                    } else {
                        delete updated[participantId];
                    }

                    return updated;
                });
            },

            onError: error => console.error(error)
        });

        managerRef.current = manager;

        let cancelled = false;

        const initialize = async () => {
            try {
                await manager.connect();

                if (cancelled) return;

                setSocketReady(true);

                // Обычный пользователь автоматически входит
                // в уже активный звонок.
                if (!isOwner && isCallActive) {
                    await manager.join();
                }
            } catch (error) {
                if (!cancelled) {
                    console.error('Ошибка подключения к звонку:', error);
                }
            }
        };

        void initialize();

        return () => {
            cancelled = true;
            manager.close();
            managerRef.current = null;
        };
    }, [connectedRoom?.id, myRoom?.id, isOwner, isCallActive, connectionAttempt]);

    const handleStartCall = async () => {

        if (!socketReady || !managerRef.current) {
            return;
        }

        await managerRef.current.startCall();
    };

    const handleToggleMicrophone = () => {
        const enabled = managerRef.current?.toggleMicrophone();
        if (enabled !== undefined) {
            setIsMicrophoneEnabled(enabled);
        }
    };

    const handleToggleCamera = () => {
        const enabled = managerRef.current?.toggleCamera();
        if (enabled !== undefined) {
            setIsCameraEnabled(enabled);
        }
    };

    const handleHangup = () => {
        if (!managerRef.current) return;

        if (isOwner) {
            managerRef.current.endCall();
        } else {
            managerRef.current.leave();
        }

        if (myRoom?.id) {
            navigate(`/dashboard?room-connection=${myRoom.id}`);
        } else {
            navigate("/dashboard");
        }
    };

    return (
        (callStatus === 'waiting' || callStatus === 'active') ? (
            <section className="videochat">
                <div className="room">
                    <span className="room__title">{ title }</span>
                    <div className="room__content">
                        <ul className="room-video">
                            <li className="room-video-item" key="local">
                                <RoomVideo
                                    username="You"
                                    avatar={avatar1Img}
                                    isOwner={isOwner}
                                    stream={localStream}
                                    microMuted={!isMicrophoneEnabled}
                                />
                            </li>

                            {participants.map((participant) => (
                                <li className="room-video-item" key={participant.participant_id}>
                                    <RoomVideo
                                        username={participant.username}
                                        avatar={avatar2Img}
                                        isOwner={participant.isOwner}
                                        stream={remoteStreams[participant.participant_id] ?? null}
                                        microMuted={participant.micro_muted}
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <Control
                    onToggleMicrophone={handleToggleMicrophone}
                    onToggleCamera={handleToggleCamera}
                    onHangup={handleHangup}
                    isMicrophoneEnabled={isMicrophoneEnabled}
                    isCameraEnabled={isCameraEnabled}
                    onCopyLink={handleCopyLink}
                    isLinkCopied={isCopied}
                />
            </section>
        ) : (
            <NoAccess
                title={title}
                isOwner={isOwner}
                onStartCall={handleStartCall}
                onRefreshPage={() => setConnectionAttempt(prev => prev + 1)}
                startDisabled={!socketReady}
            />
        )
    );
};

export default Room;
