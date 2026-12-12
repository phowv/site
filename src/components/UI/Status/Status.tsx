import React from "react";
import { useTranslation } from "react-i18next";

export const LoadingStatus = {
	undefined: "undefined",
	loading: "loading",
	loaded: "loaded",
	error: "error",
} as const;

export type LoadingStatus = (typeof LoadingStatus)[keyof typeof LoadingStatus];

interface StatusProps {
	children: React.ReactNode;
	status: LoadingStatus;
	isLoaded?: boolean;
}

const Status = ({ children, status, isLoaded }: StatusProps) => {
	const { t } = useTranslation();

	return (
		<>
			{status == "loading" && <p>{t("common.loading")}</p>}
			{(status == "error" || status == "undefined") && <p>{t("common.loadingError")}</p>}
			{status == "loaded" && (isLoaded ?? true) ? children : <p>{t("photos.empty")}</p>}
		</>
	);
};

export default Status;
