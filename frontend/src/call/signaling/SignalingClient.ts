export interface SignalingClientHandlers {
    onMessage: (message: unknown) => void;
    onClose?: (event: CloseEvent) => void;
    onError?: (event: Event) => void;
}

export class SignalingClient {
    private socket: WebSocket | null = null;

    constructor(
        private readonly url: string,
        private readonly handlers: SignalingClientHandlers
    ) {}

    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (
                this.socket?.readyState === WebSocket.OPEN ||
                this.socket?.readyState === WebSocket.CONNECTING
            ) {
                reject(new Error('WebSocket уже подключается или подключён'));
                return;
            }

            const socket = new WebSocket(this.url);
            this.socket = socket;

            let connected = false;

            socket.onmessage = (event: MessageEvent) => {
                try {
                    const message: unknown = JSON.parse(event.data);
                    this.handlers.onMessage(message);
                } catch (error) {
                    console.error('Ошибка обработки сообщения WebSocket:', error);
                }
            };

            socket.onopen = () => {
                connected = true;
                resolve();
            };

            socket.onerror = (event: Event) => {
                if (this.socket !== socket) return;

                this.handlers.onError?.(event);

                if (!connected) {
                    reject(new Error('Не удалось установить WebSocket-соединение'));
                }
            };

            socket.onclose = (event: CloseEvent) => {
                if (this.socket !== socket) return;

                if (!connected) {
                    reject(new Error('WebSocket закрыт до подключения'));
                }

                this.handlers.onClose?.(event);
            };
        });
    }

    private send(type: string, payload?: object): void {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            throw new Error('WebSocket не подключён');
        }

        const message = payload === undefined
            ? { type }
            : { type, payload };

        this.socket.send(JSON.stringify(message));
    }

    startCall(): void {
        this.send('start_call');
    }

    join(): void {
        this.send('join');
    }

    leave(): void {
        this.send('leave');
    }

    endCall(): void {
        this.send('end_call');
    }

    sendOffer(to: string, sdp: RTCSessionDescriptionInit): void {
        this.send('offer', {
            to,
            sdp: sdp.sdp
        });
    }

    sendAnswer(to: string, sdp: RTCSessionDescriptionInit): void {
        this.send('answer', {
            to,
            sdp: sdp.sdp
        });
    }

    sendIceCandidate(to: string, candidate: RTCIceCandidate): void {
        this.send('ice_candidate', {
            to,
            candidate: candidate.toJSON()
        });
    }

    sendMuteChanged(muted: boolean): void {
        this.send('mute_changed', { muted });
    }

    sendCameraChanged(enabled: boolean): void {
        this.send('camera_changed', { enabled });
    }

    close(): void {
        this.socket?.close();
        this.socket = null;
    }

    get isConnected(): boolean {
        return this.socket?.readyState === WebSocket.OPEN;
    }
}
