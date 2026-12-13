export class MediaManager {
    private localStream: MediaStream | null = null;

    // Получение доступа к камере и микрофону
    async start(): Promise<MediaStream> {
        if (this.localStream) {
            return this.localStream;
        }

        this.localStream = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: true
        });

        this.localStream.getAudioTracks().forEach(track => {
            track.onmute = () => console.log('[LOCAL AUDIO] muted');
            track.onunmute = () => console.log('[LOCAL AUDIO] unmuted');
            track.onended = () => console.log('[LOCAL AUDIO] ended');

            console.log('[LOCAL AUDIO]', {
                label: track.label,
                enabled: track.enabled,
                muted: track.muted,
                readyState: track.readyState
            });
        });

        return this.localStream;
    }

    // Получение текущего медиапотока
    get stream(): MediaStream | null {
        return this.localStream;
    }

    // Включение / выключение микрофона
    toggleMicrophone(): boolean {
        if (!this.localStream) {
            throw new Error('Медиапоток ещё не получен');
        }

        const audioTracks = this.localStream.getAudioTracks();

        if (audioTracks.length === 0) {
            throw new Error('Аудиодорожка отсутствует');
        }

        const enabled = !audioTracks[0].enabled;

        audioTracks.forEach(track => {
            track.enabled = enabled;
        });

        return enabled;
    }

    // Включение / выключение камеры
    toggleCamera(): boolean {
        if (!this.localStream) {
            throw new Error('Медиапоток ещё не получен');
        }

        const videoTracks = this.localStream.getVideoTracks();

        if (videoTracks.length === 0) {
            throw new Error('Видеодорожка отсутствует');
        }

        const enabled = !videoTracks[0].enabled;

        videoTracks.forEach(track => {
            track.enabled = enabled;
        });

        return enabled;
    }

    // Остановка камеры и микрофона
    stop(): void {
        this.localStream?.getTracks().forEach(track => {
            track.stop();
        });

        this.localStream = null;
    }

    get isMicrophoneEnabled(): boolean {
        return this.localStream
            ?.getAudioTracks()
            .some(track => track.enabled) ?? false;
    }

    get isCameraEnabled(): boolean {
        return this.localStream
            ?.getVideoTracks()
            .some(track => track.enabled) ?? false;
    }
}
