import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Banknote, 
  BarChart3,
  Menu,
  Truck,
  Settings,
  LogOut
} from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navigation = [
  { name: "لوحة التحكم", href: "/dashboard", icon: LayoutDashboard },
  { name: "إدارة العملاء", href: "/customers", icon: Users },
  { name: "الفواتير الجمركية", href: "/invoices", icon: FileText },
  { name: "الحسابات البنكية", href: "/banking", icon: Banknote },
  { name: "التقارير", href: "/reports", icon: BarChart3 },
  { name: "الإعدادات", href: "/settings", icon: Settings },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const [location, navigate] = useLocation();
  const { logout } = useAuth();

  return (
    <div className={cn(
      "bg-sidebar border-l border-sidebar-border shadow-lg transition-all duration-300 flex-shrink-0 flex flex-col",
      collapsed ? "w-20" : "w-80"
    )}>
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center">
              <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center text-sidebar-primary-foreground">
                <Truck className="w-6 h-6" />
              </div>
              <div className="mr-3">
                <h2 className="font-bold text-sidebar-foreground">النظام الجمركي</h2>
                <p className="text-sm text-muted-foreground">الإدارة المتكاملة</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="hover:bg-sidebar-accent"
            data-testid="button-sidebar-toggle"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <nav className="p-4 flex-1">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || (location === "/" && item.href === "/dashboard");
            return (
              <li key={item.name}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start text-right",
                    isActive 
                      ? "bg-sidebar-primary text-sidebar-primary-foreground" 
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    collapsed && "justify-center px-2"
                  )}
                  onClick={() => navigate(item.href)}
                  data-testid={`button-nav-${item.href.replace('/', '')}`}
                >
                  <item.icon className={cn("w-5 h-5", !collapsed && "ml-3")} />
                  {!collapsed && <span>{item.name}</span>}
                </Button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-sidebar-border">
        {/* User Info */}
        <div className="flex items-center mb-4 p-2 rounded-lg bg-sidebar-accent/50">
          <div className="w-10 h-10 bg-sidebar-primary rounded-full flex items-center justify-center text-sidebar-primary-foreground text-sm">
            {user?.name?.charAt(0) || "م"}
          </div>
          {!collapsed && (
            <div className="mr-3">
              <div className="font-medium text-sidebar-foreground" data-testid="text-user-name-sidebar">
                {user?.name}
              </div>
              <div className="text-xs text-muted-foreground">
                {user?.role === 'admin' ? 'مدير النظام' : 'مستخدم'}
              </div>
            </div>
          )}
        </div>
        
        <Button
          variant="ghost"
          onClick={logout}
          className={cn(
            "w-full justify-start text-right text-destructive hover:text-destructive hover:bg-destructive/10",
            collapsed && "justify-center px-2"
          )}
          data-testid="button-logout-sidebar"
        >
          <LogOut className={cn("w-5 h-5", !collapsed && "ml-3")} />
          {!collapsed && <span>تسجيل الخروج</span>}
        </Button>
      </div>
    </div>
  );
}
