import { useEffect, useRef, useState } from "react";
import ImageViewingModal from "../ImageViewingModal/ImageViewingModal";
import ImageSection from "./ImageSection";
import usePhotosList from "../../lib/hooks/usePhotosList";
import { useAnalytics } from "../../analytics/react/useAnalythics";
import { InformationSource, type PhotoView } from "../../analytics/types";
import { usePhotoAnalytics } from "../../lib/hooks/usePhotoAnalytics";

interface ViewSectionProps {
	owner_login?: string;
}

const ViewSection = ({ owner_login }: ViewSectionProps) => {
	const list = usePhotosList({ ownerLogin: owner_login });
	const { photosList, connected, status } = list;
	const [selection, setSelection] = useState<{ index: number; view: PhotoView } | null>(null);
	const currentIndex = selection?.index ?? null;
	const analytics = useAnalytics();
	const openedProfile = useRef<string | null>(null);
	const photoAnalytics = usePhotoAnalytics(
		owner_login ? InformationSource.profile : InformationSource.home,
		selection === null,
	);

	useEffect(() => {
		if (owner_login || status !== "loaded") return;
		const savedScroll = sessionStorage.getItem("home-feed-scroll");
		if (savedScroll === null) return;

		const target = Number(savedScroll);
		const frame = requestAnimationFrame(() => {
			window.scrollTo(0, target);
			if (document.documentElement.scrollHeight - window.innerHeight >= target - 1) {
				sessionStorage.removeItem("home-feed-scroll");
			}
		});

		return () => cancelAnimationFrame(frame);
	}, [owner_login, status, photosList.length]);

	useEffect(() => {
		if (!owner_login || status !== "loaded" || openedProfile.current === owner_login) return;

		openedProfile.current = owner_login;
		analytics.track("profile_open", { profile_id: owner_login });
	}, [analytics, owner_login, status]);

	const openPhoto = (index: number) => {
		const photo = photosList[index];
		if (!photo || index === currentIndex) return;

		setSelection({ index, view: photoAnalytics.openPhoto(photo.photo_uuid, index) });
	};
	const closePhoto = () => setSelection(null);
	const nextPhoto = () => {
		if (currentIndex === null || !photosList.length) return;
		openPhoto((currentIndex + 1) % photosList.length);
	};
	const prevPhoto = () => {
		if (currentIndex === null || !photosList.length) return;
		openPhoto((currentIndex - 1 + photosList.length) % photosList.length);
	};

	return (
		<section>
			<p>{connected ? "Online" : "Offline"}</p>
			{selection && photosList[selection.index] && (
				<ImageViewingModal
					photoDesc={photosList[selection.index]}
					onLikedChange={list.updatePhotoLiked}
					view={selection.view}
					close={closePhoto}
					next={nextPhoto}
					prev={prevPhoto}
				/>
			)}
			<ImageSection list={list} openPhoto={openPhoto} sectionRef={photoAnalytics.sectionRef} />
		</section>
	);
};

export default ViewSection;
