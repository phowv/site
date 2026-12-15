import type { TFunction } from "i18next";

// Translate known client-side error messages; retain server-provided details.
export function translateError(t: TFunction, message: string): string {
	switch (message) {
		case "Unknown error":
			return t("errors.unknown");
		case "Login failed":
			return t("errors.loginFailed");
		case "Unexpected error":
			return t("errors.unexpected");
		case "registration user not found":
			return t("errors.registrationUserNotFound");
		case "<unknown error>":
			return t("errors.unknownDetail");
	}

	const registrationPrefix = "regisration error: ";
	if (message.startsWith(registrationPrefix)) {
		return t("errors.registration", { message: message.slice(registrationPrefix.length) });
	}

	return message;
}
