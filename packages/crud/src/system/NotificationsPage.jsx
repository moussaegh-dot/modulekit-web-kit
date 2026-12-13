import { useAuth } from "@moussaegh-dot/modulekit-auth/AuthProvider.jsx";
import { useNotifications } from "@moussaegh-dot/modulekit-http/data/useNotifications.js";

/**
 * Page des notifications (cible de la cloche). Composant : "System/Notifications".
 */
export default function NotificationsPage() {
  const { user } = useAuth() ?? {};
  const { items, unreadCount, loading, markRead, markAllRead, remove } = useNotifications({ userId: user?.id, perPage: 50 });

  return (
    <div className="crud-page">
      <div className="mk-feature-bar">
        <h2 style={{ margin: 0, flex: 1 }}>Notifications {unreadCount > 0 && `(${unreadCount} non lue${unreadCount > 1 ? "s" : ""})`}</h2>
        {unreadCount > 0 && <button type="button" className="mk-btn mk-btn--secondary" onClick={markAllRead}>Tout marquer comme lu</button>}
      </div>
      {loading && items.length === 0 && <div className="crud-page-loading">Chargement...</div>}
      {!loading && items.length === 0 && <p>Aucune notification.</p>}
      <ul className="mk-list">
        {items.map((n) => (
          <li key={n.id} className={n.read_at ? "" : "is-unread"}>
            <div><strong>{n.data?.title}</strong> — {n.data?.body}</div>
            <small>{new Date(n.created_at).toLocaleString()}</small>{" "}
            {n.data?.url && <a href={n.data.url} onClick={() => !n.read_at && markRead(n.id)}>Ouvrir</a>}{" "}
            {!n.read_at && <button type="button" className="mk-btn mk-btn--secondary" onClick={() => markRead(n.id)}>Marquer comme lu</button>}{" "}
            <button type="button" className="mk-btn mk-btn--secondary" onClick={() => remove(n.id)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
