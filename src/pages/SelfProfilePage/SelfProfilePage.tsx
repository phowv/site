import { useEffect, useRef } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import EditSection from "../../components/sections/EditSection/EditSection";
import useAuth from "../../lib/hooks/useAuth";
import cl from "./SelfProfilePage.module.css";
import { useAnalytics } from "../../analytics/react/useAnalythics";
import Link from "../../components/UI/Link/Link";

const SelfProfilePage = () => {
	const { t } = useTranslation();
	const { user } = useAuth();
	const analytics = useAnalytics();
	const location = useLocation();
	const openedProfile = useRef<string | null>(null);

	useEffect(() => {
		if (!user) return;

		const key = JSON.stringify([location.key, user.login]);
		if (openedProfile.current === key) return;

		openedProfile.current = key;
		analytics.track("profile_open", { profile_id: user.login });
	}, [analytics, location.key, user]);

	return (
		<div className={cl.profilePage}>
			{user ? (
				<>
					<span>
						<h1>{t("profile.userInfo")}</h1>
						<p>
							{t("profile.loginLabel")}{" "}
							<RouterLink
								className={cl.profileLink}
								to={`/profile/${encodeURIComponent(user.login)}`}
							>
								{user.login}
							</RouterLink>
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
