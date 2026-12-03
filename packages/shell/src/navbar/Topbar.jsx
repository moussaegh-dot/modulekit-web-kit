// src/components/layout/Topbar.jsx

import { Link, useNavigate } from "react-router-dom";

import {
    MDBNavbar,
    MDBContainer,
    MDBBtn,
    MDBBadge,
    MDBDropdown,
    MDBDropdownToggle,
    MDBDropdownMenu,
    MDBDropdownItem,
    MDBIcon,
} from "mdb-react-ui-kit";

import ThemeToggle from "../ui/ThemeToggle.jsx";

import { storageUrl } from "@moussaegh-dot/modulekit-http/utils/storageUrl.js";

import { useAuth } from "@moussaegh-dot/modulekit-auth/AuthProvider.jsx";
import { getKitConfig } from "@moussaegh-dot/modulekit-engine/config/kitConfig.js";

import "./topbar.css";


// Par défaut : pas de notifications (l'application injecte son propre hook).
const useNoNotifications = () => ({ unreadCount: 0 });

/**
 * Entrée du menu utilisateur qui navigue avec React Router.
 *
 * MDBDropdownItem ne connaît ni `as` ni `to` : ces props atterrissaient sur le <li> et le lien rendu était
 * <a href="#">, donc un clic sur « Mon profil » ne changeait pas de page. Ici le lien a un vrai href
 * (clic droit, « ouvrir dans un nouvel onglet ») et la navigation se fait sans recharger l'application.
 */
function DropdownNavItem({ to, icon, badge = 0, children }) {
    const navigate = useNavigate();

    const handleClick = (event) => {
        // Clic modifié (nouvel onglet, nouvelle fenêtre) : on laisse le navigateur faire.
        if (
            event.defaultPrevented
            || event.button !== 0
            || event.metaKey
            || event.ctrlKey
            || event.shiftKey
            || event.altKey
        ) {
            return;
        }

        event.preventDefault();
        navigate(to);

        // MDB ne referme pas le menu quand le clic est annulé : on simule un clic à l'extérieur,
        // ce que son gestionnaire « mousedown » interprète comme une fermeture.
        document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    };

    return (
        <MDBDropdownItem
            link
            href={to}
            className="eg-topbar-dropdown-item"
            onClick={handleClick}
        >
            <MDBIcon icon={icon} />

            <span>
                {children}
            </span>

            {badge > 0 && (
                <MDBBadge
                    pill
                    className="ms-auto"
                >
                    {badge}
                </MDBBadge>
            )}
        </MDBDropdownItem>
    );
}

