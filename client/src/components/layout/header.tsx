import { Button } from "@/components/ui/button";
import { Moon, Sun, Menu, Clock, Calendar, HardDrive } from "lucide-react";
import { useTheme } from "./theme-provider";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";

interface HeaderProps {
  onSidebarToggle: () => void;
}

const pageTitles: Record<string, string> = {
  "/": "لوحة التحكم",
  "/dashboard": "لوحة التحكم",
  "/customers": "إدارة العملاء",
  "/invoices": "الفواتير الجمركية",
  "/banking": "الحسابات البنكية",
  "/reports": "التقارير",
  "/settings": "الإعدادات",
};

export function Header({ onSidebarToggle }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [location] = useLocation();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const pageTitle = pageTitles[location] || "النظام الجمركي";

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ar-SA', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(date);
  };

  return (
    <header className="bg-card shadow-sm border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
            {pageTitle}
          </h1>
        </div>
        
        {/* Date and Time in Center */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center text-muted-foreground mb-1">
            <Calendar className="w-4 h-4 ml-2" />
            <span className="text-sm font-medium" data-testid="text-current-date">
              {formatDate(currentTime)}
            </span>
          </div>
          <div className="flex items-center text-muted-foreground">
            <Clock className="w-4 h-4 ml-2" />
            <span className="text-sm font-mono" data-testid="text-current-time">
              {formatTime(currentTime)}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 space-x-reverse">
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-accent"
            data-testid="button-backup"
            title="النسخ الاحتياطي"
          >
            <HardDrive className="w-5 h-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="hover:bg-accent"
            data-testid="button-theme-toggle"
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
