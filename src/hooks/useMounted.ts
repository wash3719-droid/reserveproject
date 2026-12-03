"use client";
import { useEffect, useState } from "react";

/** True after hydration. Use for anything derived from the viewer's clock. */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
