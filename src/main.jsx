import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./global.css";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ConfirmProvider } from "./context/ConfirmContext.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ConfirmProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ConfirmProvider>
  </React.StrictMode>,
);
