"use client";

import { useSyncExternalStore } from "react";
import styles from "./page.module.css";

const labels = {
  up: "رفتن به بالای صفحه",
  down: "رفتن به پایین صفحه",
};

function subscribe(onChange: () => void) {
  const observer = new ResizeObserver(onChange);
  observer.observe(document.body);
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

function getDirection() {
  const { scrollHeight, clientHeight, scrollTop } = document.documentElement;
  const distance = scrollHeight - clientHeight;
  if (distance <= 1) return null;
  return scrollTop > distance / 2 ? "up" : "down";
}

const getServerDirection = () => null;

export function HomeScrollControl() {
  const direction = useSyncExternalStore(subscribe, getDirection, getServerDirection);
  if (!direction) return null;

  function scrollPage() {
    window.scrollTo({
      top: direction === "up" ? 0 : document.documentElement.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <button
      type="button"
      className={styles.scrollControl}
      data-direction={direction}
      aria-label={labels[direction]}
      onClick={scrollPage}
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
      </svg>
    </button>
  );
}
