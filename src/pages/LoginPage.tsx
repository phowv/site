import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../components/UI/Input/Input";
import Button from "../components/UI/Button/Button";
import AuthForm from "../components/AuthForm/AuthForm";
import useAuth from "../lib/hooks/useAuth";

const LoginPage = () => {
	const { t } = useTranslation();
	const { login } = useAuth();
	const navigate = useNavigate();

	const [userLogin, setuserLogin] = useState("");
	const [userPassword, setUserPassword] = useState("");
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const handleSubmit = async () => {
		await login({ login: userLogin, password: userPassword });
		setIsLoading(false);
		navigate("/");
	};

	return (
		<AuthForm
			title={t("auth.loginTitle")}
			isLoading={isLoading}
			setIsLoading={setIsLoading}
			handler={handleSubmit}
		>
			<div>
				<label>{t("auth.loginField")}</label>
				<Input
					value={userLogin}
					onChange={(e) => setuserLogin(e.target.value.trim())}
					disabled={isLoading}
					required
				/>
			</div>

			<div>
				<label>{t("auth.password")}</label>
				<Input
					type="password"
					value={userPassword}
					onChange={(e) => setUserPassword(e.target.value.trim())}
					disabled={isLoading}
					required
				/>
			</div>

			<Button disabled={userLogin === "" || userPassword === "" || isLoading} type="submit">
				{t("auth.login")}
			</Button>

			<p>
				{t("auth.noAccount")} <Link to="/register">{t("auth.register")}</Link>
			</p>
		</AuthForm>
	);
};

export default LoginPage;
