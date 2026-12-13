import { useState } from "react";
import ImageViewingModal from "../ImageViewingModal/ImageViewingModal";
import ImageSection from "./ImageSection";
import usePhotosList from "../../lib/hooks/usePhotosList";

interface ViewSectionProps {
	owner_login?: string;
}

const ViewSection = ({ owner_login }: ViewSectionProps) => {
	const list = usePhotosList({ ownerLogin: owner_login });
	const { photosList, connected } = list;
	const [currentIndex, setCurrentIndex] = useState<number | null>(null);

	const openPhoto = (index: number) => setCurrentIndex(index);
	const closePhoto = () => setCurrentIndex(null);
	const nextPhoto = () => {
		if (currentIndex === null) return;

		setCurrentIndex((prev) => (prev === null ? null : (prev + 1) % photosList.length));
	};
	const prevPhoto = () => {
		if (currentIndex === null) return;
		setCurrentIndex((prev) =>
			prev === null ? null : (prev - 1 + photosList.length) % photosList.length,
		);
	};

	return (
		<>
			<p>{connected ? "Online" : "Offline"}</p>
			{currentIndex !== null && photosList[currentIndex] && (
				<ImageViewingModal
					photoDesc={photosList[currentIndex]}
					close={closePhoto}
					next={nextPhoto}
					prev={prevPhoto}
				/>
			)}
			<ImageSection list={list} openPhoto={openPhoto} />
		</>
	);
};

export default ViewSection;
