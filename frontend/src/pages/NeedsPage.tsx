import { useState, useRef, useEffect, FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNeeds } from "../hooks/useNeeds";
import NeedCard from "../components/ui/NeedCard";
import ProgressRing from "../components/ui/ProgressRing";
import type { NeedsFilter, NeedsSort, NeedsScope } from "../types";
import styles from "./NeedsPage.module.css";

export default function NeedsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [scope, setScope] = useState<NeedsScope>("all");
  const [filter, setFilter] = useState<NeedsFilter>("all");
  const [sort, setSort] = useState<NeedsSort>("newest");
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const { needs, stats, loading, createNeed, completeNeed, undoComplete } = useNeeds(scope, filter, sort);

  // open create form if navigated here with state
  useEffect(() => {
    if ((location.state as any)?.openCreate) setShowCreate(true);
  }, [location.state]);

  useEffect(() => {
    if (showCreate) inputRef.current?.focus();
  }, [showCreate]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    setCreateError("");
    try {
      await createNeed(newTitle.trim());
      setNewTitle("");
      setShowCreate(false);
    } catch (err: any) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const filters: { value: NeedsFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "completed", label: "Done" },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Needs</h1>
          <p className={styles.subtitle}>
            {stats ? `${stats.pending} pending · ${stats.completed} completed` : "Loading…"}
          </p>
        </div>
        <div className={styles.topbarRight}>
          {stats && <ProgressRing percentage={stats.completionPercentage} size={64} />}
          <button className={styles.addBtn} onClick={() => setShowCreate(v => !v)}>
            <span className={styles.addBtnPlus}>{showCreate ? "×" : "+"}</span>
            <span>{showCreate ? "Cancel" : "Add need"}</span>
          </button>
        </div>
      </div>

      {/* Create form */}
      {showCreate && (
        <form className={`${styles.createForm} animate-slide-down`} onSubmit={handleCreate}>
          <input
            ref={inputRef}
            className={styles.createInput}
            placeholder="What does the household need? e.g. Buy milk"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            maxLength={200}
            required
          />
          <button className={styles.createSubmit} type="submit" disabled={creating || !newTitle.trim()}>
            {creating ? <span className={styles.spinner} /> : "Add"}
          </button>
          {createError && <span className={styles.createError}>{createError}</span>}
        </form>
      )}

      {/* Filters / tabs */}
      <div className={styles.controls}>
        <div className={styles.scopeTabs}>
          <button
            className={`${styles.scopeTab} ${scope === "all" ? styles.activeScope : ""}`}
            onClick={() => setScope("all")}
          >All needs</button>
          <button
            className={`${styles.scopeTab} ${scope === "mine" ? styles.activeScope : ""}`}
            onClick={() => setScope("mine")}
          >My needs</button>
        </div>

        <div className={styles.filterSort}>
          <div className={styles.filterPills}>
            {filters.map(f => (
              <button
                key={f.value}
                className={`${styles.pill} ${filter === f.value ? styles.activePill : ""}`}
                onClick={() => setFilter(f.value)}
              >{f.label}</button>
            ))}
          </div>
          <select
            className={styles.sortSelect}
            value={sort}
            onChange={e => setSort(e.target.value as NeedsSort)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className={styles.list}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeletonCard} style={{ animationDelay: `${i * 60}ms` }}>
              <div className="skeleton" style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0 }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="skeleton" style={{ height: 16, width: "60%" }} />
                <div className="skeleton" style={{ height: 12, width: "35%" }} />
              </div>
            </div>
          ))}
        </div>
      ) : needs.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>
            {scope === "mine" ? "🙂" : "✨"}
          </span>
          <p className={styles.emptyText}>
            {scope === "mine"
              ? "You haven't added any needs yet."
              : filter === "completed"
              ? "Nothing completed yet."
              : filter === "pending"
              ? "All needs are completed — great job!"
              : "No needs yet. Add the first one!"}
          </p>
          {scope === "all" && filter === "all" && (
            <button className={styles.emptyAction} onClick={() => setShowCreate(true)}>
              Add the first need →
            </button>
          )}
        </div>
      ) : (
        <div className={styles.list}>
          {needs.map(need => (
            <NeedCard
              key={need.id}
              need={need}
              currentUserId={user?.id ?? ""}
              onComplete={completeNeed}
              onUndo={undoComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
