import React, { createContext, useContext, useState, useEffect } from "react";

type ThemeMode = "dark" | "light" | "aurora";

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  customCursor: boolean;
  setCustomCursor: (enabled: boolean) => void;
  auroraBg: boolean;
  setAuroraBg: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    return (localStorage.getItem("connectify_theme") as ThemeMode) || "dark";
  });
  const [customCursor, setCustomCursor] = useState<boolean>(true);
  const [auroraBg, setAuroraBg] = useState<boolean>(true);

  useEffect(() => {
    localStorage.setItem("connectify_theme", theme);
    const root = document.documentElement;
    root.classList.remove("dark", "light", "aurora");
    root.classList.add(theme === "aurora" ? "dark" : theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, customCursor, setCustomCursor, auroraBg, setAuroraBg }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
