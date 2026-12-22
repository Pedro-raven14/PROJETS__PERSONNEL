import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import Login from "./Pages/Connexion/Login";
import Directeur from "./Pages/Directeur/Directeur";
import Formateur from "./Pages/Formateurs/Formateur";
import Etudiant from "./Pages/Etudiants/Etudiant";
import ChangePassword from "./Pages/Connexion/ChangePassword";

const getToken = (): string | null => localStorage.getItem("token");
const setToken = (t: string) => localStorage.setItem("token", t);
const clearToken = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};
type SessionUser = { sub: number; email: string; role: string; mustChangePassword?: boolean };

const getUser = (): SessionUser | null => {
    try {
        const token = getToken();
        if (!token) return null;
        return jwtDecode<SessionUser>(token);
    } catch {
        return null;
    }
};

type PrivateRouteProps = {
    children: React.ReactNode;
    role?: string;
};

const PrivateRoute = ({ children, role }: PrivateRouteProps) => {
    const user = getUser();

    if (!user) return <Navigate to="/login" replace />;

    if (user.mustChangePassword && window.location.pathname !== "/change-password") {
        return <Navigate to="/change-password" replace />;
    }

    if (role && user.role !== role) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const Container = () => {
    // Relu à chaque navigation : après une connexion ou une déconnexion,
    // l'utilisateur affiché et les redirections suivent le jeton courant.
    useLocation();
    const user = getUser();

    return (
        <Routes>
            <Route
                path="/change-password"
                element={
                    <PrivateRoute>
                        <ChangePassword />
                    </PrivateRoute>
                }
            />
            {/* Redirection initiale */}
            <Route
                path="/"
                element={
                    user ? (
                        (user.role === "directeur") ? (
                            <Navigate to="/directeur" />
                        ) : (user.role === "formateur") ? (
                            <Navigate to="/formateur" />
                        ) : (
                            <Navigate to="/etudiant" />
                        )
                    ) : (
                        <Navigate to="/login" />
                    )
                }
            />
            {/* Page login */}
            <Route path="/login" element={<Login setToken={setToken} />} />

            {/* Dashboards */}
            <Route
                path="/directeur/*"
                element={
                    <PrivateRoute role="directeur">
                        <Directeur user={user} clearToken={clearToken} />
                    </PrivateRoute>
                }
            />

            <Route
                path="/formateur/*"
                element={
                    <PrivateRoute role="formateur">
                        <Formateur user={user} clearToken={clearToken} />
                    </PrivateRoute>
                }
            />

            <Route
                path="/etudiant/*"
                element={
                    <PrivateRoute role="etudiant">
                        <Etudiant clearToken={clearToken} user={user} />
                    </PrivateRoute>
                }
            />
        </Routes>
    )
}

export default Container