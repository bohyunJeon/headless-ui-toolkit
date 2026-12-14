import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import "./demos.css";
import "./styling-guide.css";

const el = document.getElementById("root");
if (!el) throw new Error("root");

createRoot(el).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
