import { useCallback, useEffect, useRef, useState } from "react";

import { featureApi } from "../services/featureApi.js";

/**
 * Compteur et liste des notifications de l'utilisateur (cloche).
 * Compatible avec l'option `useNotifications` de MainLayout :
 *   <MainLayout useNotifications={useNotifications} />
 *
 * Rafraîchi toutes les `interval` ms (60 s par défaut) et à la demande ;
 * pour le temps réel, appeler `refresh()` depuis un écouteur Echo.
 */
export function useNotifications({ userId = null, perPage = 20, interval = 60000, api = featureApi } = {}) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const alive = useRef(true);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const [count, page] = await Promise.all([api.unreadCount(), api.notifications({ per_page: perPage })]);
      if (!alive.current) return;
      setUnreadCount(count);
      setItems(page?.data ?? []);
    } catch {
      // Silencieux : la cloche ne doit jamais casser la page.
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [userId, perPage, api]);

  useEffect(() => {
    alive.current = true;
    refresh();
    if (!userId || !interval) return () => { alive.current = false; };
    const timer = setInterval(refresh, interval);
    return () => { alive.current = false; clearInterval(timer); };
  }, [refresh, userId, interval]);

  const markRead = useCallback(async (id) => { await api.markRead(id); await refresh(); }, [api, refresh]);
  const markAllRead = useCallback(async () => { await api.markAllRead(); await refresh(); }, [api, refresh]);
  const remove = useCallback(async (id) => { await api.removeNotification(id); await refresh(); }, [api, refresh]);

  return { unreadCount, items, loading, refresh, markRead, markAllRead, remove };
}

export default useNotifications;
