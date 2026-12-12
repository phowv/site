import { WS_BASE } from "./axios";

export interface PhotoLikesUpdatedEvent {
	type: "photo.likes.updated";
	payload: {
		photoUuid: string;
		likesCount: number;
	};
}

export function createWebSocket(): WebSocket {
	return new WebSocket(WS_BASE);
}
