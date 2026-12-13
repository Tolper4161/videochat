import Control from "./Control/Control";
import "./Room.css";
import RoomVideo from "./RoomVideo/RoomVideo";
import avatar1Img from "../../assets/img/avatars/avatar-boy.svg";
import avatar2Img from "../../assets/img/avatars/avatar-woman1.svg";
import NoAccess from "../NoAccess/NoAccess";
import type { IRoom } from "../../api/room";
import { useCallback, useEffect, useRef, useState } from "react";
import { CallManager, type CallStatus } from '../../call/CallManager';
import type { Participant } from '../../call/signaling/signaling.types';
import { useRoomLinkCopy } from "../../hooks/useRoomLinkCopy";
import { useNavigate } from "react-router-dom";

interface RoomProps {
    myRoom: IRoom | null;
    connectedRoom: IRoom | null;
    isCallActive: boolean;
    isOwner: boolean;
    startCallRequested: boolean;
    onStartCallRequestHandled: () => void;
    onRefreshCallStatus: () => Promise<void>;
}

const Room = ({
    myRoom,
    connectedRoom,
    isCallActive,
    isOwner,
    startCallRequested,
    onStartCallRequestHandled,
    onRefreshCallStatus
}: RoomProps) => {
    const navigate = useNavigate();
    
    const [title] = useState(connectedRoom?.title || myRoom?.title || "Room");

    const managerRef = useRef<CallManager | null>(null);
    const startCallHandledRef = useRef(false);

    const initializationRef = useRef<Promise<CallManager | null> | null>(null);
    const generationRef = useRef(0);
    const isMountedRef = useRef(false);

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

    const createCallManager = useCallback(() => {
        if (!roomId) return null;

        const apiUrl = import.meta.env.VITE_API_URL
            .replace(/\/$/, '')
            .replace(/^http/, 'ws');

        const websocketUrl = `${apiUrl}/ws/signaling/${roomId}`;

        return new CallManager(websocketUrl, {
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
    }, [roomId]);

    const initializeManager = useCallback((): Promise<CallManager | null> => {
        if (!isMountedRef.current) {
            return Promise.resolve(null);
        }

        // Если соединение уже работает, используем его.
        const currentManager = managerRef.current;

        if (currentManager?.isConnected) {
            setSocketReady(true);
            return Promise.resolve(currentManager);
        }

        // Если подключение уже выполняется, ждём его.
        if (initializationRef.current) {
            return initializationRef.current;
        }

        // Закрываем предыдущий менеджер перед созданием нового.
        currentManager?.close();
        managerRef.current = null;

        const manager = createCallManager();

        if (!manager) return Promise.resolve(null);

        const generation = ++generationRef.current;
        managerRef.current = manager;

        setSocketReady(false); // здесь

        let initialization: Promise<CallManager | null> | null = null;

        initialization = (async () => {
            try {
                await manager.connect();

                // Проверяем, что компонент и менеджер всё ещё актуальны.
                if (
                    !isMountedRef.current ||
                    generationRef.current !== generation ||
                    managerRef.current !== manager
                ) {
                    manager.close();
                    return null;
                }

                setSocketReady(true);

                return manager;
            } catch (error) {
                manager.close();

                if (
                    isMountedRef.current &&
                    generationRef.current === generation
                ) {
                    if (managerRef.current === manager) {
                        managerRef.current = null;
                    }

                    setSocketReady(false);

                    console.error(
                        'Ошибка подключения к звонку:',
                        error
                    );
                }

                return null;
            } finally {
                // Не затираем Promise более нового подключения.
                if (initializationRef.current === initialization) {
                    initializationRef.current = null;
                }
            }
        })();

        initializationRef.current = initialization;

        return initialization;
    }, [createCallManager]);

    useEffect(() => {
        isMountedRef.current = true;

        const initialize = async () => {
            const manager = await initializeManager();

            if (!manager) return;

            if (!isOwner && isCallActive) {
                try {
                    await manager.join();
                } catch (error) {
                    console.error(
                        'Ошибка присоединения к звонку:',
                        error
                    );
                }
            }
        };

        void initialize();

        return () => {
            isMountedRef.current = false;

            // Инвалидируем незавершённые подключения.
            generationRef.current++;

            initializationRef.current = null;

            managerRef.current?.close();
            managerRef.current = null;
        };
    }, [
        initializeManager,
        isOwner,
        isCallActive,
        connectionAttempt
    ]);
    
    useEffect(() => {
        if (!startCallRequested) {
            startCallHandledRef.current = false;
            return;
        }

        if (startCallHandledRef.current) return;

        startCallHandledRef.current = true;

        let cancelled = false;

        const startCall = async () => {
            try {
                const manager = await initializeManager();

                if (cancelled) return;

                if (manager?.isConnected) {
                    await manager.startCall();
                }
            } catch (error) {
                if (!cancelled) {
                    console.error('Ошибка запуска звонка:', error);
                }
            } finally {
                if (!cancelled) {
                    onStartCallRequestHandled();
                }
            }
        };

        void startCall();

        return () => {
            cancelled = true;
            startCallHandledRef.current = false;
        };
    }, [
        startCallRequested,
        initializeManager,
        onStartCallRequestHandled
    ]);

    const handleStartCall = async () => {
        const manager = await initializeManager();

        if (!manager?.isConnected) return;

        await manager.startCall();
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

    const handleRefreshPage = async () => {
        await onRefreshCallStatus();

        setConnectionAttempt(prev => prev + 1);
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
                                    cameraEnabled={isCameraEnabled}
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
                                        cameraEnabled={participant.camera_enabled}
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
                onRefreshPage={handleRefreshPage}
                startDisabled={!socketReady}
            />
        )
    );
};

export default Room;
