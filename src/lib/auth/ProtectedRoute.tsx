import { useTranslation } from "react-i18next";
import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const ProtectedRoute = () => {
	const { t } = useTranslation();
	const { isAuth, isLoading } = useAuth();

	if (isLoading) {
		return <div>{t("common.loading")}</div>;
	}

	if (!isAuth) {
		return <Navigate to="/login" replace />;
	}

	return <Outlet />;
};

export default ProtectedRoute;
