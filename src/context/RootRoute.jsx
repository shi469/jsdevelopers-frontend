import { useAuth } from "../context/AuthContext";
import Home from "../pages/Home";
import Landing from "../pages/Landing";

function RootRoute() {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Home /> : <Landing />;
}

export default RootRoute;