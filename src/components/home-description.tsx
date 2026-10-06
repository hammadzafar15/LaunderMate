"use client";

import { useState } from "react";
import styles from "./home-description.module.css";

export function HomeDescription({ text }: { text: string }) {
  const [transition, setTransition] = useState({ current: text, previous: null as string | null, revision: 0 });

  // Capture the outgoing copy before rendering its replacement; rapid taps always use the latest text.
  if (text !== transition.current) {
    setTransition({ current: text, previous: transition.current, revision: transition.revision + 1 });
  }

  return (
    <p className={styles.mask} aria-live="polite" aria-atomic="true">
      <span className={styles.announcement}>{transition.current}</span>
      {transition.previous !== null && (
        <span
          key={`${transition.revision}-out`}
          aria-hidden="true"
          className={`${styles.line} ${styles.outgoing}`}
          onAnimationEnd={() => {
            setTransition((latest) => latest.revision === transition.revision ? { ...latest, previous: null } : latest);
          }}
        >
          {transition.previous}
        </span>
      )}
      <span key={`${transition.revision}-in`} aria-hidden="true" className={`${styles.line} ${transition.previous !== null ? styles.incoming : ""}`}>
        {transition.current}
      </span>
    </p>
  );
}
