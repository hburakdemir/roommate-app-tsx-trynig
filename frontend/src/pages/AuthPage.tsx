import { useState, FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import styles from "./AuthPage.module.css";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ firstName: "", lastName: "", password: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (tab === "login") await login(form.firstName, form.password);
      else await register(form.firstName, form.lastName, form.password);
    } catch (err: any) {
      setError(err.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.hero}>
          <div className={styles.heroIcon}>🏠</div>
          <h1 className={styles.heroTitle}>Homebase</h1>
          <p className={styles.heroSub}>
            One shared space.<br />Everyone in the loop.
          </p>
          <div className={styles.features}>
            <div className={styles.feature}><span>📝</span> Track household needs</div>
            <div className={styles.feature}><span>✅</span> Mark things complete</div>
            <div className={styles.feature}><span>📊</span> See everyone's progress</div>
          </div>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.card} key={tab}>
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${tab === "login" ? styles.activeTab : ""}`} onClick={() => { setTab("login"); setError(""); }}>
              Sign in
            </button>
            <button className={`${styles.tab} ${tab === "register" ? styles.activeTab : ""}`} onClick={() => { setTab("register"); setError(""); }}>
              Create account
            </button>
          </div>

          <form className={styles.form} onSubmit={handle} noValidate>
            <div className={styles.field}>
              <label className={styles.label}>First name</label>
              <input
                className={styles.input}
                type="text"
                placeholder="Burak"
                value={form.firstName}
                onChange={set("firstName")}
                required
                autoFocus
              />
            </div>

            {tab === "register" && (
              <div className={`${styles.field} animate-slide-down`}>
                <label className={styles.label}>Last name</label>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Yilmaz"
                  value={form.lastName}
                  onChange={set("lastName")}
                  required
                />
              </div>
            )}

            <div className={styles.field}>
              <label className={styles.label}>Password</label>
              <input
                className={styles.input}
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={set("password")}
                required
                minLength={8}
              />
            </div>

            {error && <div className={styles.error}>{error}</div>}

            <button className={styles.submit} type="submit" disabled={loading}>
              {loading ? (
                <span className={styles.spinner} />
              ) : (
                tab === "login" ? "Sign in →" : "Create account →"
              )}
            </button>
          </form>

          {tab === "login" && (
            <p className={styles.hint}>
              Demo: <strong>Burak</strong> / <strong>password123</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
