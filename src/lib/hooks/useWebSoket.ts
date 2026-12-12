import { useEffect, useRef, useState } from "react";
import { createWebSocket } from "../api/websoket";

export function useWebSocket<T>(onMessage: (data: T) => void) {
	const callbackRef = useRef(onMessage);
	const [connected, setConnected] = useState(false);

	useEffect(() => {
		callbackRef.current = onMessage;
	}, [onMessage]);

	useEffect(() => {
		let socket: WebSocket;
		let timer: ReturnType<typeof setTimeout>;
		let stopped = false;

		const connect = () => {
			socket = createWebSocket();

			socket.onopen = () => {
				setConnected(true);
				console.log("WebSocket connected");
			};

			socket.onmessage = (event) => {
				try {
					const data: T = JSON.parse(event.data);
					callbackRef.current(data);
				} catch (error) {
					console.error("WebSocket message error", error);
				}
			};

			socket.onclose = () => {
				setConnected(false);

				if (!stopped) {
					timer = setTimeout(connect, 3000);
				}
			};

			socket.onerror = (error) => {
				console.error("WebSocket error", error);
				socket.close();
			};
		};

		connect();

		return () => {
			stopped = true;
			clearTimeout(timer);

			socket.onopen = null;
			socket.onmessage = null;
			socket.onclose = null;
			socket.onerror = null;

			socket.close();
		};
	}, []);

	return { connected };
}
