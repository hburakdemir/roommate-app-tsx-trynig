import { useState } from "react";
import type { Need } from "../../types";
import styles from "./NeedCard.module.css";

interface Props {
  need: Need;
  currentUserId: string;
  onComplete: (id: string) => Promise<void>;
  onUndo: (id: string) => Promise<void>;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function NeedCard({ need, currentUserId, onComplete, onUndo }: Props) {
  const [busy, setBusy] = useState(false);
  const [animate, setAnimate] = useState(false);
  const done = !!need.completion;

  const handleCheck = async () => {
    if (busy) return;
    setBusy(true);
    if (!done) setAnimate(true);
    try {
      if (done) await onUndo(need.id);
      else await onComplete(need.id);
    } finally {
      setBusy(false);
      setTimeout(() => setAnimate(false), 400);
    }
  };

  return (
    <div className={`${styles.card} ${done ? styles.done : ""}`}>
      <button
        className={`${styles.checkbox} ${done ? styles.checked : ""} ${animate ? styles.pop : ""}`}
        onClick={handleCheck}
        disabled={busy}
        aria-label={done ? "Mark incomplete" : "Mark complete"}
      >
        {done && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className={styles.body}>
        <span className={styles.title}>{need.title}</span>

        <div className={styles.meta}>
          <img src={need.createdBy.avatar} alt={need.createdBy.firstName} className={styles.avatar} />
          <span className={styles.metaText}>
            {need.createdBy.firstName} · {timeAgo(need.createdAt)}
          </span>
          {done && need.completion && (
            <>
              <span className={styles.dot} />
              <span className={styles.completedBadge}>
                ✓ {need.completion.completedBy.id === currentUserId ? "You" : need.completion.completedBy.firstName}
                {" "}· {timeAgo(need.completion.completedAt)}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
