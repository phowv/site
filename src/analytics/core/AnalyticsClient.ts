import { sendAnalyticsEvents } from "../../lib/api/analyticsApi";
import { ANALYTICS_SCHEMA_VERSION, type AnalyticsEvent, type AnalyticsEventMap } from "../types";

export class AnalyticsClient {
	private readonly maxRetries = 3;
	private readonly retryDelay = 1000;

	private isFlushing = false;
	private queue: AnalyticsEvent[] = [];

	private enabled = false;

	public setEnabled(enabled: boolean): void {
		this.enabled = enabled;

		if (!enabled) {
			this.queue = [];
		}
	}

	public getQueueSize(): number {
		return this.queue.length;
	}

	public track<K extends keyof AnalyticsEventMap>(type: K, payload: AnalyticsEventMap[K]): void {
		if (!this.enabled) return;

		this.queue.push({
			event_id: crypto.randomUUID(),
			event_type: type,
			occurred_at: Date.now(),
			schema_version: ANALYTICS_SCHEMA_VERSION,
			payload: payload,
		} as AnalyticsEvent);
	}

	public async flush(): Promise<void> {
		if (!this.enabled || this.isFlushing || !this.queue.length) {
			return;
		}

		this.isFlushing = true;

		const sendingEvents = this.queue.splice(0);

		try {
			for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
				try {
					await sendAnalyticsEvents(sendingEvents);
					return;
				} catch (error) {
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
