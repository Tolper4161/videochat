import { useEffect, useRef } from 'react';

export interface IUserData {
    username: string;
    avatar: string;
    isOwner?: boolean;
    stream?: MediaStream | null;
    microMuted?: boolean;
}

const RoomVideo = ({
    username,
    avatar,
    isOwner = false,
    stream = null,
    microMuted = false
}: IUserData) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current) {
            const video = videoRef.current;
            video.srcObject = stream;

            video.play()
                .then(() => console.log('[VIDEO PLAY] Success:', username))
                .catch(error => console.error('[VIDEO PLAY] Failed:', username, error));
        }
    }, [stream]);
    
    return (
        <div className="room-video-window">
            <div className="room-video-window__wrap">
                {/* <img src={ avatar } className="room-video-window__avatar" /> */}
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={isOwner}
                />
            </div>
            <div className="room-video-window__info">
                <span className={`icon ${microMuted ? 'icon-microphone-mute-gray' : 'icon-microphone-gray'} room-video-item__username`}>
                    {username}
                </span>
                { isOwner && <span className="room-video-window__owner">Owner</span> }
            </div>
        </div>
    );
};

export default RoomVideo;
