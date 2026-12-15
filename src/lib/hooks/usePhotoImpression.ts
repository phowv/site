import { useEffect, useRef, useState } from "react";

const VISIBILITY_THRESHOLD = 0.75;
const IMPRESSION_DELAY = 1000;

type PhotoImpression = {
	photo_id: string;
	position: number;
};

export function usePhotoImpressions(
	pageViewId: string,
	onImpression: (payload: PhotoImpression) => void,
	enabled = true,
) {
	const [section, sectionRef] = useState<HTMLElement | null>(null);
	const historyRef = useRef({ pageViewId, tracked: new Set<string>() });
	const callbackRef = useRef(onImpression);

	useEffect(() => {
		callbackRef.current = onImpression;
	}, [onImpression]);

	useEffect(() => {
		if (historyRef.current.pageViewId !== pageViewId) {
			historyRef.current = { pageViewId, tracked: new Set<string>() };
		}

		if (!section || !enabled) return;

		const observed = new Map<HTMLImageElement, string>();
		const visible = new Set<HTMLImageElement>();
		const tracked = historyRef.current.tracked;
		const timers = new Map<HTMLImageElement, ReturnType<typeof setTimeout>>();

		const getKey = (image: HTMLImageElement) =>
			JSON.stringify([image.dataset.photoId, image.dataset.position]);

		const cancelTimer = (image: HTMLImageElement) => {
			const timer = timers.get(image);

			if (timer !== undefined) {
				clearTimeout(timer);
				timers.delete(image);
			}
		};

		const isEligible = (image: HTMLImageElement) =>
			observed.has(image) &&
			section.contains(image) &&
			visible.has(image) &&
			document.visibilityState === "visible" &&
			image.complete &&
			image.naturalWidth > 0;

		const startTimer = (image: HTMLImageElement) => {
			const key = getKey(image);

			if (
				tracked.has(key) ||
				timers.has(image) ||
				!isEligible(image)
			) return;

			const timer = setTimeout(() => {
				timers.delete(image);

				if (
					!isEligible(image) ||
					tracked.has(key) ||
					getKey(image) !== key
				) return;

				tracked.add(key);

				callbackRef.current({
					photo_id: image.dataset.photoId!,
					position: Number(image.dataset.position),
				});
			}, IMPRESSION_DELAY);

			timers.set(image, timer);
		};

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const image = entry.target as HTMLImageElement;

					if (!observed.has(image)) continue;

					if (
						entry.isIntersecting &&
						entry.intersectionRatio >= VISIBILITY_THRESHOLD
					) {
						visible.add(image);
						startTimer(image);
					} else {
						visible.delete(image);
						cancelTimer(image);
					}
				}
			},
			{
				root: null,
				threshold: VISIBILITY_THRESHOLD,
			},
		);

		const syncImages = () => {
			const images = new Set(
				section.querySelectorAll<HTMLImageElement>(
					"img[data-photo-id][data-position]",
				),
			);

			for (const [image, key] of observed) {
				if (!images.has(image) || getKey(image) !== key) {
					observer.unobserve(image);
					cancelTimer(image);
					visible.delete(image);
					observed.delete(image);
				}
			}

			for (const image of images) {
				if (observed.has(image)) continue;

				observed.set(image, getKey(image));
				observer.observe(image);
			}
		};

		const handleVisibilityChange = () => {
			timers.forEach(clearTimeout);
			timers.clear();
			visible.clear();

			observer.disconnect();

			if (document.visibilityState === "visible") {
				observed.forEach((_, image) => observer.observe(image));
			}
		};

		const handleImageLoad = (event: Event) => {
			if (
				event.target instanceof HTMLImageElement &&
				observed.has(event.target)
			) {
				startTimer(event.target);
			}
		};

		const handleImageError = (event: Event) => {
			if (event.target instanceof HTMLImageElement) {
				cancelTimer(event.target);
			}
		};

		const mutationObserver = new MutationObserver(syncImages);

		mutationObserver.observe(section, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["data-photo-id", "data-position"],
		});

		document.addEventListener("visibilitychange", handleVisibilityChange);
		section.addEventListener("load", handleImageLoad, true);
		section.addEventListener("error", handleImageError, true);

		syncImages();

		return () => {
			observer.disconnect();
			mutationObserver.disconnect();

			timers.forEach(clearTimeout);

			document.removeEventListener("visibilitychange", handleVisibilityChange);
			section.removeEventListener("load", handleImageLoad, true);
			section.removeEventListener("error", handleImageError, true);
		};
	}, [pageViewId, section, enabled]);

	return sectionRef;
}
