import { useState, useLayoutEffect, type PropsWithChildren } from "react";
import useAuth from "../../lib/hooks/useAuth";
import { AnalyticsClient } from "../core/AnalyticsClient";
import { AnalyticsContext } from "./AnalyticsContext";

export function AnalyticsProvider({ children }: PropsWithChildren) {
	const [client] = useState(() => new AnalyticsClient());
	const { isAuth, isLoading, user } = useAuth();
	const session = isAuth && !isLoading ? (user?.login ?? null) : null;

	useLayoutEffect(() => {
		client.setSession(session);

		if (!session) return;

		const interval = setInterval(() => {
			void client.flush();
		}, 5000);

		return () => {
			clearInterval(interval);
			client.setSession(null);
		};
	}, [client, session]);

	return <AnalyticsContext.Provider value={client}>{children}</AnalyticsContext.Provider>;
}
