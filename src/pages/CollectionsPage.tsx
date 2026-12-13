import { useTranslation } from "react-i18next";
import CollectionsSection from "../components/sections/CollectionsSection/CollectionsSection";
import Container from "../components/UI/Container/Container";
import Link from "../components/UI/Link/Link";

interface Props {
	viewSelfCollections?: boolean;
}

const CollectionsPage = ({ viewSelfCollections }: Props) => {
	const { t } = useTranslation();
	return (
		<Container>
			{viewSelfCollections && <Link to="/collection/create">{t("collections.create")}</Link>}

			<CollectionsSection viewSelfCollections={viewSelfCollections} />
		</Container>
	);
};

export default CollectionsPage;
