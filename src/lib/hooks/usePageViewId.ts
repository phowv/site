import { useState } from "react";

export function usePageViewId(): string {
	const [pageViewId] = useState(() => crypto.randomUUID());

	return pageViewId;
}
