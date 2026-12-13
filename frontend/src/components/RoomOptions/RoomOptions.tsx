import RoomOptionsForm from "../RoomOptionsForm/RoomOptionsForm";
import { QRCodeSVG } from "qrcode.react";
import "./RoomOptions.css";
import Button from "../Button/Button";
import type { IRoom } from "../../api/room";
import { useRoomLinkCopy } from "../../hooks/useRoomLinkCopy";

interface RoomOptionsProps {
    myRoom: IRoom | null;
    onRoomUpdated: (updatedRoom: IRoom) => void;
    onStartCall: () => void;
}

const RoomOptions = ({
    myRoom,
    onRoomUpdated,
    onStartCall
}: RoomOptionsProps) => {
    const { isCopied, copyLink } = useRoomLinkCopy();
    const inviteUrl = myRoom
        ? `${window.location.origin}/dashboard?room-connection=${myRoom.id}`
        : "";

    return (
        <div className="options" id="options">
            <div className="panel optionsPanel">
                <div className="panel-header">
                    <b className="panel-header__title">My Room</b>
                </div>

                <div className="panel-main">
                    <div className="room-options">
                        <div className="room-options__left">
                            <RoomOptionsForm
                                className="room-options__form"
                                myRoom={myRoom}
                                onRoomUpdated={onRoomUpdated}
                            />

                            <div className="room-options__btns">
                                <Button
                                    className="room-options-btn"
                                    icon="icon-phone"
                                    background="green-bg"
                                    onClick={onStartCall}
                                >
                                    Start Call
                                </Button>

                                <Button
                                    className={`room-options-btn ${isCopied ? 'link-copied' : ''}`}
                                    icon="icon-link"
                                    background="blue-bg"
                                    onClick={() => copyLink(myRoom?.id)}
                                >
                                    {isCopied ? 'Link copied!' : 'Copy Invite Link'}
                                </Button>
                            </div>
                        </div>

                        <div className="room-options__right">
                            {inviteUrl && (
                                <QRCodeSVG
                                    value={inviteUrl}
                                    size={200}
                                    level="H"
                                    includeMargin
                                    className="room-options__qr"
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomOptions;
