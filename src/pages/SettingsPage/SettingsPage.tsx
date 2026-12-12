import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { PhotoSize } from "../../lib/api/photoApi";
import cl from "./SettingsPage.module.css";
import { applyTheme, type ThemeMode } from "../../lib/utils/themeUtils";
import Container from "../../components/UI/Container/Container";

const SettingsPage = () => {
	const { t, i18n } = useTranslation();

	const [feedImageColumnsCount, setFeedImageColumnsCount] = useState(
		() => localStorage.getItem("feedImageColumnsCount") ?? "5",
	);
	const [themeMode, setThemeMode] = useState<ThemeMode>(
		(localStorage.getItem("theme-mode") || "system") as ThemeMode,
	);

	useEffect(() => {
		const apply = () => applyTheme(themeMode);
		apply();

		if (themeMode === "system") {
			const mq = window.matchMedia("(prefers-color-scheme: dark)");
			mq.addEventListener("change", apply);
			return () => mq.removeEventListener("change", apply);
		}
	}, [themeMode]);

	return (
		<Container className={cl.container}>
			<label className={cl.settings_line}>
				<p>{t("settings.columnsCount", { columns: feedImageColumnsCount })}</p>
				<input
					type="range"
					min="2"
					max="12"
					onChange={(e) => {
						const value = e.target.value;
						setFeedImageColumnsCount(value);
						localStorage.setItem("feedImageColumnsCount", value);
						localStorage.setItem("feedImageRequireSize", PhotoSize.small);
					}}
					value={feedImageColumnsCount}
				/>
			</label>

			<label className={cl.settings_line}>
				<p>{t("settings.themeMode")} </p>
				<select
					value={themeMode}
					onChange={(e) => {
						setThemeMode(e.target.value as ThemeMode);
						localStorage.setItem("theme-mode", e.target.value);
					}}
					className={cl.settings_droplist}
				>
					<option value="system">{t("settings.system")}</option>
					<option value="light">{t("settings.light")}</option>
					<option value="dark">{t("settings.dark")}</option>
				</select>
			</label>
			<label className={cl.settings_line}>
				<p>{t("settings.language")}</p>
				<select
					aria-label="Language"
					value={i18n.resolvedLanguage}
					onChange={(e) => i18n.changeLanguage(e.target.value)}
					className={cl.settings_droplist}
				>
					<option value="ru">Русский</option>
					<option value="en">English</option>
				</select>
			</label>
		</Container>
	);
};

export default SettingsPage;
