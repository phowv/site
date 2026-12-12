import { useRef } from "react";
import { PhotoSize, toPhotoSize, type Photo } from "../../lib/api/photoApi";
import SecureImage from "../UI/SecureImage/SecureImage";
import { MasonryGrid, type MasonryGridHandle } from "../MasonryGrid/MasonryGrid";

interface ImageSectionProps {
	photosList: Array<Photo>;
	openPhoto: (idx: number) => void;
}

const ImageSection = (props: ImageSectionProps) => {
	const masonryRef = useRef<MasonryGridHandle>(null);

	const requirePhotoSize = toPhotoSize(
		localStorage.getItem("feedImageRequireSize") ?? PhotoSize.small,
	);

	const onLoadImage = () => {
		masonryRef.current?.reflow();
	};

	return (
		<MasonryGrid
			ref={masonryRef}
			gap={4}
			columns={Number(localStorage.getItem("feedImageColumnsCount") ?? "5")}
		>
			{props.photosList.map((photoDesc, idx) => {
				return (
					<SecureImage
						key={photoDesc.photo_uuid}
						open={() => props.openPhoto(idx)}
						photoUuid={photoDesc.photo_uuid}
						photoSize={requirePhotoSize}
						accessKey={photoDesc.access_key}
						onLoad={onLoadImage}
					/>
				);
			})}
		</MasonryGrid>
	);
};

export default ImageSection;
