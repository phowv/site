import { useTranslation } from "react-i18next";
import { NavLink, Outlet } from "react-router-dom";
import Header from "../components/Header/Header";
import cl from "./MainLayout.module.css";
import useAuth from "../lib/hooks/useAuth";
import Link from "../components/UI/Link/Link";
import A from "../components/UI/A/A";

export default function MainLayout() {
	const { t } = useTranslation();
	const { isAuth, user, logout } = useAuth();

	return (
		<div className={cl.page}>
			<Header>
				<nav className={cl.header__nav_list}>
					<NavLink to="/">
						<img className={cl.header__home_icon} src="/ico.svg" alt={t("nav.home")} />
					</NavLink>
					<Link to="/collections">{t("nav.collections")}</Link>
					<Link to="/settings">{t("nav.settings")}</Link>
					<Link to="/profile">{t("nav.profile")}</Link>
					<Link to="/create">{t("nav.create")}</Link>
					{/* <Link  to="/tags">Tags</Link> */}

					{isAuth ? (
						<>
							<p>{t("nav.greeting", { login: user?.login ?? "" })}</p>
							<A onClick={logout}>{t("auth.logout")}</A>
						</>
					) : (
						<>
							<Link to="/login">{t("auth.login")}</Link>
							<Link to="/register">{t("auth.register")}</Link>
						</>
					)}
				</nav>
			</Header>

			<main className={cl.content}>
				<Outlet />
			</main>
		</div>
	);
}
