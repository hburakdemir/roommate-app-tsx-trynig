import styles from "./ProgressRing.module.css";

interface Props {
  percentage: number;
  size?: number;
  label?: string;
}

export default function ProgressRing({ percentage, size = 88, label }: Props) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percentage / 100) * circ;

  return (
    <div className={styles.wrapper}>
      <svg width={size} height={size} className={styles.svg}>
        <circle cx={size / 2} cy={size / 2} r={r} className={styles.track} strokeWidth="6" />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          className={styles.fill}
          strokeWidth="6"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div className={styles.center}>
        <span className={styles.pct}>{percentage}%</span>
        {label && <span className={styles.lbl}>{label}</span>}
      </div>
    </div>
  );
}
