import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import type { SmallPhotoInfo } from "../../lib/api/collectionApi";
import { fetchPhoto, type Photo } from "../../lib/api/photoApi";
import FormModal from "../FormModal/FormModal";
import Button from "../UI/Button/Button";
import SecureImg from "../UI/SecureImg/SecureImg";
import cl from "./LoadImageViewingModal.module.css";

interface LoadImageViewingModalProps {
	photoDesc: SmallPhotoInfo;
	close: () => void;
	next?: () => void;
	prev?: () => void;
}

const LoadImageViewingModal = ({ photoDesc, close, next, prev }: LoadImageViewingModalProps) => {
	const { t } = useTranslation();
	const [status, setStatus] = useState("empty");
	const [photo, setPhoto] = useState<Photo>();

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
	});

	useEffect(() => {
		setStatus("loading");
		fetchPhoto(photoDesc.photo_uuid, photoDesc.access_key)
			.then((photo) => {
				setPhoto(photo);
				setStatus("loaded");
			})
			.catch((err) => {
				console.log("Error fetch photos: ", err);
				setStatus("error");
			});
	}, []);

	return (
		<>
			{status == "loading" && <p>{t("common.loading")}</p>}
			{status == "error" && <p>{t("common.loadingError")}</p>}
			{status == "loaded" && photo && (
				<FormModal visible={true} close={close} next={next} prev={prev}>
					<div className={cl.imageDescription}>
						<h1>{photo.title}</h1>
						<p>
							{t("photos.owner")}{" "}
							<a href={`${window.location.origin}/profile/${photo.owner_login}`}>
								{photo.owner_login}
							</a>
						</p>
					</div>
					<p>{photo.description}</p>

					{photo.tags.length !== 0 ? (
						<div className={cl.imageTagsDiv}>
							<p>{t("tags.label")}</p>
							{photo.tags.map((tag) => (
								<p key={tag.tag_uuid} className={cl.imageTagName}>
									#{tag.tag_name}
								</p>
							))}
						</div>
					) : undefined}

					<SecureImg
						className={cl.viewingImage}
						alt={t("photos.imageAlt")}
						photoUuid={photoDesc.photo_uuid}
						accessKey={photoDesc.access_key}
					/>
					<Button onClick={close}>{t("common.doneLower")}</Button>
				</FormModal>
			)}
		</>
	);
};

export default LoadImageViewingModal;
