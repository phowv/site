import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { fetchTags, uploadTag, type Tag, type UploadingTagMetadata } from "../lib/api/photoApi";
import TagsList from "../components/TagsList/TagsList";
import TagInput from "../components/UI/TagInput/TagInput";

const TagsPage = () => {
	const { t } = useTranslation();
	const [status, setStatus] = useState("empty");
	const [tagsList, setTagsList] = useState<Tag[]>([]);

	const loadTags = () => {
		setStatus("loading");
		fetchTags()
			.then((loaded_tags) => {
				setTagsList(loaded_tags);
				setStatus("loaded");
			})
			.catch((err) => {
				console.log("Error fetch tags: ", err);
				setStatus("error");
			});
	};

	useEffect(() => {
		loadTags();
	}, []);

	const handleUpload = async (tag: UploadingTagMetadata) => {
		try {
			await uploadTag(tag);
			loadTags();
		} catch (err) {
			console.error(err);
		}
	};

	return (
		<section>
			{status == "loading" && <p>{t("tags.loading")}</p>}
			{status == "error" && <p>{t("tags.loadingError")}</p>}
			{status == "loaded" && (
				<>
					<TagInput upload={handleUpload} />
					<TagsList tags={tagsList} />
				</>
			)}
		</section>
	);
};

export default TagsPage;
