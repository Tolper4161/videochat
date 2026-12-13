import { SignalingClient } from './signaling/SignalingClient';
import { MediaManager } from './MediaManager';
import { PeerConnectionManager } from './PeerConnectionManager';

import type {
    SignalingMessage,
    Participant
} from './signaling/signaling.types';

export type CallStatus =
    | 'idle'
    | 'connecting'
    | 'waiting'
    | 'active'
    | 'ended'
    | 'error';

export interface CallManagerHandlers {
    onStatusChange?: (status: CallStatus) => void;
    onParticipantsChange?: (participants: Participant[]) => void;
    onParticipantIdChange?: (participantId: string | null) => void;
    onLocalStreamChange?: (stream: MediaStream | null) => void;
    onRemoteStreamChange?: (
        participantId: string,
        stream: MediaStream | null
    ) => void;
    onError?: (error: string) => void;
}

export class CallManager {
    private signaling: SignalingClient;
    private media = new MediaManager();

    private peerManager: PeerConnectionManager | null = null;

    private status: CallStatus = 'idle';
    private participants: Participant[] = [];
    private participantId: string | null = null;

    private isManuallyClosing = false;

    constructor(
        websocketUrl: string,
        private readonly handlers: CallManagerHandlers = {}
    ) {
        this.signaling = new SignalingClient(websocketUrl, {
            onMessage: (message) => {
                void this.handleMessage(message);
            },

            onClose: (event) => {
                if (this.isManuallyClosing) return;

                if (event.code === 4000 || event.code === 1000) {
                    this.cleanup();
                    this.setStatus('ended');
                } else if (this.status !== 'ended') {
                    this.cleanup();
                    this.setStatus('error');
                }
            },

            onError: () => {
                this.handlers.onError?.(
                    'Ошибка WebSocket-соединения'
                );
            }
        });
    }

    // Подключение к WebSocket

    async connect(): Promise<void> {
        this.setStatus('connecting');

        try {
            await this.signaling.connect();
        } catch (error) {
            this.setStatus('error');
            throw error;
        }
    }

    // Запуск звонка владельцем комнаты

    async startCall(): Promise<void> {
        try {
            const stream = await this.media.start();

            this.handlers.onLocalStreamChange?.(stream);

            this.signaling.startCall();
        } catch (error) {
            console.error('[CALL] Start failed:', error);

            this.cleanup();

            this.handlers.onError?.(
                error instanceof Error
                    ? error.message
                    : 'Не удалось начать звонок'
            );

            this.setStatus('error');
        }
    }

    // Присоединение к звонку

    async join(): Promise<void> {
        try {
            const stream = await this.media.start();

            this.handlers.onLocalStreamChange?.(stream);

            this.signaling.join();
        } catch (error) {
            this.media.stop();
            this.handlers.onLocalStreamChange?.(null);

            this.setStatus('error');

            this.handlers.onError?.(
                error instanceof Error
                    ? error.message
                    : 'Не удалось присоединиться к звонку'
            );

            throw error;
        }
    }

    // Выход участника из звонка

    leave(): void {
        this.signaling.leave();
        this.cleanup();
        this.setStatus('ended');
    }

    // Завершение звонка владельцем

    endCall(): void {
        this.signaling.endCall();
    }

    // Управление микрофоном

    toggleMicrophone(): boolean {
        const enabled = this.media.toggleMicrophone();

        this.signaling.sendMuteChanged(!enabled);

        return enabled;
    }

    // Управление камерой

    toggleCamera(): boolean {
        const enabled = this.media.toggleCamera();

        this.signaling.sendCameraChanged(enabled);

        return enabled;
    }

    // Закрытие соединения и очистка ресурсов

    close(): void {
        this.isManuallyClosing = true;
        this.signaling.close();
        this.cleanup();
        this.setStatus('idle');
    }

    // Обработка входящих сообщений

