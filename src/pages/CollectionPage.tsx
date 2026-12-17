import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import { fetchCollection, type Collection } from "../lib/api/collectionApi";
import SecureImage from "../components/UI/SecureImage/SecureImage";
import { toPhotoSize } from "../lib/api/photoApi";
import LoadImageViewingModal from "../components/LoadImageViewingModal/LoadImageViewingModal";
import Link from "../components/UI/Link/Link";
import { useAnalytics } from "../analytics/react/useAnalythics";
import { InformationSource } from "../analytics/types";
import { usePhotoAnalytics } from "../lib/hooks/usePhotoAnalytics";
import Container from "../components/UI/Container/Container";

const CollectionPage = () => {
	const location = useLocation();
	return <CollectionView key={location.key} />;
};

const CollectionView = () => {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();

	const accessSecret = searchParams.get("access_secret");

	const { collection_uuid } = useParams();

	const [status, setStatus] = useState("empty");
	const [collection, setCollection] = useState<Collection>();
	const [currentIndex, setCurrentIndex] = useState<number | null>(null);

	const analytics = useAnalytics();
	const openedCollection = useRef<string | null>(null);
	const photoAnalytics = usePhotoAnalytics(InformationSource.collection, currentIndex === null);

	const requirePhotoSize = toPhotoSize(localStorage.getItem("feedImageRequireSize") ?? "");

	useEffect(() => {
		let active = true;
		setStatus("loading");
		fetchCollection(collection_uuid ?? "", accessSecret ?? undefined)
			.then((collection) => {
				if (!active) return;
				setCollection(collection);
				setStatus("loaded");
			})
			.catch((err) => {
				if (!active) return;
				console.log("Error fetch collection: ", err);
				setStatus("error");
			});
		return () => {
			active = false;
		};
	}, [collection_uuid, accessSecret]);

	useEffect(() => {
		if (
			status !== "loaded" ||
			!collection ||
			openedCollection.current === collection.collection_uuid
		)
			return;

		openedCollection.current = collection.collection_uuid;
		analytics.track("collection_open", { collection_id: collection.collection_uuid });
	}, [analytics, collection, status]);

	const openPhoto = (index: number) => {
		const photo = collection?.photos[index];
		if (!photo || index === currentIndex) return;

		photoAnalytics.openPhoto(photo.photo_uuid, index);
		setCurrentIndex(index);
	};

	const nextPhoto = () => {
		if (currentIndex === null || !collection?.photos.length) return;

		openPhoto((currentIndex + 1) % collection.photos.length);
	};
	const prevPhoto = () => {
		if (currentIndex === null || !collection?.photos.length) return;

		const len = collection.photos.length;
		openPhoto((currentIndex - 1 + len) % len);
	};

	return (
		<Container>
			{currentIndex !== null && collection && (
				<LoadImageViewingModal
					photoDesc={collection.photos[currentIndex]}
					close={() => setCurrentIndex(null)}
					next={nextPhoto}
					prev={prevPhoto}
				/>
			)}

			<Link to="/collections">{t("common.back")}</Link>
			{status == "loading" && <p>{t("common.loading")}</p>}
			{status == "error" && <p>{t("common.loadingError")}</p>}
			{status == "loaded" && collection && (
				<>
					<h1>{collection.title}</h1>
					{collection.photos.length == 0 ? (
						<p>{t("photos.empty")}</p>
					) : (
						<section
							ref={photoAnalytics.sectionRef}
							style={{
								margin: "10px",
								columnCount: localStorage.getItem("feedImageColumnsCount") ?? "5",
								columnWidth: "140px",
								columnGap: "5px",
							}}
						>
							{collection.photos.map((photoDesc, idx) => (
								<SecureImage
									key={photoDesc.photo_uuid}
									open={() => openPhoto(idx)}
									position={idx}
									photoUuid={photoDesc.photo_uuid}
									photoSize={requirePhotoSize}
									accessKey={photoDesc.access_key}
								/>
							))}
						</section>
					)}
				</>
			)}
		</Container>
	);
};

export default CollectionPage;
