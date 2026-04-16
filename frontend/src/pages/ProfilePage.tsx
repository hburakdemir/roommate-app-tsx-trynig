import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import ActivityFeed from "../components/ui/ActivityFeed";
import type { Activity } from "../types";
import styles from "./ProfilePage.module.css";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.activity.recent(20).then(all => {
      setActivities(all.filter(a => a.user.id === user?.id));
    }).finally(() => setLoading(false));
  }, [user?.id]);

  if (!user) return null;

  const joined = new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.avatarWrap}>
          <img src={user.avatar} alt={user.firstName} className={styles.avatar} />
        </div>
        <div className={styles.info}>
          <h1 className={styles.name}>{user.firstName} {user.lastName}</h1>
          <p className={styles.joined}>Member since {joined}</p>
        </div>
      </div>

      <div className={styles.grid}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Your activity</h2>
          <div className={styles.card}>
            <ActivityFeed activities={activities} loading={loading} />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Account</h2>
          <div className={styles.card}>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>First name</span>
              <span className={styles.fieldValue}>{user.firstName}</span>
            </div>
            <div className={styles.fieldDivider} />
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Last name</span>
              <span className={styles.fieldValue}>{user.lastName}</span>
            </div>
            <div className={styles.fieldDivider} />
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Member ID</span>
              <span className={`${styles.fieldValue} ${styles.mono}`}>{user.id.slice(0, 8)}…</span>
            </div>
          </div>

          <button className={styles.logoutBtn} onClick={logout}>
            Sign out
          </button>
        </section>
      </div>
    </div>
  );
}
