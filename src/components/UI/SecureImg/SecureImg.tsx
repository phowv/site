import { useTranslation } from "react-i18next";
import React from "react";
import useSecurePhoto from "../../../lib/hooks/useSecurePhoto";

interface SecureImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	photoUuid: string;
	photoSize?: string;
	accessKey: string;
	onLoad?: () => void;
}

const SecureImg = ({ photoUuid, accessKey, photoSize, onLoad, ...props }: SecureImgProps) => {
	const { t } = useTranslation();
	const src = useSecurePhoto(photoUuid, accessKey, photoSize);

	if (src === "") {
		return <p>{t("photos.notLoaded")}</p>;
	}

	return <img src={src} {...props} onLoad={onLoad} />;
};

export default SecureImg;
