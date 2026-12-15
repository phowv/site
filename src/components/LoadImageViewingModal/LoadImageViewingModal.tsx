import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import type { SmallPhotoInfo } from "../../lib/api/collectionApi";
import { fetchPhoto, type Photo } from "../../lib/api/photoApi";
import FormModal from "../FormModal/FormModal";
import Button from "../UI/Button/Button";
import SecureImg, { PhotoPlaceholder } from "../UI/SecureImg/SecureImg";
import cl from "./LoadImageViewingModal.module.css";

interface LoadImageViewingModalProps {
	photoDesc: SmallPhotoInfo;
	close: () => void;
	next?: () => void;
	prev?: () => void;
}

type PhotoResult = { key: string; photo: Photo } | { key: string; error: true };

const LoadImageViewingModal = ({ photoDesc, close, next, prev }: LoadImageViewingModalProps) => {
	const { t } = useTranslation();
	const { photo_uuid, access_key } = photoDesc;
	const key = JSON.stringify([photo_uuid, access_key]);
	const [result, setResult] = useState<PhotoResult | null>(null);
	const current = result?.key === key ? result : null;
	const photo = current && "photo" in current ? current.photo : undefined;
	const failed = current !== null && "error" in current;

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				e.preventDefault();
				e.stopPropagation();
				close();
			} else if (e.key === "ArrowLeft") {
				prev?.();
			} else if (e.key === "ArrowRight") {
				next?.();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [close, next, prev]);

	useEffect(() => {
		let active = true;
		fetchPhoto(photo_uuid, access_key)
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
	}, [photo_uuid, access_key, key]);

	return (
		<FormModal visible={true} close={close} next={next} prev={prev}>
			{photo && (
				<>
					<div className={cl.imageDescription}>
						<h1>{photo.title}</h1>
						<p>
							{t("photos.owner")}{" "}
							<Link to={`/profile/${encodeURIComponent(photo.owner_login)}`}>
								{photo.owner_login}
							</Link>
						</p>
					</div>
					<p>{photo.description}</p>
					{photo.tags.length !== 0 && (
						<div className={cl.imageTagsDiv}>
							<p>{t("tags.label")}</p>
							{photo.tags.map((tag) => (
								<p key={tag.tag_uuid} className={cl.imageTagName}>
									#{tag.tag_name}
								</p>
							))}
						</div>
					)}
				</>
			)}
			{photo ? (
				<SecureImg
					className={cl.viewingImage}
					alt={t("photos.imageAlt")}
					photoUuid={photo_uuid}
					accessKey={access_key}
				/>
			) : (
				<PhotoPlaceholder
					className={cl.viewingImage}
					message={failed ? t("common.loadingError") : undefined}
				/>
			)}
			<Button onClick={close}>{t("common.doneLower")}</Button>
		</FormModal>
	);
};

export default LoadImageViewingModal;
