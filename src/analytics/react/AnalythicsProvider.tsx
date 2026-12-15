import { useState, useEffect, type PropsWithChildren } from "react";

import { AnalyticsClient } from "../core/AnalyticsClient";
import { AnalyticsContext } from "./AnalyticsContext";

export function AnalyticsProvider({ children }: PropsWithChildren) {
  const [client] = useState(
    () => new AnalyticsClient()
  );

  useEffect(() => {
    const interval = setInterval(() => {
      void client.flush();
    }, 5000);

    return () => clearInterval(interval);
  }, [client]);

  return (
    <AnalyticsContext.Provider value={client}>
      {children}
    </AnalyticsContext.Provider>
  );
}