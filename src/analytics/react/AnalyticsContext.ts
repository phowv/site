import { createContext } from "react";
import type { AnalyticsClient } from "../core/AnalyticsClient";

export const AnalyticsContext = createContext<AnalyticsClient | null>(null);
