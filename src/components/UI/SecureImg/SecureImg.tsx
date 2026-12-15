import { useTranslation } from "react-i18next";
import { useState } from "react";
import type React from "react";
import { useSecurePhotoState } from "../../../lib/hooks/useSecurePhoto";
import { PhotoSkeleton } from "../Image/Image";
import cl from "./SecureImg.module.css";

interface SecureImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	photoUuid: string;
	photoSize?: string;
	accessKey: string;
}

function Placeholder({ message }: { message?: string }) {
	return (
		<div className={cl.placeholder}>
			<PhotoSkeleton message={message} />
		</div>
	);
}

export function PhotoPlaceholder({ className, message }: { className?: string; message?: string }) {
	const { t } = useTranslation();
	return (
		<div
			className={[cl.frame, className].filter(Boolean).join(" ")}
			aria-busy={!message}
			aria-label={message ? undefined : t("photos.loading")}
		>
			<Placeholder message={message} />
		</div>
	);
}

interface LoadedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	url: string;
}

function LoadedImage({ url, className, onLoad, onError, ...props }: LoadedImageProps) {
	const { t } = useTranslation();
	const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

	return (
		<div
			className={[cl.frame, className].filter(Boolean).join(" ")}
			aria-busy={status === "loading"}
		>
			{status !== "loaded" && (
				<Placeholder message={status === "error" ? t("photos.notLoaded") : undefined} />
			)}
			{status !== "error" && (
				<img
					{...props}
					src={url}
					className={status === "loaded" ? undefined : cl.pending}
					onLoad={(event) => {
						setStatus("loaded");
						onLoad?.(event);
					}}
					onError={(event) => {
						setStatus("error");
						onError?.(event);
					}}
				/>
			)}
		</div>
	);
}

const SecureImg = ({ photoUuid, accessKey, photoSize, className, ...props }: SecureImgProps) => {
	const { t } = useTranslation();
	const { url, status } = useSecurePhotoState(photoUuid, accessKey, photoSize);

	if (status !== "loaded" || !url) {
		return (
			<PhotoPlaceholder
				className={className}
				message={status === "error" ? t("photos.notLoaded") : undefined}
			/>
		);
	}

	return <LoadedImage key={url} url={url} className={className} {...props} />;
};

export default SecureImg;
