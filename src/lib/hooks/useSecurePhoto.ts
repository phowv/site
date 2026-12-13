import { useEffect, useState } from "react";
import { getPhotoUrl } from "../api/photoApi";
import { photoCache, toKey } from "../cache/photoCache";

interface PhotoLoadState {
	url: string;
	status: "loading" | "loaded" | "error";
}

const pending = new Map<string, Promise<string>>();

export function useSecurePhotoState(
	photoUuid: string,
	accessKey: string,
	photoSize?: string,
): PhotoLoadState {
	const cacheKey = toKey(photoUuid, photoSize);
	const requestKey = JSON.stringify([cacheKey, accessKey]);
	const [result, setResult] = useState<(PhotoLoadState & { key: string }) | null>(null);

	useEffect(() => {
		let active = true;
		const cached = photoCache.get(cacheKey);
		if (cached) {
			setResult({ key: requestKey, url: cached, status: "loaded" });
			return;
		}

		let request = pending.get(requestKey);
		if (!request) {
			request = getPhotoUrl(photoUuid, accessKey, photoSize)
				.then((url) => {
					photoCache.set(cacheKey, url);
					return url;
				})
				.finally(() => pending.delete(requestKey));
			pending.set(requestKey, request);
		}

		request
			.then((url) => {
				if (active) setResult({ key: requestKey, url, status: "loaded" });
			})
			.catch((err) => {
				if (active) {
					console.error("Error loading image secure src:", err);
					setResult({ key: requestKey, url: "", status: "error" });
				}
			});

		return () => {
			active = false;
		};
	}, [photoUuid, accessKey, photoSize, cacheKey, requestKey]);

	return result?.key === requestKey ? result : { url: "", status: "loading" };
}

const useSecurePhoto = (photoUuid: string, accessKey: string, photoSize?: string): string =>
	useSecurePhotoState(photoUuid, accessKey, photoSize).url;

export default useSecurePhoto;
