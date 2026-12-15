import { useContext } from "react";
import { AnalyticsContext } from "./AnalyticsContext";

export function useAnalytics() {
  const client = useContext(AnalyticsContext);

  if (!client) {
    throw new Error("AnalyticsProvider is missing");
  }

  return client;
}