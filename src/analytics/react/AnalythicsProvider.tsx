import { useState, useEffect, useLayoutEffect, type PropsWithChildren } from "react";
import useAuth from "../../lib/hooks/useAuth";
import { AnalyticsClient } from "../core/AnalyticsClient";
import { AnalyticsContext } from "./AnalyticsContext";

export function AnalyticsProvider({ children }: PropsWithChildren) {
	const { isAuth, isLoading } = useAuth();
	const [client] = useState(() => new AnalyticsClient());

	const enabled = isAuth && !isLoading;

	useLayoutEffect(() => {
		client.setEnabled(enabled);

		return () => client.setEnabled(false);
	}, [client, enabled]);

	useEffect(() => {
		if (!enabled) return;

		const interval = setInterval(() => {
			void client.flush();
		}, 5000);

		return () => clearInterval(interval);
	}, [client, enabled]);

	return (
		<AnalyticsContext.Provider value={client}>
			{children}
		</AnalyticsContext.Provider>
	);
}