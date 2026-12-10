import styles from "./motion.module.css";

export default function ScrollProgress() {
  return <span className={styles.progress} aria-hidden="true" data-motion-progress />;
}
