import { useEffect, useRef } from 'react';

export interface IUserData {
    username: string;
    avatar: string;
    isOwner?: boolean;
    stream?: MediaStream | null;
    microMuted?: boolean;
    cameraEnabled: boolean;
}

const RoomVideo = ({
    username,
    avatar,
    isOwner = false,
    stream = null,
    microMuted = false,
    cameraEnabled
}: IUserData) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    const hasVideo =
        cameraEnabled &&
        !!stream &&
        stream.getVideoTracks().some(
            track => track.readyState === 'live'
        );

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        video.srcObject = stream;

        if (hasVideo) {
            video.play().catch(error => {
                console.error('[VIDEO PLAY] Failed:', username, error);
            });
        }

        return () => {
            video.srcObject = null;
        };
    }, [stream, hasVideo, username]);

    return (
        <div className="room-video-window">
            <div className="room-video-window__wrap">
                {hasVideo ? (
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted={isOwner}
                    />
                ) : (
                    <div className="room-video-window__placeholder">
                        <div className="room-video-window__border">
                            <img
                                src={avatar}
                                className="room-video-window__avatar"
                                alt={`${username}'s avatar`}
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className="room-video-window__info">
                <span className={`icon ${microMuted ? 'icon-microphone-mute-gray' : 'icon-microphone-gray'} room-video-item__username`}>
                    {username}
                </span>

                {isOwner && (
                    <span className="room-video-window__owner">
                        Owner
                    </span>
                )}
            </div>
        </div>
    );
};

export default RoomVideo;
