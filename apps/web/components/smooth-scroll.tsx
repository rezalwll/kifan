"use client";

import { useEffect } from "react";
import { mountSmoothScroll } from "../lib/smooth-scroll.js";

export function SmoothScroll() {
  useEffect(mountSmoothScroll, []);
  return null;
}
