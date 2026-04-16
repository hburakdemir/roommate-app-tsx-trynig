import type { Activity } from "../../types";
import styles from "./ActivityFeed.module.css";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const iconFor = (type: Activity["type"]) => {
  switch (type) {
    case "USER_REGISTERED": return "👋";
    case "USER_LOGGED_IN": return "🔑";
    case "NEED_CREATED": return "📝";
    case "NEED_COMPLETED": return "✅";
    case "NEED_COMPLETION_UNDONE": return "↩️";
    default: return "•";
  }
};

interface Props {
  activities: Activity[];
  loading?: boolean;
}

export default function ActivityFeed({ activities, loading }: Props) {
  if (loading) {
    return (
      <div className={styles.list}>
        {[...Array(5)].map((_, i) => (
          <div key={i} className={styles.skeletonRow} style={{ animationDelay: `${i * 80}ms` }}>
            <div className="skeleton" style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              <div className="skeleton" style={{ height: 13, width: "70%" }} />
              <div className="skeleton" style={{ height: 11, width: "30%" }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!activities.length) {
    return <p className={styles.empty}>No activity yet — get started!</p>;
  }

  return (
    <ul className={`${styles.list} stagger`}>
      {activities.map((a) => (
        <li key={a.id} className={styles.item}>
          <div className={styles.iconWrap}>
            <img src={a.user.avatar} alt={a.user.firstName} className={styles.avatar} />
            <span className={styles.typeIcon}>{iconFor(a.type)}</span>
          </div>
          <div className={styles.content}>
            <span className={styles.message}>{a.message}</span>
            <span className={styles.time}>{timeAgo(a.createdAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
