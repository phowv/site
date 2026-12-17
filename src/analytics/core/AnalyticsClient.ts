import axios from "axios";
import { sendAnalyticsEvents } from "../../lib/api/analyticsApi";
import { ANALYTICS_SCHEMA_VERSION, type AnalyticsEvent, type AnalyticsEventMap } from "../types";

export class AnalyticsClient {
	private readonly maxRetries = 3;
	private readonly retryDelay = 1000;

	private session: string | null = null;
	private sessionVersion = 0;
	private isFlushing = false;

	public setSession(session: string | null): void {
		if (this.session === session) return;
		this.session = session;
		this.sessionVersion++;
		this.queue = [];
	}

	private isSessionActive(version = this.sessionVersion): boolean {
		return (
			this.session !== null &&
			version === this.sessionVersion &&
			Boolean(localStorage.getItem("access_token"))
		);
	}
	private queue: AnalyticsEvent[] = [];

	public getQueueSize(): number {
		return this.queue.length;
	}

	public track<K extends keyof AnalyticsEventMap>(type: K, payload: AnalyticsEventMap[K]): void {
		if (!this.isSessionActive()) return;

		this.queue.push({
			event_id: crypto.randomUUID(),
			event_type: type,
			occurred_at: Date.now(),
			schema_version: ANALYTICS_SCHEMA_VERSION,
			payload: payload,
		} as AnalyticsEvent);
	}

	public async flush(): Promise<void> {
		if (!this.isSessionActive() || this.isFlushing || !this.queue.length) {
			return;
		}

		this.isFlushing = true;

		const version = this.sessionVersion;
		const sendingEvents = this.queue.splice(0);

		try {
			for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
				if (!this.isSessionActive(version)) return;

				try {
					await sendAnalyticsEvents(sendingEvents);
					return;
				} catch (error) {
					if (!this.isSessionActive(version)) return;

					if (axios.isAxiosError(error)) {
						const status = error.response?.status;
						if (status === 401 || status === 403) return;
						if (status === 429) {
							this.queue.unshift(...sendingEvents);
							return;
						}
					}

					if (attempt === this.maxRetries) {
						this.queue.unshift(...sendingEvents);

						console.error("Failed to send analytics events", error);
						return;
					}

					await this.delay(this.retryDelay * 2 ** attempt);
				}
			}
		} finally {
			this.isFlushing = false;
		}
	}

	private delay(ms: number): Promise<void> {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}
}
