import { useTranslation } from "react-i18next";
const NotFoundPage = () => {
	const { t } = useTranslation();
	return <h1>{t("common.notFound")}</h1>;
};

export default NotFoundPage;
