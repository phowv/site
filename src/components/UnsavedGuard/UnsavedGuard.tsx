import { useTranslation } from "react-i18next";
import { useBlocker } from "react-router-dom";
import FormModal from "../FormModal/FormModal";
import Button from "../UI/Button/Button";
import { useUnloadGuard } from "../../lib/hooks/useUnloadGuard";

interface UnsavedGuardProps {
	when: boolean;
	message?: string;
}

const UnsavedGuard = ({ when, message }: UnsavedGuardProps) => {
	const { t } = useTranslation();
	useUnloadGuard(when);
	const blocker = useBlocker(when);

	if (blocker.state !== "blocked") return null;

	return (
		<FormModal visible={true} close={blocker.reset}>
			<p>{message ?? t("common.unsavedChanges")}</p>
			<Button onClick={blocker.reset}>{t("common.stay")}</Button>
			<Button onClick={blocker.proceed}>{t("common.leave")}</Button>
		</FormModal>
	);
};

export default UnsavedGuard;