export default function Topbar({
    isDesktop,
    onToggleSidebar,
    onToggleCollapse,
    useNotifications = useNoNotifications,
    showThemeToggle = false,
}) {

    const { brand, routes } = getKitConfig();

    const {
        user,
        logout,
    } = useAuth();

    const navigate = useNavigate();


    /*
    |--------------------------------------------------------------------------
    | USER
    |--------------------------------------------------------------------------
    */

    const role =
        user?.roles?.[0]
        ?? "Utilisateur";


    const userName =
        user?.fullName
        ?? "Utilisateur";

    const userInitial =
        userName
            .charAt(0)
            .toUpperCase();

const userPhoto = storageUrl(user?.photo_profil);

// console.log("========== TOPBAR ==========");
// console.log("USER :", user);
// console.log("PHOTO_PROFIL :", user?.photo_profil);
// console.log("USER PHOTO :", userPhoto);
// console.log("============================");


    /*
    |--------------------------------------------------------------------------
    | NOTIFICATIONS
    |--------------------------------------------------------------------------
    |
    | Le hook gère :
    |
    | - le chargement du compteur depuis l'API ;
    | - les nouvelles notifications via Echo / Reverb ;
    | - la synchronisation du compteur.
    |
    */

    const {
        unreadCount,
    } = useNotifications({

        userId: user?.id,

        /*
         * Le Topbar n'a besoin que du compteur.
         *
         * On peut donc charger une petite quantité
         * de notifications.
         */
        perPage: 1,

    });


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const handleSidebarToggle = () => {

        if (isDesktop) {

            onToggleCollapse?.();

        } else {

            onToggleSidebar?.();

        }
    };


    /*
    |--------------------------------------------------------------------------
    | LOGOUT
    |--------------------------------------------------------------------------
    */

    const handleLogout = async () => {

        await logout(navigate);

    };


    /*
    |--------------------------------------------------------------------------
    | RENDER
    |--------------------------------------------------------------------------
    */

    return (

        <MDBNavbar
            light
            className="eg-topbar"
        >

            <MDBContainer
                fluid
                className="eg-topbar-container"
            >

                {/* =====================================================
                    LEFT
                ===================================================== */}

                <div className="eg-topbar-left">

                    {/* Sidebar toggle */}

                    <MDBBtn
                        type="button"
                        className="eg-topbar-toggle"
                        onClick={handleSidebarToggle}
                        aria-label={
                            isDesktop
                                ? "Réduire ou développer le menu"
                                : "Ouvrir le menu"
                        }
                    >

                        <MDBIcon icon="bars" />

                    </MDBBtn>


                    {/* Brand */}

                    <Link
                        to={routes.dashboard}
                        className="eg-topbar-brand"
                    >

                        <span className="eg-topbar-brand-icon">

                            <MDBIcon icon="car" />

                        </span>


                        <span className="eg-topbar-brand-text">

                            {brand.name}

                        </span>

                    </Link>

                </div>


                {/* =====================================================
                    RIGHT
                ===================================================== */}

                <div className="eg-topbar-right">


                    {/* =================================================
                        THEME (clair / sombre) : MainLayout themeToggle="topbar"
                    ================================================= */}

                    {showThemeToggle && <ThemeToggle variant="topbar" />}


                    {/* =================================================
                        NOTIFICATIONS
                    ================================================= */}

                    <Link
                        to={routes.notifications}
                        className="eg-topbar-action"
                        aria-label={
                            unreadCount > 0
                                ? `${unreadCount} notification(s) non lue(s)`
                                : "Notifications"
                        }
                    >

                        <MDBIcon icon="bell" />


                        {unreadCount > 0 && (

                            <MDBBadge
                                pill
                                className="eg-topbar-notification-badge"
                            >
                                {unreadCount}
                            </MDBBadge>

                        )}

                    </Link>


                    {/* =================================================
                        PROFILE DROPDOWN
                    ================================================= */}

                    <MDBDropdown>

                        <MDBDropdownToggle
                            tag="div"
                            className="eg-topbar-profile"
                        >

                            {/* Avatar */}

                        <div className="eg-topbar-avatar">

                            {userPhoto ? (
                                <img
                                    src={userPhoto}
                                    alt={`Photo de ${userName}`}
                                    className="eg-topbar-avatar-image"
                                />
                            ) : (
                                <span className="eg-topbar-avatar-initial">
                                    {userInitial}
                                </span>
                            )}

                        </div>


                            {/* User information */}

                            <div className="eg-topbar-user-info">

                                <span className="eg-topbar-user-name">

                                    {userName}

                                </span>


                                <span className="eg-topbar-user-role">

                                    {role}

                                </span>

                            </div>


                            {/* Chevron */}

                            <MDBIcon
                                icon="chevron-down"
                                className="eg-topbar-chevron"
                            />

                        </MDBDropdownToggle>


                        {/* =================================================
                            DROPDOWN
                        ================================================= */}

                        <MDBDropdownMenu
                            className="eg-topbar-dropdown"
                        >

                            {/* Header */}

                            <div className="eg-topbar-dropdown-header">

                                <div className="eg-topbar-dropdown-avatar">

                                    {userPhoto ? (
                                        <img
                                            src={userPhoto}
                                            alt={`Photo de ${userName}`}
                                            className="eg-topbar-dropdown-avatar-image"
                                        />
                                    ) : (
                                        <span className="eg-topbar-avatar-initial">
                                            {userInitial}
                                        </span>
                                    )}

                                </div>


                                <div className="eg-topbar-dropdown-user">

                                    <strong>
                                        {userName}
                                    </strong>

                                    <span>
                                        {user?.email ?? ""}
                                    </span>

                                </div>

                            </div>


                            <div className="eg-topbar-dropdown-divider" />


                            {/* Profil */}

                            <DropdownNavItem to={routes.profile} icon="user">
                                Mon profil
                            </DropdownNavItem>


                            {/* Tableau de bord */}

                            <DropdownNavItem to={routes.dashboard} icon="chart-pie">
                                Tableau de bord
                            </DropdownNavItem>


                            {/* Notifications */}

                            <DropdownNavItem to={routes.notifications} icon="bell" badge={unreadCount}>
                                Notifications
                            </DropdownNavItem>


                            <div className="eg-topbar-dropdown-divider" />


                            {/* Déconnexion */}

                            <MDBDropdownItem
                                link
                                className={[
                                    "eg-topbar-dropdown-item",
                                    "eg-topbar-dropdown-logout",
                                ].join(" ")}
                                onClick={handleLogout}
                            >

                                <MDBIcon icon="sign-out-alt" />

                                <span>
                                    Déconnexion
                                </span>

                            </MDBDropdownItem>

                        </MDBDropdownMenu>

                    </MDBDropdown>

                </div>

            </MDBContainer>

        </MDBNavbar>
    );
}
