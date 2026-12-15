import { useRef } from "react";
import { useAnalytics } from "../../analytics/react/useAnalythics";
import type { InformationSource, PhotoContext, PhotoView } from "../../analytics/types";
import { usePageViewId } from "./usePageViewId";
import { usePhotoImpressions } from "./usePhotoImpression";
import useAuth from "./useAuth";

export function usePhotoAnalytics(source: InformationSource, enabled: boolean) {
	const analytics = useAnalytics();
	const pageViewId = usePageViewId();
	const impressions = useRef(new Map<string, PhotoContext>());
	const { isAuth, isLoading } = useAuth();

	const getContext = (photoId: string, position: number): PhotoContext => {
		const key = JSON.stringify([photoId, position]);
		const existing = impressions.current.get(key);
		if (existing) return existing;

		const context: PhotoContext = {
			photo_id: photoId,
			source,
			position,
			impression_id: crypto.randomUUID(),
		};

		impressions.current.set(key, context);
		return context;
	};

	const sectionRef = usePhotoImpressions(
		pageViewId,
		({ photo_id, position }) => {
			analytics.track("photo_impression", getContext(photo_id, position));
		},
		enabled && isAuth && !isLoading,
	);

	const openPhoto = (photoId: string, position: number): PhotoView => {
		const view: PhotoView = {
			...getContext(photoId, position),
			view_id: crypto.randomUUID(),
		};

		analytics.track("photo_click", view);
		return view;
	};

	return { sectionRef, openPhoto };
}
