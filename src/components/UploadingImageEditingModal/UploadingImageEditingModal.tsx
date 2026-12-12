import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import FormModal from "../FormModal/FormModal";
import Input from "../UI/Input/Input";
import Button from "../UI/Button/Button";
import { rotateFile90 } from "../../lib/utils/imageUtils";
import TagSelector from "../UI/TagSelector/TagSelector";
import { AccessModifier } from "../../lib/api/types/accessModifier";
import type { UploadingFile } from "../../lib/api/photoApi";
import cl from "./UploadingImageEditingModal.module.css";
import useBlobUrl from "../../lib/hooks/useBlobUrl";

interface UploadingImageEditingModalProps {
	visible: boolean;
	inputFile: UploadingFile;
	updateFile: (updater: (file: UploadingFile) => UploadingFile) => void;
	close: (remove?: boolean) => void;
	next?: () => void;
	prev?: () => void;
}

const UploadingImageEditingModal = ({
	visible,
	inputFile,
	updateFile,
	close,
	next,
	prev,
}: UploadingImageEditingModalProps) => {
	const { t } = useTranslation();
	const editingFileSrc = useBlobUrl(inputFile.file);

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

	const rotateEditingImage = async (isRight: boolean) => {
		if (!inputFile) return;
		const rotated = await rotateFile90(inputFile.file, isRight);
		updateFile((prev) => ({ ...prev, file: rotated }));
	};

	const doneEditing = (isRemove: boolean = false) => {
		if (isRemove) {
			const ok = confirm(t("common.confirm"));
			if (!ok) return;

			close(true);
			return;
		}

		close();
	};

	return (
		<FormModal visible={visible} close={doneEditing} next={next} prev={prev}>
			<div className={cl.container}>
				{editingFileSrc ? (
					<img src={editingFileSrc} className={cl.image} />
				) : (
					<p>{t("photos.editing")}</p>
				)}

				<div>
					<p>{t("photos.fileName", { name: inputFile.file.name })}</p>
					<p>{t("photos.fileSize", { size: Math.round(inputFile.file.size / 1024) })}</p>

					<div className={cl.options}>
						<label>
							{t("photos.enterTitle")}
							<Input
								placeholder={t("photos.titlePlaceholder")}
								value={inputFile.metadata.title ?? ""}
								onChange={(e) =>
									updateFile((prev) => ({
										...prev,
										metadata: { ...prev.metadata, title: e.target.value },
									}))
								}
							/>
						</label>

						<label>
							{t("photos.enterDescription")}
							<Input
								placeholder={t("photos.descriptionPlaceholder")}
								value={inputFile.metadata.description ?? ""}
								onChange={(e) =>
									updateFile((prev) => ({
										...prev,
										metadata: { ...prev.metadata, description: e.target.value },
									}))
								}
							/>
						</label>

						<label className={cl.options_text}>
							{t("access.level")}
							<select
								className={cl.options_text}
								value={inputFile.metadata.access_level}
								onChange={(e) =>
									updateFile((prev) => ({
										...prev,
										metadata: { ...prev.metadata, access_level: e.target.value as AccessModifier },
									}))
								}
							>
								<option value={AccessModifier.private}>{t("access.privateLower")}</option>
								<option value={AccessModifier.protected}>{t("access.protectedLower")}</option>
								<option value={AccessModifier.public}>{t("access.publicLower")}</option>
							</select>
						</label>
					</div>

					<TagSelector
						label={t("tags.title")}
						tags={inputFile.metadata.tag_uuids ?? []}
						setTags={(tagsModify) =>
							updateFile((prev) => ({
								...prev,
								metadata: {
									...prev.metadata,
									tag_uuids: tagsModify(prev.metadata.tag_uuids ?? []),
								},
							}))
						}
					/>

					<br />
					<Button onClick={() => rotateEditingImage(false)}>{t("photos.rotateLeft")}</Button>
					<Button onClick={() => rotateEditingImage(true)}>{t("photos.rotateRight")}</Button>
					<br />
					<Button onClick={() => doneEditing(true)}>{t("common.remove")}</Button>
					<Button onClick={() => doneEditing()}>{t("common.done")}</Button>
				</div>
			</div>
		</FormModal>
	);
};

export default UploadingImageEditingModal;
