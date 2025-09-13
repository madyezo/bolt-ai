import { createContext, useContext, useState } from "react";
import { toast as showToast } from "@/hooks/use-toast";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const toast = (message: string, type: ToastType = "info") => {
    const variants = {
      success: { 
        title: "نجح", 
        description: message,
        className: "bg-secondary text-secondary-foreground"
      },
      error: { 
        title: "خطأ", 
        description: message,
        variant: "destructive" as const
      },
      warning: { 
        title: "تحذير", 
        description: message,
        className: "bg-accent text-accent-foreground"
      },
      info: { 
        title: "معلومة", 
        description: message,
        className: "bg-primary text-primary-foreground"
      },
    };

    showToast(variants[type]);
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToastNotification() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToastNotification must be used within a ToastProvider");
  }
  return context;
}
