import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useState } from "react";
import { fetchTags, type PhotoTagMetadata } from "../../../lib/api/photoApi";
import cl from "./TagSelector.module.css";
import Input from "../Input/Input";
import Status, { LoadingStatus } from "../Status/Status";

interface TagSelectorProps {
	tags: string[];
	setTags: (f: (prev: string[]) => string[]) => void;
	label?: string;
}

const TagSelector = ({ tags, setTags, label }: TagSelectorProps) => {
	const { t } = useTranslation();
	const [status, setStatus] = useState<LoadingStatus>("undefined");
	const [tagsList, setTagsList] = useState<PhotoTagMetadata[]>([]);
	const [isFocusTagsList, setIsFocusTagsList] = useState<boolean>(false);
	const [tagFilter, setTagFilter] = useState<string>("");
	const [availableTagsList, setAvilableTagsList] = useState<React.ReactNode[] | undefined>();

	const selectedTagsList = useMemo(() => {
		return tagsList.filter((t) => tags.includes(t.tag_uuid));
	}, [tagsList, tags]);

	useEffect(() => {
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
	}, []);

	useEffect(() => {
		setAvilableTagsList(
			tagsList
				.filter((tag) => !selectedTagsList.includes(tag) && !tags.includes(tag.tag_uuid))
				.map((tag) => (
					<p
						key={tag.tag_uuid}
						className={cl.tagAddItem}
						onClick={() => {
							setTags((prev) => [...prev, tag.tag_uuid]);
						}}
					>
						{tag.tag_name}
					</p>
				)),
		);
	}, [tagFilter, status, selectedTagsList]);

	return (
		<div className={cl.tagSelector}>
			{label && <h2>{label}</h2>}

			<Status status={status}>
				<div
					tabIndex={-1}
					onBlur={(e) => {
						if (!e.currentTarget.contains(e.relatedTarget)) {
							setIsFocusTagsList(false);
						}
					}}
				>
					<Input
						onFocus={() => setIsFocusTagsList(true)}
						placeholder={t("tags.namePlaceholder")}
						value={tagFilter}
						onChange={(e) => setTagFilter(e.target.value)}
					/>

					{isFocusTagsList && <h4>{t("tags.available")}</h4>}

					<div className={cl.tagsList}>
						{isFocusTagsList && (
							<>
								{availableTagsList?.length == 0 ? (
									<p>{t("tags.availableEmpty")}</p>
								) : (
									<>{availableTagsList}</>
								)}
							</>
						)}
					</div>

					{isFocusTagsList && <hr />}

					{tags.length == 0 ? (
						<p>{t("tags.selectedEmpty")}</p>
					) : (
						<>
							<h4>{t("tags.selected")}</h4>
							<div className={cl.tagsList}>
								{selectedTagsList.map((tag) => (
									<p
										key={tag.tag_uuid}
										className={cl.tagRemoveItem}
										onClick={() => {
											setTags((prev) => prev.filter((t) => t !== tag.tag_uuid));
										}}
									>
										{tag.tag_name}
									</p>
								))}
							</div>
						</>
					)}
				</div>
			</Status>
		</div>
	);
};

export default TagSelector;
