import { useTranslation } from "react-i18next";
import { useLocation, useParams } from "react-router-dom";
import ViewSection from "../components/sections/ViewSection";

const ProfilePage = () => {
	const { t } = useTranslation();
	const { user } = useParams();
	const location = useLocation();

	return (
		<div>
			{user ? (
				<>
					<h1>{t("profile.userPhotos", { user })}</h1>
					<ViewSection key={location.key} owner_login={user} />
				</>
			) : (
				<p>{t("profile.empty")}</p>
			)}
		</div>
	);
};

export default ProfilePage;
