import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { fetchPhoto, PhotoSize, type Photo } from "../../../lib/api/photoApi";
import SecureImg, { PhotoPlaceholder } from "../../UI/SecureImg/SecureImg";
import cl from "./SinglePhotoSection.module.css";
import { useAnalytics } from "../../../analytics/react/useAnalythics";
import { InformationSource, type PhotoView } from "../../../analytics/types";
import Button from "../../UI/Button/Button";

interface SinglePhotoSection {
	photoUuid: string;
	accessSecret?: string;
	view?: PhotoView;
}

type PhotoResult = { key: string; photo: Photo } | { key: string; error: true };

const SinglePhotoSection = ({ photoUuid, accessSecret, view }: SinglePhotoSection) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const analytics = useAnalytics();
	const [photoView] = useState<PhotoView>(
		() =>
			view ?? {
				photo_id: photoUuid,
				source: InformationSource.direct,
				impression_id: crypto.randomUUID(),
				view_id: crypto.randomUUID(),
			},
	);
	const originalOpened = useRef(false);

	const trackOriginalOpen = () => {
		if (originalOpened.current) return;

		originalOpened.current = true;
		analytics.track("photo_original_open", photoView);
	};
	const key = JSON.stringify([photoUuid, accessSecret]);
	const [result, setResult] = useState<PhotoResult | null>(null);
	const current = result?.key === key ? result : null;
	const photo = current && "photo" in current ? current.photo : undefined;
	const failed = current !== null && "error" in current;

	useEffect(() => {
		if (!photoUuid) return;
		let active = true;
		fetchPhoto(photoUuid, accessSecret)
			.then((photo) => {
				if (active) setResult({ key, photo });
			})
			.catch((err) => {
				if (active) {
					console.error("Error fetch photos:", err);
					setResult({ key, error: true });
				}
			});
		return () => {
			active = false;
		};
	}, [photoUuid, accessSecret, key]);

	if (!photoUuid) return <Navigate to="/notfound" replace />;

	return (
		<div className={cl.wrapper}>
			<Button className={cl.button} onClick={() => navigate(-1)}>
				{t("common.back")}
			</Button>
			{photo ? (
				<SecureImg
					className={cl.image}
					alt={t("photos.imageAlt")}
					photoUuid={photo.photo_uuid}
					accessKey={photo.access_key}
					photoSize={PhotoSize.raw}
					onLoad={trackOriginalOpen}
				/>
			) : (
				<PhotoPlaceholder
					className={cl.image}
					message={failed ? t("common.loadingError") : undefined}
				/>
			)}
		</div>
	);
};

export default SinglePhotoSection;
