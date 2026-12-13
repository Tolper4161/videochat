import type { SignalingClient } from './signaling/SignalingClient';

interface PeerConnectionHandlers {
    onRemoteStream: (participantId: string, stream: MediaStream | null) => void;
    onError?: (participantId: string, error: unknown) => void;
}

export class PeerConnectionManager {
    private readonly peerConnections = new Map<string, RTCPeerConnection>();

    private readonly pendingCandidates = new Map<
        string,
        RTCIceCandidateInit[]
    >();

    private readonly configuration: RTCConfiguration = {
        iceServers: [
            {
                urls: 'stun:stun.l.google.com:19302'
            }
        ]
    };

    constructor(
        private readonly localStream: MediaStream,
        private readonly signaling: SignalingClient,
        private readonly handlers: PeerConnectionHandlers
    ) {}

    // Создание соединения с участником
    private createPeerConnection(participantId: string): RTCPeerConnection {
        const existing = this.peerConnections.get(participantId);

        if (existing) {
            return existing;
        }

        const peerConnection = new RTCPeerConnection(this.configuration);

        // Добавляем локальные аудио- и видеодорожки
        this.localStream.getTracks().forEach(track => {
            peerConnection.addTrack(track, this.localStream);
        });

        // Получение удалённого медиапотока
        peerConnection.ontrack = (event: RTCTrackEvent) => {
            const stream = event.streams[0];

            console.log('[REMOTE TRACK]', {
                kind: event.track.kind,
                enabled: event.track.enabled,
                muted: event.track.muted,
                readyState: event.track.readyState,
                streamTracks: stream?.getTracks().map(track => ({
                    kind: track.kind,
                    enabled: track.enabled,
                    muted: track.muted,
                    readyState: track.readyState
                }))
            });

            if (stream) {
                this.handlers.onRemoteStream(participantId, stream);
            }
        };

        // Отправка ICE-кандидатов другому участнику
        peerConnection.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
            if (event.candidate) {
                this.signaling.sendIceCandidate(
                    participantId,
                    event.candidate
                );
            }
        };

        peerConnection.onconnectionstatechange = () => {
            if (
                peerConnection.connectionState === 'failed' ||
                peerConnection.connectionState === 'closed'
            ) {
                this.handlers.onRemoteStream(participantId, null);
            }
        };

        this.peerConnections.set(participantId, peerConnection);

        return peerConnection;
    }

    // Создание исходящего предложения
    async createOffer(participantId: string): Promise<void> {
        try {
            const peerConnection = this.createPeerConnection(participantId);

            const offer = await peerConnection.createOffer();

            await peerConnection.setLocalDescription(offer);

            if (peerConnection.localDescription) {
                this.signaling.sendOffer(
                    participantId,
                    peerConnection.localDescription
                );
            }
        } catch (error) {
            this.handlers.onError?.(participantId, error);
        }
    }

    // Обработка полученного предложения
    async handleOffer(
        participantId: string,
        sdp: string
    ): Promise<void> {
        try {
            const peerConnection = this.createPeerConnection(participantId);

            await peerConnection.setRemoteDescription({
                type: 'offer',
                sdp
            });

            await this.flushPendingCandidates(participantId);

            const answer = await peerConnection.createAnswer();

            await peerConnection.setLocalDescription(answer);

            if (peerConnection.localDescription) {
                this.signaling.sendAnswer(
                    participantId,
                    peerConnection.localDescription
                );
            }
        } catch (error) {
            this.handlers.onError?.(participantId, error);
        }
    }

    // Обработка полученного ответа
    async handleAnswer(
        participantId: string,
        sdp: string
    ): Promise<void> {
        try {
            const peerConnection = this.peerConnections.get(participantId);

            if (!peerConnection) {
                throw new Error('Соединение с участником не найдено');
            }

            await peerConnection.setRemoteDescription({
                type: 'answer',
                sdp
            });

            await this.flushPendingCandidates(participantId);
        } catch (error) {
            this.handlers.onError?.(participantId, error);
        }
    }

    // Обработка полученного ICE-кандидата
    async handleIceCandidate(
        participantId: string,
        candidate: RTCIceCandidateInit
    ): Promise<void> {
        try {
            const peerConnection = this.peerConnections.get(participantId);

            if (!peerConnection || !peerConnection.remoteDescription) {
                const candidates = this.pendingCandidates.get(participantId) ?? [];

                candidates.push(candidate);

                this.pendingCandidates.set(participantId, candidates);

                return;
            }

            await peerConnection.addIceCandidate(candidate);
        } catch (error) {
            this.handlers.onError?.(participantId, error);
        }
    }

    // Добавление отложенных ICE-кандидатов
    private async flushPendingCandidates(
        participantId: string
    ): Promise<void> {
        const peerConnection = this.peerConnections.get(participantId);

        if (!peerConnection?.remoteDescription) {
            return;
        }

        const candidates = this.pendingCandidates.get(participantId) ?? [];

        this.pendingCandidates.delete(participantId);

        for (const candidate of candidates) {
            await peerConnection.addIceCandidate(candidate);
        }
    }

    // Удаление соединения с конкретным участником
    removePeer(participantId: string): void {
        const peerConnection = this.peerConnections.get(participantId);

        if (peerConnection) {
            peerConnection.close();
            this.peerConnections.delete(participantId);
        }

        this.pendingCandidates.delete(participantId);
        this.handlers.onRemoteStream(participantId, null);
    }

    // Закрытие всех соединений
    closeAll(): void {
        for (const [participantId, peerConnection] of this.peerConnections) {
            peerConnection.close();
            this.handlers.onRemoteStream(participantId, null);
        }

        this.peerConnections.clear();
        this.pendingCandidates.clear();
    }

    get connectedParticipants(): string[] {
        return Array.from(this.peerConnections.keys());
    }
}
