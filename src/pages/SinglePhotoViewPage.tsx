import { useLocation, useParams, useSearchParams } from "react-router-dom";
import type { PhotoView } from "../analytics/types";
import SinglePhotoSection from "../components/sections/SinglePhotoSection/SinglePhotoSection";

const SinglePhotoViewPage = () => {
	const { photo_uuid } = useParams<{
		photo_uuid: string;
	}>();

	const [searchParams] = useSearchParams();
	const location = useLocation();
	const view = (location.state as { photoView?: PhotoView } | null)?.photoView;

	const accessSecret = searchParams.get("access_secret");

	return (
		<SinglePhotoSection
			key={location.key}
			photoUuid={photo_uuid ?? ""}
			accessSecret={accessSecret ?? undefined}
			view={view?.photo_id === photo_uuid ? view : undefined}
		/>
	);
};

export default SinglePhotoViewPage;
