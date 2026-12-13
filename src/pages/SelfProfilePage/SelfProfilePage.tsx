import { useTranslation } from "react-i18next";
import EditSection from "../../components/sections/EditSection/EditSection";
import useAuth from "../../lib/hooks/useAuth";
import cl from "./SelfProfilePage.module.css";
import Link from "../../components/UI/Link/Link";

const SelfProfilePage = () => {
	const { t } = useTranslation();
	const { user } = useAuth();

	return (
		<div className={cl.profilePage}>
			{user ? (
				<>
					<span>
						<h1>{t("profile.userInfo")}</h1>
						<p>
							{t("profile.loginLabel")}{" "}
							<a
								className={cl.profileLink}
								href={`${window.location.origin}/profile/${user.login}`}
							>
								{user.login}
							</a>
						</p>
						<p>{t("profile.email", { email: user.email })}</p>
						<p>
							{t("profile.description", {
								description:
									user.description === "not loaded"
										? t("profile.descriptionNotLoaded")
										: user.description,
							})}
						</p>
						<Link className={cl.nav_link} to="/collections/my">
							{t("nav.collections")}
						</Link>
					</span>

					<span>
						<h2>{t("profile.yourPhotos")}</h2>
						<EditSection />
					</span>
				</>
			) : (
				<p>{t("profile.empty")}</p>
			)}
		</div>
	);
};

export default SelfProfilePage;
