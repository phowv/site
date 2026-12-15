import { useTranslation } from "react-i18next";
import type { UploadingFile } from "../../lib/api/photoApi";
import useBlobUrl from "../../lib/hooks/useBlobUrl";
import classes from "./UploadImage.module.css";

interface UploadImageProps {
	file: UploadingFile;
	setEditing: (fileName: string) => void;
	onLoad?: () => void;
}

const UploadImage = ({ file, setEditing, onLoad }: UploadImageProps) => {
	const { t } = useTranslation();
	const fileUrl = useBlobUrl(file.file);

	const onImageClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
		e.preventDefault();
		setEditing(file.file.name);
	};

	const borderStyle = {
		pending: undefined,
		uploading: "2px solid yellow",
		uploaded: "2px solid green",
		error: "2px solid red",
		"": undefined,
	};

	return (
		<button
			type="button"
			onClick={onImageClick}
			className={classes.uploadImage}
			style={{ border: borderStyle[file.status ?? ""] }}
		>
			<img src={fileUrl} alt={t("photos.photoAlt")} onLoad={onLoad} />
			<p>{file.file.name}</p>
			<p>{t("photos.size", { size: Math.round(file.file.size / 1024) })}</p>
			{file.metadata.title ? <p>{t("photos.titleValue", { title: file.metadata.title })}</p> : null}
		</button>
	);
};

export default UploadImage;
