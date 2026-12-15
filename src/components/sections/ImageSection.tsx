import { useRef, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { PhotoSize, toPhotoSize } from "../../lib/api/photoApi";
import { PHOTO_PAGE_SIZE, type PhotosListResult } from "../../lib/hooks/usePhotosList";
import SecureImage from "../UI/SecureImage/SecureImage";
import { PhotoSkeleton } from "../UI/Image/Image";
import Button from "../UI/Button/Button";
import { MasonryGrid, type MasonryGridHandle } from "../MasonryGrid/MasonryGrid";

interface ImageSectionProps {
	list: PhotosListResult;
	openPhoto: (idx: number) => void;
	sectionRef?: Ref<HTMLElement>;
}

const ImageSection = ({ list, openPhoto, sectionRef }: ImageSectionProps) => {
	const { t } = useTranslation();
	const masonryRef = useRef<MasonryGridHandle>(null);
	const { photosList, status, isLoading, hasMore, total, error, retry, sentinelRef } = list;
	const requirePhotoSize = toPhotoSize(
		localStorage.getItem("feedImageRequireSize") ?? PhotoSize.small,
	);
	const columns = Number(localStorage.getItem("feedImageColumnsCount") ?? "5");
	const skeletonCount = isLoading
		? status === "loading"
			? PHOTO_PAGE_SIZE
			: Math.min(PHOTO_PAGE_SIZE, Math.max(0, total - photosList.length))
		: 0;

	return (
		<>
			<section ref={sectionRef} aria-busy={isLoading}>
				<MasonryGrid ref={masonryRef} gap={4} columns={columns}>
					{photosList.map((photo, idx) => (
						<div key={photo.photo_uuid}>
							<div style={{ display: "flow-root" }}>
								<SecureImage
									open={() => openPhoto(idx)}
									photoUuid={photo.photo_uuid}
									position={idx}
									photoSize={requirePhotoSize}
									accessKey={photo.access_key}
									onLoad={() => masonryRef.current?.reflow()}
								/>
							</div>
						</div>
					))}
					{Array.from({ length: skeletonCount }, (_, index) => (
						<div key={`skeleton-${index}`} aria-hidden="true">
							<div style={{ display: "flow-root" }}>
								<PhotoSkeleton />
							</div>
						</div>
					))}
				</MasonryGrid>
			</section>
			{error && (
				<div role="alert">
					<p>{t("common.loadingError")}</p>
					<Button type="button" onClick={retry} disabled={isLoading}>
						{t("common.retry")}
					</Button>
				</div>
			)}
			{!isLoading && !error && status === "loaded" && photosList.length === 0 && (
				<p>{t("photos.empty")}</p>
			)}
			{hasMore && !error && <div ref={sentinelRef} aria-hidden="true" style={{ height: 1 }} />}
		</>
	);
};

export default ImageSection;
