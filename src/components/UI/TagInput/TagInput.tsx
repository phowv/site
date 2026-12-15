import { useTranslation } from "react-i18next";
import { useState } from "react";
import cl from "./TagInput.module.css";
import Input from "../Input/Input";
import Button from "../Button/Button";
import type { UploadingTagMetadata } from "../../../lib/api/photoApi";

interface TagInputProps {
	upload: (tag: UploadingTagMetadata) => Promise<void>;
}

const TagInput = ({ upload }: TagInputProps) => {
	const { t } = useTranslation();
	const [tag, setTag] = useState<UploadingTagMetadata>({ tag_name: "" });
	const [error, setError] = useState<string>("");

	const setTagName = (name: string) => {
		setTag((prev) => ({ ...prev, tag_name: name.replaceAll(/\s+/g, "").trim() }));
	};

	const setTagDescription = (desc: string) => {
		setTag((prev) => ({ ...prev, tag_description: desc }));
	};

	const validateAndUpload = async () => {
		if (tag.tag_name === "") {
			setError("tags.nameRequired");
			return;
		}

		await upload(tag);

		setTag({ tag_name: "" });
		setError("");
	};

	return (
		<div className={cl.tagInput}>
			{error && <p style={{ color: "red" }}>{t(error)}</p>}

			<form
				onSubmit={(e) => {
					e.preventDefault();
					validateAndUpload();
				}}
			>
				<Input
					placeholder={t("tags.namePlaceholder")}
					value={tag.tag_name}
					onChange={(e) => setTagName(e.target.value)}
				/>

				<Input
					placeholder={t("tags.descriptionPlaceholder")}
					value={tag.tag_description ?? ""}
					onChange={(e) => setTagDescription(e.target.value)}
				/>

				<Button>{t("common.save")}</Button>
			</form>
		</div>
	);
};

export default TagInput;