    private async handleMessage(message: unknown): Promise<void> {
        if (
            typeof message !== 'object' ||
            message === null ||
            !('type' in message)
        ) {
            return;
        }

        const data = message as SignalingMessage;

        switch (data.type) {
            case 'call_started':
                this.setParticipantId(data.payload.participant_id);
                this.initializePeerManager();
                this.setStatus('waiting');

                this.signaling.sendCameraChanged(
                    this.media.isCameraEnabled
                );
                break;

                case 'joined':
                    this.setParticipantId(data.payload.participant_id);
                    this.setParticipants(data.payload.participants);
                    this.setStatus('active');
                    this.initializePeerManager();

                    this.signaling.sendCameraChanged(
                        this.media.isCameraEnabled
                    );

                    for (const participant of data.payload.participants) {
                        await this.peerManager?.createOffer(
                            participant.participant_id
                        );
                    }
                    break;

            case 'participant_joined':
                this.setParticipants([
                    ...this.participants,
                    data.payload
                ]);
                break;

            case 'participant_left':
                this.peerManager?.removePeer(
                    data.payload.participant_id
                );

                this.setParticipants(
                    this.participants.filter(
                        participant =>
                            participant.participant_id !==
                            data.payload.participant_id
                    )
                );

                break;

            case 'call_ended':
                this.cleanup();
                this.setStatus('ended');
                break;

            case 'offer':
                await this.peerManager?.handleOffer(
                    data.payload.from,
                    data.payload.sdp
                );
                break;

            case 'answer':
                await this.peerManager?.handleAnswer(
                    data.payload.from,
                    data.payload.sdp
                );
                break;

            case 'ice_candidate':
                await this.peerManager?.handleIceCandidate(
                    data.payload.from,
                    data.payload.candidate
                );
                break;

            case 'mute_changed':
                this.setParticipants(
                    this.participants.map(participant =>
                        participant.participant_id ===
                        data.payload.participant_id
                            ? {
                                ...participant,
                                micro_muted: data.payload.muted
                            }
                            : participant
                    )
                );
                break;

            case 'camera_changed':
                this.setParticipants(
                    this.participants.map(participant =>
                        participant.participant_id ===
                        data.payload.participant_id
                            ? {
                                ...participant,
                                camera_enabled: data.payload.enabled
                            }
                            : participant
                    )
                );
                break;
        }
    }

    // Инициализация менеджера WebRTC

    private initializePeerManager(): void {
        const stream = this.media.stream;

        if (!stream) {
            throw new Error('Локальный медиапоток отсутствует');
        }

        this.peerManager = new PeerConnectionManager(
            stream,
            this.signaling,
            {
                onRemoteStream: (participantId, remoteStream) => {
                    this.handlers.onRemoteStreamChange?.(
                        participantId,
                        remoteStream
                    );
                },

                onError: (participantId, error) => {
                    this.handlers.onError?.(
                        `Ошибка соединения с участником ${participantId}: ${
                            error instanceof Error
                                ? error.message
                                : String(error)
                        }`
                    );
                }
            }
        );
    }

    // Очистка ресурсов

    private cleanup(): void {
        this.peerManager?.closeAll();
        this.peerManager = null;

        this.media.stop();

        this.handlers.onLocalStreamChange?.(null);

        this.setParticipants([]);
        this.setParticipantId(null);
    }

    // Изменение состояния

    private setStatus(status: CallStatus): void {
        this.status = status;
        this.handlers.onStatusChange?.(status);
    }

    private setParticipants(participants: Participant[]): void {
        this.participants = participants;
        this.handlers.onParticipantsChange?.(participants);
    }

    private setParticipantId(participantId: string | null): void {
        this.participantId = participantId;
        this.handlers.onParticipantIdChange?.(participantId);
    }

    // Получение текущего состояния

    get currentStatus(): CallStatus {
        return this.status;
    }

    get currentParticipants(): Participant[] {
        return [...this.participants];
    }

    get currentParticipantId(): string | null {
        return this.participantId;
    }

    get localStream(): MediaStream | null {
        return this.media.stream;
    }

    get microphoneEnabled(): boolean {
        return this.media.isMicrophoneEnabled;
    }

    get cameraEnabled(): boolean {
        return this.media.isCameraEnabled;
    }

    get isConnected(): boolean {
        return this.signaling.isConnected;
    }
}
