"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";

const subscribeToMinute = (onStoreChange: () => void) => {
  let interval: ReturnType<typeof setInterval> | undefined;

  const timeout = setTimeout(
    () => {
      onStoreChange();
      interval = setInterval(onStoreChange, 60_000);
    },
    60_000 - (Date.now() % 60_000),
  );

  return () => {
    clearTimeout(timeout);

    if (interval) {
      clearInterval(interval);
    }
  };
};

const getMinuteSnapshot = () => Math.floor(Date.now() / 60_000);

const getServerMinuteSnapshot = (): number | null => null;

export default function LiveClock() {
  const minute = useSyncExternalStore(
    subscribeToMinute,
    getMinuteSnapshot,
    getServerMinuteSnapshot,
  );

  const time = minute === null ? null : new Date(minute * 60_000);

  return (
    time && (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="flex items-center gap-1 text-muted-foreground"
      >
        {time.toLocaleTimeString("en-IN", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        })}
        <span className="hidden sm:inline">
          {" • "}
          {time.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
          })}
        </span>
      </motion.div>
    )
  );
}
