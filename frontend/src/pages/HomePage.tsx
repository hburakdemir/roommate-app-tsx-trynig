import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { Activity, NeedsStats, User } from "../types";
import ProgressRing from "../components/ui/ProgressRing";
import ActivityFeed from "../components/ui/ActivityFeed";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState<NeedsStats | null>(null);
  const [roommates, setRoomates] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.activity.recent(12),
      api.needs.stats(),
      api.users.list(),
    ]).then(([acts, s, users]) => {
      setActivities(acts);
      setStats(s);
      setRoomates(users.filter(u => u.id !== user?.id));
    }).finally(() => setLoading(false));
  }, [user?.id]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.greeting}>{greeting}</p>
          <h1 className={styles.name}>{user?.firstName}.</h1>
        </div>
        {user && <img src={user.avatar} alt={user.firstName} className={styles.headerAvatar} />}
      </div>

      {/* Stats row */}
      <div className={styles.statsRow}>
        <div className={`${styles.statCard} ${styles.ringCard}`}>
          <ProgressRing percentage={stats?.completionPercentage ?? 0} size={92} label="done" />
          <div className={styles.ringMeta}>
            <span className={styles.ringTitle}>Household progress</span>
            <span className={styles.ringSubtitle}>
              {loading ? "—" : `${stats?.completed} of ${stats?.total} needs completed`}
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statNum}>{loading ? <div className="skeleton" style={{ width: 40, height: 36 }} /> : stats?.pending ?? 0}</div>
          <div className={styles.statLabel}>Pending</div>
          <Link to="/needs?filter=pending" className={styles.statLink}>View →</Link>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statNum}>{loading ? <div className="skeleton" style={{ width: 40, height: 36 }} /> : stats?.completed ?? 0}</div>
          <div className={styles.statLabel}>Completed</div>
          <Link to="/needs?filter=completed" className={styles.statLink}>View →</Link>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Activity feed */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent activity</h2>
          </div>
          <div className={styles.feedCard}>
            <ActivityFeed activities={activities} loading={loading} />
          </div>
        </section>

        {/* Roommates + quick actions */}
        <div className={styles.sidebar}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Roommates</h2>
            <div className={styles.roommatesCard}>
              {loading ? (
                [...Array(2)].map((_, i) => (
                  <div key={i} className={styles.roommateRow}>
                    <div className="skeleton" style={{ width: 40, height: 40, borderRadius: "50%" }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      <div className="skeleton" style={{ width: 90, height: 13 }} />
                      <div className="skeleton" style={{ width: 60, height: 11 }} />
                    </div>
                  </div>
                ))
              ) : roommates.map(r => (
                <div key={r.id} className={styles.roommateRow}>
                  <img src={r.avatar} alt={r.firstName} className={styles.roommateAvatar} />
                  <div>
                    <div className={styles.roommateName}>{r.firstName} {r.lastName}</div>
                    <div className={styles.roommateJoined}>
                      Joined {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Quick actions</h2>
            <div className={styles.actionsCard}>
              <Link to="/needs" className={styles.action}>
                <span className={styles.actionIcon}>📋</span>
                <span>View all needs</span>
              </Link>
              <Link to="/needs" className={styles.action} state={{ openCreate: true }}>
                <span className={styles.actionIcon}>➕</span>
                <span>Add a need</span>
              </Link>
              <Link to="/profile" className={styles.action}>
                <span className={styles.actionIcon}>👤</span>
                <span>Your profile</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
