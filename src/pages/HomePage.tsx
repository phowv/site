import { useLocation } from "react-router-dom";
import ViewSection from "../components/sections/ViewSection";

const HomePage = () => {
	const location = useLocation();
	return (
		<>
			<ViewSection key={location.key} />
		</>
	);
};

export default HomePage;
