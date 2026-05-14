import { Link, Route, Routes, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfileTestPage from "./pages/ProfileTestPage";
import AccessDeniedPage from "./pages/AccessDeniedPage";
import MemberDashboardPage from "./pages/member/MemberDashboardPage";
import CreateListingPage from "./pages/member/CreateListingPage";
import MyListingsPage from "./pages/member/MyListingsPage";
import MyRequestsPage from "./pages/member/MyRequestsPage";
import ReceivedRequestsPage from "./pages/member/ReceivedRequestsPage";
import MessagesPage from "./pages/member/MessagesPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import ReviewListingsPage from "./pages/admin/ReviewListingsPage";
import ReportsPage from "./pages/admin/ReportsPage";
import UsersManagementPage from "./pages/admin/UsersManagementPage";
import CategoriesPage from "./pages/admin/CategoriesPage";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import { ROLES } from "./constants/roles";
import "./styles.css";

export default function App() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    user,
    logout,
    loadingAuth,
    hasRole
  } = useAuth();

  async function handleLogout() {
    await logout();

    navigate("/connexion", {
      state: {
        message: "Vous avez été déconnecté avec succès."
      }
    });
  }

  return (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu principal
      </a>

      <header className="site-header">
        <nav aria-label="Navigation principale">
          <Link to="/" className="brand">
            DonObjets
          </Link>

          <div className="nav-links">
            <Link to="/">Accueil</Link>

            {!loadingAuth && !isAuthenticated && (
              <>
                <Link to="/inscription">Inscription</Link>
                <Link to="/connexion">Connexion</Link>
              </>
            )}

            {!loadingAuth && isAuthenticated && (
              <>
                {hasRole(ROLES.MEMBRE) && (
                  <Link to="/espace-membre">Espace membre</Link>
                )}

                {hasRole(ROLES.ADMINISTRATEUR) && (
                  <Link to="/admin">Administration</Link>
                )}

                <Link to="/profil-test">Test profil</Link>

                <span className="nav-user">
                  {user?.prenom} {user?.nom}
                </span>

                <button
                  type="button"
                  className="logout-button"
                  onClick={handleLogout}
                >
                  Déconnexion
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      <main id="contenu" className="site-main" tabIndex="-1">
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/inscription"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            path="/connexion"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            path="/profil-test"
            element={
              <ProtectedRoute>
                <ProfileTestPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/espace-membre"
            element={
              <RoleProtectedRoute roles={[ROLES.MEMBRE, ROLES.ADMINISTRATEUR]}>
                <MemberDashboardPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/annonces/nouvelle"
            element={
              <RoleProtectedRoute roles={[ROLES.MEMBRE, ROLES.ADMINISTRATEUR]}>
                <CreateListingPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/mes-annonces"
            element={
              <RoleProtectedRoute roles={[ROLES.MEMBRE, ROLES.ADMINISTRATEUR]}>
                <MyListingsPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/mes-demandes"
            element={
              <RoleProtectedRoute roles={[ROLES.MEMBRE, ROLES.ADMINISTRATEUR]}>
                <MyRequestsPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/demandes-recues"
            element={
              <RoleProtectedRoute roles={[ROLES.MEMBRE, ROLES.ADMINISTRATEUR]}>
                <ReceivedRequestsPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/messages"
            element={
              <RoleProtectedRoute roles={[ROLES.MEMBRE, ROLES.ADMINISTRATEUR]}>
                <MessagesPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <RoleProtectedRoute roles={[ROLES.ADMINISTRATEUR]}>
                <AdminDashboardPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/admin/annonces-a-reexaminer"
            element={
              <RoleProtectedRoute roles={[ROLES.ADMINISTRATEUR]}>
                <ReviewListingsPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/admin/signalements"
            element={
              <RoleProtectedRoute roles={[ROLES.ADMINISTRATEUR]}>
                <ReportsPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/admin/utilisateurs"
            element={
              <RoleProtectedRoute roles={[ROLES.ADMINISTRATEUR]}>
                <UsersManagementPage />
              </RoleProtectedRoute>
            }
          />

          <Route
            path="/admin/categories"
            element={
              <RoleProtectedRoute roles={[ROLES.ADMINISTRATEUR]}>
                <CategoriesPage />
              </RoleProtectedRoute>
            }
          />

          <Route path="/acces-refuse" element={<AccessDeniedPage />} />
        </Routes>
      </main>
    </>
  );
}