import type { AnalyticsEvent } from "../../analytics/types";
import { api } from "./axios";

export const sendAnalyticsEvents = (events: AnalyticsEvent[]): Promise<void> => {
	return api.post("/analytics/events", { events });
};
