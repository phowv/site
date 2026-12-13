import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Input from "../components/UI/Input/Input";
import Button from "../components/UI/Button/Button";
import { verifyUser } from "../lib/api/authApi";
import AuthForm from "../components/AuthForm/AuthForm";

const VerificaticationPage = () => {
	const { t } = useTranslation();
	const [code, setCode] = useState("");
	const navigate = useNavigate();
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const handleSubmit = async () => {
		const userLogin = localStorage.getItem("register_user_login");
		if (userLogin === null) {
			throw new Error("registration user not found");
		}

		await verifyUser({ login: userLogin, code: code });
		navigate("/login");
	};

	return (
		<AuthForm
			title={t("auth.verificationTitle")}
			isLoading={isLoading}
			setIsLoading={setIsLoading}
			handler={handleSubmit}
		>
			<div>
				<label>{t("auth.verificationCode")}</label>
				<Input
					value={code}
					onChange={(e) => setCode(e.target.value.trim())}
					disabled={isLoading}
					required
				/>
			</div>

			<Button disabled={code === "" || isLoading} type="submit">
				{t("auth.verify")}
			</Button>
		</AuthForm>
	);
};

export default VerificaticationPage;
