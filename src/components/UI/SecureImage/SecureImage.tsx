import { useTranslation } from "react-i18next";
import { useState } from "react";
import type React from "react";
import { useSecurePhotoState } from "../../../lib/hooks/useSecurePhoto";
import Image, { PhotoSkeleton } from "../Image/Image";

interface SecureImageProps {
	photoUuid: string;
	photoSize?: string;
	accessKey: string;
	open: () => void;
	onLoad?: () => void;
	position?: number;
	containerStyle?: React.CSSProperties;
}

const SecureImage = ({
	photoUuid,
	photoSize,
	accessKey,
	open,
	onLoad,
	position,
	containerStyle,
}: SecureImageProps) => {
	const { t } = useTranslation();
	const { url, status } = useSecurePhotoState(photoUuid, accessKey, photoSize);
	const [failedUrl, setFailedUrl] = useState<string | null>(null);

	if (status === "error" || (url && failedUrl === url)) {
		return <PhotoSkeleton message={t("photos.notLoaded")} />;
	}
	if (status === "loading") return <PhotoSkeleton />;

	return (
		<Image
			open={open}
			src={url}
			data-photo-id={photoUuid}
			data-position={position}
			alt={t("photos.photoAlt")}
			onLoad={onLoad}
			onError={() => setFailedUrl(url)}
			containerStyle={containerStyle}
		/>
	);
};

export default SecureImage;
