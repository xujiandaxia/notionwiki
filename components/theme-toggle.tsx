"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "af-blog-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const onToggle = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <button type="button" className="theme-toggle" onClick={onToggle} aria-label="切换主题">
      {theme === "light" ? "暗色" : "亮色"}
    </button>
  );
}
