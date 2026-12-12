import { useTranslation } from "react-i18next";
import { useState } from "react";
import cl from "./CollectionInput.module.css";
import Input from "../Input/Input";
import Button from "../Button/Button";
import type { UploadingCollectionMetadata } from "../../../lib/api/collectionApi";
import { AccessModifier } from "../../../lib/api/types/accessModifier";

interface CollectionInputProps {
	upload: (tag: UploadingCollectionMetadata) => void;
}

const CollectionInput = ({ upload }: CollectionInputProps) => {
	const { t } = useTranslation();
	const [collection, setCollection] = useState<UploadingCollectionMetadata>({
		title: "",
		access_level: AccessModifier.private,
	});
	const [error, setError] = useState<string>("");

	const setCollectionTitle = (title: string) => {
		setCollection((prev) => ({ ...prev, title: title }));
	};

	const setCollectionDescription = (desc: string) => {
		setCollection((prev) => ({ ...prev, description: desc }));
	};

	const setCollectionAccessLevel = (level: AccessModifier) => {
		setCollection((prev) => ({ ...prev, access_level: level }));
	};

	const validateAndUpload = async () => {
		if (collection.title === "") {
			setError("collections.nameRequired");
			return;
		}

		await upload(collection);

		setCollection({ title: "", access_level: AccessModifier.private });
		setError("");
	};

	return (
		<div className={cl.tagInput}>
			<h1>{t("collections.create")}</h1>
			{error && <p style={{ color: "red" }}>{t(error)}</p>}

			<form
				onSubmit={(e) => {
					e.preventDefault();
					validateAndUpload();
				}}
			>
				<Input
					placeholder={t("collections.namePlaceholder")}
					value={collection.title}
					onChange={(e) => setCollectionTitle(e.target.value)}
				/>

				<Input
					placeholder={t("collections.descriptionPlaceholder")}
					value={collection.description ?? ""}
					onChange={(e) => setCollectionDescription(e.target.value)}
				/>

				<p>{t("access.level")}</p>
				<select
					value={collection.access_level}
					onChange={(e) => setCollectionAccessLevel(e.target.value as AccessModifier)}
				>
					<option value={AccessModifier.private}>{t("access.private")}</option>
					<option value={AccessModifier.protected}>{t("access.protected")}</option>
					<option value={AccessModifier.public}>{t("access.public")}</option>
				</select>

				<Button>{t("common.save")}</Button>
			</form>
		</div>
	);
};

export default CollectionInput;
