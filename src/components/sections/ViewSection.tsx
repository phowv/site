import { useState } from "react";
import ImageViewingModal from "../ImageViewingModal/ImageViewingModal";
import ImageSection from "./ImageSection";
import usePhotosList from "../../lib/hooks/usePhotosList";
import Status from "../UI/Status/Status";

interface ViewSectionProps {
	owner_login?: string;
}

const ViewSection = ({ owner_login }: ViewSectionProps) => {
	const { photosList, connected, status } = usePhotosList({ ownerLogin: owner_login });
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
		<Status status={status}>
			<p>{connected ? "Online" : "Offline"}</p>
			{currentIndex !== null && (
				<ImageViewingModal
					photoDesc={photosList[currentIndex]}
					close={closePhoto}
					next={nextPhoto}
					prev={prevPhoto}
				/>
			)}
			<ImageSection photosList={photosList} openPhoto={openPhoto} />
		</Status>
	);
};

export default ViewSection;
