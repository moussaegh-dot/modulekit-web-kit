import ComponentRegistry from "@moussaegh-dot/modulekit-engine/registries/ComponentRegistry.js";

import CrudPage from "./CrudPage.jsx";
import NotificationsPage from "./system/NotificationsPage.jsx";
import SettingsPage from "./system/SettingsPage.jsx";
import ActivityPage from "./system/ActivityPage.jsx";
import SecurityPage from "./system/SecurityPage.jsx";
import PaymentReturnPage from "./system/PaymentReturnPage.jsx";

/**
 * Enregistre la page générique « Crud/Page » (tables + formulaires pilotés par le manifeste).
 * À appeler une fois au démarrage : registerCrud();
 */
export function registerCrud() {
  ComponentRegistry.register("Crud/Page", CrudPage);

  // Pages système (modulekit-core 0.4) : à référencer dans le manifeste ou les routes de l'application.
  ComponentRegistry.registerMany({
    "System/Notifications": NotificationsPage,
    "System/Settings": SettingsPage,
    "System/Activity": ActivityPage,
    "System/Security": SecurityPage,
    "System/PaymentReturn": PaymentReturnPage,
  });
}
