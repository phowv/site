import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { likePhoto, PhotoSize, type Photo } from "../../lib/api/photoApi";
import FormModal from "../FormModal/FormModal";
import Button from "../UI/Button/Button";
import SecureImg from "../UI/SecureImg/SecureImg";
import cl from "./ImageViewingModal.module.css";
import { Link, useNavigate } from "react-router-dom";
import type { PhotoView } from "../../analytics/types";
import useAuth from "../../lib/hooks/useAuth";

export interface ImageViewingModalProps {
	photoDesc: Photo;
	view: PhotoView;
	close: () => void;
	next?: () => void;
	prev?: () => void;
}

const ImageViewingModal = ({ photoDesc, view, close, next, prev }: ImageViewingModalProps) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { isAuth, isLoading } = useAuth();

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

	const handleLike = () => {
		if (isLoading) return;

		if (!isAuth) {
			close();
			navigate("/login");
			return;
		}

		likePhoto(photoDesc.photo_uuid).catch((err: string) =>
			console.error(`Failed to like photo: ${err}`),
		);
	};

	return (
		<FormModal visible={true} close={close} next={next} prev={prev}>
			<div className={cl.imageDescription}>
				<h1>{photoDesc.title}</h1>
				<p>
					{t("photos.likes")} {photoDesc.likes_count}
				</p>
				<p>
					{t("photos.owner")}{" "}
					<Link to={`/profile/${encodeURIComponent(photoDesc.owner_login)}`}>
						{photoDesc.owner_login}
					</Link>
				</p>
			</div>
			<p>{photoDesc.description}</p>

			{photoDesc.tags.length !== 0 ? (
				<div className={cl.imageTagsDiv}>
					<p>{t("tags.label")}</p>
					{photoDesc.tags.map((tag) => (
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
				photoSize={PhotoSize.medium}
			/>
			<Button onClick={close}>{t("common.doneLower")}</Button>
			<Button
				onClick={() => navigate(`/photo/${photoDesc.photo_uuid}`, { state: { photoView: view } })}
			>
				{t("photos.openFull")}
			</Button>
			<Button onClick={handleLike} disabled={isLoading}>
				{t("photos.like")}
			</Button>
		</FormModal>
	);
};

export default ImageViewingModal;
