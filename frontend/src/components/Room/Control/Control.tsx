import Button from "../../Button/Button";
import ButtonIcon from "../../ButtonIcon/ButtonIcon";
import "./Control.css";

interface ControlProps {
    onToggleMicrophone: () => void;
    onToggleCamera: () => void;
    onHangup: () => void;
    isMicrophoneEnabled: boolean;
    isCameraEnabled: boolean;
    onCopyLink: () => void;
    isLinkCopied: boolean;
}

const Control = ({
    onToggleMicrophone,
    onToggleCamera,
    onHangup,
    isMicrophoneEnabled,
    isCameraEnabled,
    onCopyLink,
    isLinkCopied
}: ControlProps) => {
    return (
        <div className="panel">
            <div className="control">
                <div className="control__left">
                    <Button
                        className={`gray-bg control-btn ${isLinkCopied ? 'link-copied' : ''}`}
                        icon="icon-link"
                        onClick={onCopyLink}
                    >
                        {isLinkCopied ? 'Link copied!' : 'Copy Link'}
                    </Button>
                </div>
                <div className="control__mid">
                    <ButtonIcon
                        className="gray-bg control-btn"
                        icon={isMicrophoneEnabled ? "icon-microphone" : "icon-microphone-mute"}
                        onClick={onToggleMicrophone}
                    />
                    <ButtonIcon
                        className="gray-bg control-btn"
                        icon={isCameraEnabled ? "icon-video" : "icon-video-mute"}
                        onClick={onToggleCamera}
                    />
                    <ButtonIcon className="gray-bg control-btn" icon="icon-translation" />
                    <ButtonIcon className="gray-bg control-btn" icon="icon-chat" />
                    <ButtonIcon className="gray-bg control-btn" icon="icon-menu-horizontal" />
                </div>
                <div className="control__right">
                    <ButtonIcon className="red-bg control-btn" icon="icon-phone-disconnected" onClick={onHangup} />
                </div>
            </div>
        </div>
    );
};

export default Control;
