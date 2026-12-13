// Общие типы

export interface Participant {
    participant_id: string;
    username: string;
    micro_muted: boolean;
    camera_enabled: boolean;
    isOwner: boolean;
}

// Сообщения от клиента к серверу

export interface SendOfferPayload {
    to: string;
    sdp: string;
}

export interface SendAnswerPayload {
    to: string;
    sdp: string;
}

export interface SendIceCandidatePayload {
    to: string;
    candidate: RTCIceCandidateInit;
}

export interface SendMuteChangedPayload {
    muted: boolean;
}

export interface SendCameraChangedPayload {
    enabled: boolean;
}

// Сообщения от сервера к клиенту

export interface CallStartedMessage {
    type: 'call_started';
    payload: {
        participant_id: string;
    };
}

export interface JoinedMessage {
    type: 'joined';
    payload: {
        participant_id: string;
        participants: Participant[];
    };
}

export interface ParticipantJoinedMessage {
    type: 'participant_joined';
    payload: Participant;
}

export interface ParticipantLeftMessage {
    type: 'participant_left';
    payload: {
        participant_id: string;
    };
}

export interface CallEndedMessage {
    type: 'call_ended';
    payload: {
        reason: string;
    };
}

export interface OfferMessage {
    type: 'offer';
    payload: {
        from: string;
        sdp: string;
    };
}

export interface AnswerMessage {
    type: 'answer';
    payload: {
        from: string;
        sdp: string;
    };
}

export interface IceCandidateMessage {
    type: 'ice_candidate';
    payload: {
        from: string;
        candidate: RTCIceCandidateInit;
    };
}

export interface MuteChangedMessage {
    type: 'mute_changed';
    payload: {
        participant_id: string;
        muted: boolean;
    };
}

export interface CameraChangedMessage {
    type: 'camera_changed';
    payload: {
        participant_id: string;
        enabled: boolean;
    };
}

export type SignalingMessage =
    | CallStartedMessage
    | JoinedMessage
    | ParticipantJoinedMessage
    | ParticipantLeftMessage
    | CallEndedMessage
    | OfferMessage
    | AnswerMessage
    | IceCandidateMessage
    | MuteChangedMessage
    | CameraChangedMessage;
