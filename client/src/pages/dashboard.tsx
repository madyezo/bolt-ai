import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, DollarSign, Banknote, TrendingUp, TrendingDown, ArrowUpDown } from "lucide-react";

interface Statistics {
  totalCustomers: number;
  monthlyInvoices: number;
  treasuryBalance: number;
  bankBalance: number;
}

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<Statistics>({
    queryKey: ["/api/statistics"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-muted rounded-lg"></div>
                    <div className="mr-4 space-y-2 flex-1">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-6 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="mr-4">
                <h3 className="text-sm font-medium text-muted-foreground">إجمالي العملاء</h3>
                <p className="text-2xl font-bold text-foreground" data-testid="text-total-customers">
                  {stats?.totalCustomers || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-secondary-foreground" />
              </div>
              <div className="mr-4">
                <h3 className="text-sm font-medium text-muted-foreground">الفواتير الشهرية</h3>
                <p className="text-2xl font-bold text-foreground" data-testid="text-monthly-invoices">
                  {stats?.monthlyInvoices || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-accent-foreground" />
              </div>
              <div className="mr-4">
                <h3 className="text-sm font-medium text-muted-foreground">رصيد الخزنة</h3>
                <p className="text-2xl font-bold text-foreground" data-testid="text-treasury-balance">
                  {new Intl.NumberFormat('ar-SA', {
                    style: 'currency',
                    currency: 'SAR'
                  }).format(stats?.treasuryBalance || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                <Banknote className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="mr-4">
                <h3 className="text-sm font-medium text-muted-foreground">الأرصدة البنكية</h3>
                <p className="text-2xl font-bold text-foreground" data-testid="text-bank-balance">
                  {new Intl.NumberFormat('ar-SA', {
                    style: 'currency',
                    currency: 'SAR'
                  }).format(stats?.bankBalance || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>آخر الفواتير</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>لا توجد فواتير حديثة</p>
              <p className="text-sm">ستظهر آخر الفواتير هنا عند إنشائها</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الحركات المالية</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <ArrowUpDown className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>لا توجد حركات مالية</p>
              <p className="text-sm">ستظهر الحركات المالية هنا عند تسجيلها</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
