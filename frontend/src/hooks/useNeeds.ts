import { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";
import type { Need, NeedsStats, NeedsFilter, NeedsSort, NeedsScope } from "../types";

export function useNeeds(scope: NeedsScope, filter: NeedsFilter, sort: NeedsSort) {
  const [needs, setNeeds] = useState<Need[]>([]);
  const [stats, setStats] = useState<NeedsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [n, s] = await Promise.all([api.needs.list(scope, filter, sort), api.needs.stats()]);
      setNeeds(n);
      setStats(s);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [scope, filter, sort]);

  useEffect(() => { refresh(); }, [refresh]);

  const createNeed = async (title: string) => {
    const need = await api.needs.create(title);
    setNeeds(prev => [need, ...prev]);
    setStats(prev => prev ? { ...prev, total: prev.total + 1, pending: prev.pending + 1, completionPercentage: Math.round(((prev.completed) / (prev.total + 1)) * 100) } : prev);
    return need;
  };

  const completeNeed = async (id: string) => {
    const updated = await api.needs.complete(id);
    setNeeds(prev => prev.map(n => n.id === id ? updated : n));
    setStats(prev => prev ? { ...prev, completed: prev.completed + 1, pending: prev.pending - 1, completionPercentage: Math.round(((prev.completed + 1) / prev.total) * 100) } : prev);
  };

  const undoComplete = async (id: string) => {
    const updated = await api.needs.undoComplete(id);
    setNeeds(prev => prev.map(n => n.id === id ? updated : n));
    setStats(prev => prev ? { ...prev, completed: prev.completed - 1, pending: prev.pending + 1, completionPercentage: Math.round(((prev.completed - 1) / prev.total) * 100) } : prev);
  };

  return { needs, stats, loading, error, refresh, createNeed, completeNeed, undoComplete };
}
