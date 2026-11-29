import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { router } from "@/routes";
import { persistor, store } from "@/store";

export default function App() {
  return (
    <Provider store={store}>
      {/* Waits for the saved session so protected routes do not bounce to sign in on reload. */}
      <PersistGate loading={null} persistor={persistor}>
        <TooltipProvider>
          <RouterProvider router={router} />
          <Toaster position="top-right" />
        </TooltipProvider>
      </PersistGate>
    </Provider>
  );
}
