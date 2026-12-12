import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import App from "@/App";
import { AppProviders } from "@/context/providers";
import { AuthProvider } from "@/context/auth";
import { BookmarkProvider } from "@/context/bookmarks";
import "@/index.css";

function render() {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <BrowserRouter>
        <AppProviders>
          <AuthProvider>
            <BookmarkProvider>
              <App />
              <Toaster position="top-center" richColors closeButton />
            </BookmarkProvider>
          </AuthProvider>
        </AppProviders>
      </BrowserRouter>
    </React.StrictMode>,
  );
}

// GitHub Pages build: answer API calls from bundled snapshot data.
const ready =
  import.meta.env.VITE_STATIC === "1" ? import("@/lib/staticMode") : Promise.resolve();

ready.then(render);
