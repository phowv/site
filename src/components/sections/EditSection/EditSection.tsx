import ImageSection from "../ImageSection";
import { useState } from "react";
import ImageEditingModal from "../../ImageEditingModal/ImageEditingModal";
import usePhotosList from "../../../lib/hooks/usePhotosList";

const EditSection = () => {
	const [version, setVersion] = useState(0);
	const list = usePhotosList({ version, viewSelfPhotos: true });
	const { photosList } = list;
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
			{currentIndex !== null && photosList[currentIndex] && (
				<ImageEditingModal
					photoDesc={photosList[currentIndex]}
					close={closePhoto}
					onChangePhoto={() => setVersion((v) => v + 1)}
					next={nextPhoto}
					prev={prevPhoto}
				/>
			)}
			<ImageSection openPhoto={openPhoto} list={list} />
		</>
	);
};

export default EditSection;
