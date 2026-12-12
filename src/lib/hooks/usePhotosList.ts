import { useEffect, useState } from "react";
import { fetchPhotos, fetchSelfPhotos, type Photo } from "../api/photoApi";
import { useWebSocket } from "./useWebSoket";
import type { PhotoLikesUpdatedEvent } from "../api/websoket";
import { LoadingStatus } from "../../components/UI/Status/Status";

interface UsePhotosListProps {
	version?: number;
	viewSelfPhotos?: boolean;
	ownerLogin?: string;
}

export interface PhotosListContext {
	photosList: Array<Photo>;
	status: LoadingStatus;
	connected: boolean;
}

const usePhotosList = ({
	version,
	viewSelfPhotos,
	ownerLogin,
}: UsePhotosListProps): PhotosListContext => {
	const [photosList, setPhotosList] = useState<Array<Photo>>([]);
	const [status, setStatus] = useState<LoadingStatus>("undefined");

	useEffect(() => {
		setStatus("loading");
		let loadingPhotos: Promise<Array<Photo>>;

		if (viewSelfPhotos) {
			loadingPhotos = fetchSelfPhotos();
		} else {
			loadingPhotos = fetchPhotos(ownerLogin);
		}

		loadingPhotos
			.then((photos) => {
				setPhotosList(photos);
				setStatus("loaded");
			})
			.catch((err) => {
				console.log("Error fetch photos: ", err);
				setStatus("error");
			});
	}, [version]);

	const updateLikes = (photoUuid: string, likesCount: number) => {
		console.log(`Update ${photoUuid} with likes ${likesCount}`);

		setPhotosList((prev) =>
			prev.map((photo) =>
				photo.photo_uuid === photoUuid
					? {
							...photo,
							likes_count: likesCount,
						}
					: photo,
			),
		);
	};

	const { connected } = useWebSocket<PhotoLikesUpdatedEvent>((event) => {
		switch (event.type) {
			case "photo.likes.updated":
				updateLikes(event.payload.photoUuid, event.payload.likesCount);
				break;
		}
	});

	return {
		photosList,
		status,
		connected,
	};
};

export default usePhotosList;
