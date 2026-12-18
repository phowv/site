import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPhotos, fetchSelfPhotos, type Photo } from "../api/photoApi";
import useAuth from "./useAuth";
import { useWebSocket } from "./useWebSoket";
import type { PhotoLikesUpdatedEvent } from "../api/websoket";
import type { LoadingStatus } from "../../components/UI/Status/Status";

export const PHOTO_PAGE_SIZE = 20;

interface UsePhotosListProps {
	version?: number;
	viewSelfPhotos?: boolean;
	ownerLogin?: string;
}

export interface PhotosListResult {
	photosList: Array<Photo>;
	status: LoadingStatus;
	connected: boolean;
	total: number;
	hasMore: boolean;
	isLoading: boolean;
	error: string | null;
	sentinelRef: (node: HTMLDivElement | null) => void;
	retry: () => void;
	reload: () => void;
	updatePhotoLiked: (photoUuid: string, isLiked: boolean) => void;
}

const usePhotosList = ({
	version,
	viewSelfPhotos,
	ownerLogin,
}: UsePhotosListProps): PhotosListResult => {
	const { user, isLoading: isAuthLoading } = useAuth();
	const userLogin = user?.login;
	const [photosList, setPhotosList] = useState<Array<Photo>>([]);
	const [status, setStatus] = useState<LoadingStatus>("loading");
	const [total, setTotal] = useState(0);
	const [hasMore, setHasMore] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	const requestId = useRef(0);
	const loading = useRef(false);
	const offset = useRef(0);
	const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);

	const load = useCallback(
		async (reset: boolean) => {
			if (!reset && loading.current) return;
			const id = ++requestId.current;
			const skip = reset ? 0 : offset.current;
			loading.current = true;
			setIsLoading(true);
			setError(null);
			if (reset) setStatus("loading");

			try {
				const params = { limit: PHOTO_PAGE_SIZE, skip };
				const page = viewSelfPhotos
					? await fetchSelfPhotos(params)
					: await fetchPhotos({ ...params, ownerLogin });

				if (id !== requestId.current) return;

				offset.current = skip + page.photos.length;
				setPhotosList((prev) => {
					const next = reset ? [] : [...prev];
					const ids = new Set(next.map((photo) => photo.photo_uuid));
					for (const photo of page.photos) {
						if (ids.has(photo.photo_uuid)) continue;
						ids.add(photo.photo_uuid);
						next.push(photo);
					}
					return next;
				});
				setTotal(page.total);
				setHasMore(page.photos.length > 0 && offset.current < page.total);
				setStatus("loaded");
			} catch (err) {
				if (id !== requestId.current) return;
				setError(err instanceof Error ? err.message || "Cannot load photos" : "Cannot load photos");
				if (reset) setStatus("error");
			} finally {
				if (id === requestId.current) {
					loading.current = false;
					setIsLoading(false);
				}
			}
		},
		[viewSelfPhotos, ownerLogin],
	);

	const reload = useCallback(() => {
		offset.current = 0;
		setPhotosList([]);
		setTotal(0);
		setHasMore(true);
		void load(true);
	}, [load]);

	useEffect(() => {
		if (isAuthLoading) return;
		reload();
		return () => {
			requestId.current++;
			loading.current = false;
		};
	}, [reload, version, userLogin, isAuthLoading]);

	const { connected } = useWebSocket<PhotoLikesUpdatedEvent>((event) => {
		if (event.type === "photo.likes.updated") {
			const { photoUuid, likesCount } = event.payload;
			setPhotosList((prev) =>
				prev.map((photo) =>
					photo.photo_uuid === photoUuid ? { ...photo, likes_count: likesCount } : photo,
				),
			);
		}
	});

	useEffect(() => {
		if (!sentinel || isLoading || !hasMore || error || status !== "loaded") return;
		let active = true;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (active && entry?.isIntersecting && !loading.current) void load(false);
			},
			{ rootMargin: "300px 0px" },
		);
		observer.observe(sentinel);
		return () => {
			active = false;
			observer.disconnect();
		};
		// Observe again after a page finishes, including on tall viewports.
	}, [sentinel, isLoading, hasMore, error, status, load]);

	const retry = useCallback(() => {
		if (loading.current) return;
		void load(offset.current === 0);
	}, [load]);

	const updatePhotoLiked = useCallback((photoUuid: string, isLiked: boolean) => {
		setPhotosList((prev) =>
			prev.map((photo) =>
				photo.photo_uuid === photoUuid ? { ...photo, is_liked: isLiked } : photo,
			),
		);
	}, []);

	return {
		photosList,
		updatePhotoLiked,
		status,
		connected,
		total,
		hasMore,
		isLoading,
		error,
		retry,
		reload,
		sentinelRef: setSentinel,
	};
};

export default usePhotosList;
