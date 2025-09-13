import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, Banknote, Users, Search, Printer, FileDown, Calendar } from "lucide-react";
import type { Customer } from "@shared/schema";

const reportTypes = [
  {
    type: "treasury",
    title: "تقرير الخزنة",
    description: "عرض حركات الخزنة والأرصدة",
    icon: CreditCard,
    color: "bg-primary",
  },
  {
    type: "banking",
    title: "تقارير الحسابات البنكية", 
    description: "عرض حركات البنوك والتحويلات",
    icon: Banknote,
    color: "bg-secondary",
  },
  {
    type: "customers",
    title: "تقارير العملاء",
    description: "تقارير العملاء والفواتير",
    icon: Users,
    color: "bg-accent",
  },
];

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const transitCustomers = customers.filter(c => c.type === "transit");
  const regularCustomers = customers.filter(c => c.type !== "transit");

  const sampleTransitData = [
    {
      id: 1,
      companyName: "شركة النقل السريع",
      cargo: "مواد غذائية",
      declarationNumber: "TR-2024-001",
      date: "2024-01-15",
      debit: 15000,
      credit: 12000,
      total: 3000,
      details: "نولون، إذن التسليم وتخليص سيارة أحمد محمد (أ ب ج 1234)",
      returned: 500
    },
    {
      id: 2,
      companyName: "مؤسسة الشحن الدولي",
      cargo: "قطع غيار",
      declarationNumber: "TR-2024-002", 
      date: "2024-01-20",
      debit: 8000,
      credit: 7500,
      total: 500,
      details: "نولون، إذن التسليم وتخليص سيارة سالم أحمد (د هـ و 5678)",
      returned: 0
    }
  ];

  const sampleRegularData = [
    {
      id: 1,
      date: "2024-01-15",
      details: "فاتورة رقم INV-001",
      debit: 5000,
      credit: 0,
      balance: 5000
    },
    {
      id: 2,
      date: "2024-01-20",
      details: "سند قبض رقم REC-001",
      debit: 0,
      credit: 3000,
      balance: 2000
    }
  ];

  const totalDebit = sampleTransitData.reduce((sum, item) => sum + item.debit, 0);
  const totalCredit = sampleTransitData.reduce((sum, item) => sum + item.credit, 0);
  const totalReturned = sampleTransitData.reduce((sum, item) => sum + item.returned, 0);
  const netDue = totalDebit - totalCredit - totalReturned;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">التقارير</h2>
      
      {/* Report Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reportTypes.map((reportType) => (
          <Card 
            key={reportType.type}
            className={`hover:shadow-lg transition-shadow cursor-pointer group ${
              selectedReport === reportType.type ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedReport(selectedReport === reportType.type ? null : reportType.type)}
            data-testid={`card-report-${reportType.type}`}
          >
            <CardContent className="p-6">
              <div className="text-center">
                <div className={`w-16 h-16 ${reportType.color} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  <reportType.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {reportType.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {reportType.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Treasury Report */}
      {selectedReport === "treasury" && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>تقرير الخزنة</CardTitle>
              <div className="flex space-x-4 space-x-reverse">
                <Button variant="outline" data-testid="button-search-treasury">
                  <Search className="w-4 h-4 ml-2" />
                  بحث
                </Button>
                <Button variant="outline" data-testid="button-export-treasury">
                  <FileDown className="w-4 h-4 ml-2" />
                  تصدير Excel
                </Button>
                <Button data-testid="button-print-treasury">
                  <Printer className="w-4 h-4 ml-2" />
                  طباعة
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Date Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="space-y-2">
                <Label htmlFor="dateFrom">من تاريخ</Label>
                <Input
                  id="dateFrom"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateTo">إلى تاريخ</Label>
                <Input
                  id="dateTo"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button className="w-full">
                  <Search className="w-4 h-4 ml-2" />
                  عرض التقرير
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-muted rounded-lg p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">رصيد أول المدة</h4>
                <p className="text-2xl font-bold text-foreground" data-testid="text-opening-balance">
                  0.00 ر.س
                </p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">إجمالي الإيرادات</h4>
                <p className="text-2xl font-bold text-secondary" data-testid="text-total-income">
                  0.00 ر.س
                </p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">إجمالي المصروفات</h4>
                <p className="text-2xl font-bold text-destructive" data-testid="text-total-expenses">
                  0.00 ر.س
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">التفاصيل</TableHead>
                    <TableHead className="text-right">مدين</TableHead>
                    <TableHead className="text-right">دائن</TableHead>
                    <TableHead className="text-right">الرصيد</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      لا توجد حركات مسجلة في الخزنة
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Banking Report */}
      {selectedReport === "banking" && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>تقارير الحسابات البنكية</CardTitle>
              <div className="flex space-x-4 space-x-reverse">
                <Button variant="outline">
                  <Search className="w-4 h-4 ml-2" />
                  بحث
                </Button>
                <Button variant="outline">
                  <FileDown className="w-4 h-4 ml-2" />
                  تصدير Excel
                </Button>
                <Button>
                  <Printer className="w-4 h-4 ml-2" />
                  طباعة
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Banknote className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>لا توجد حركات بنكية مسجلة</p>
              <p className="text-sm">ستظهر الحركات هنا عند تسجيلها</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Customer Reports */}
      {selectedReport === "customers" && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>تقارير العملاء</CardTitle>
              <div className="flex space-x-4 space-x-reverse">
                <Button variant="outline">
                  <FileDown className="w-4 h-4 ml-2" />
                  تصدير Excel
                </Button>
                <Button>
                  <Printer className="w-4 h-4 ml-2" />
                  طباعة PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Customer Selection and Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="space-y-2">
                <Label htmlFor="customerType">نوع التقرير</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع التقرير" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="regular">كشف حساب عادي</SelectItem>
                    <SelectItem value="transit">كشف حساب ترانزيت</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer">العميل</Label>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العميل" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateFrom">من تاريخ</Label>
                <Input
                  id="dateFrom"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateTo">إلى تاريخ</Label>
                <Input
                  id="dateTo"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>

            {/* Transit Customer Report */}
            {selectedCustomer && customers.find(c => c.id === selectedCustomer)?.type === "transit" && (
              <div className="space-y-6">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">م</TableHead>
                        <TableHead className="text-right">اسم المؤسسة</TableHead>
                        <TableHead className="text-right">البضاعة</TableHead>
                        <TableHead className="text-right">رقم البيان</TableHead>
                        <TableHead className="text-right">التاريخ</TableHead>
                        <TableHead className="text-right">مدين</TableHead>
                        <TableHead className="text-right">دائن</TableHead>
                        <TableHead className="text-right">الإجمالي</TableHead>
                        <TableHead className="text-right">التفاصيل</TableHead>
                        <TableHead className="text-right">المرتجع</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sampleTransitData.map((item, index) => (
                        <TableRow key={item.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell className="font-medium">{item.companyName}</TableCell>
                          <TableCell>{item.cargo}</TableCell>
                          <TableCell>{item.declarationNumber}</TableCell>
                          <TableCell>{new Date(item.date).toLocaleDateString('ar-SA')}</TableCell>
                          <TableCell className="text-red-600 font-medium">
                            {new Intl.NumberFormat('ar-SA', {
                              style: 'currency',
                              currency: 'SAR'
                            }).format(item.debit)}
                          </TableCell>
                          <TableCell className="text-green-600 font-medium">
                            {new Intl.NumberFormat('ar-SA', {
                              style: 'currency',
                              currency: 'SAR'
                            }).format(item.credit)}
                          </TableCell>
                          <TableCell className="font-medium">
                            {new Intl.NumberFormat('ar-SA', {
                              style: 'currency',
                              currency: 'SAR'
                            }).format(item.total)}
                          </TableCell>
                          <TableCell className="max-w-xs">{item.details}</TableCell>
                          <TableCell className="text-orange-600">
                            {new Intl.NumberFormat('ar-SA', {
                              style: 'currency',
                              currency: 'SAR'
                            }).format(item.returned)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
                    <CardContent className="p-4 text-center">
                      <div className="text-red-600 dark:text-red-400 text-2xl font-bold mb-2">
                        {new Intl.NumberFormat('ar-SA', {
                          style: 'currency',
                          currency: 'SAR'
                        }).format(totalDebit)}
                      </div>
                      <div className="text-sm text-red-600 dark:text-red-400">إجمالي المدين</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                    <CardContent className="p-4 text-center">
                      <div className="text-green-600 dark:text-green-400 text-2xl font-bold mb-2">
                        {new Intl.NumberFormat('ar-SA', {
                          style: 'currency',
                          currency: 'SAR'
                        }).format(totalCredit)}
                      </div>
                      <div className="text-sm text-green-600 dark:text-green-400">إجمالي الدائن</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800">
                    <CardContent className="p-4 text-center">
                      <div className="text-orange-600 dark:text-orange-400 text-2xl font-bold mb-2">
                        {new Intl.NumberFormat('ar-SA', {
                          style: 'currency',
                          currency: 'SAR'
                        }).format(totalReturned)}
                      </div>
                      <div className="text-sm text-orange-600 dark:text-orange-400">إجمالي المرتجع</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                    <CardContent className="p-4 text-center">
                      <div className="text-blue-600 dark:text-blue-400 text-2xl font-bold mb-2">
                        {new Intl.NumberFormat('ar-SA', {
                          style: 'currency',
                          currency: 'SAR'
                        }).format(netDue)}
                      </div>
                      <div className="text-sm text-blue-600 dark:text-blue-400">الصافي المستحق</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* Regular Customer Report */}
            {selectedCustomer && customers.find(c => c.id === selectedCustomer)?.type !== "transit" && (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">التاريخ</TableHead>
                      <TableHead className="text-right">التفاصيل</TableHead>
                      <TableHead className="text-right">مدين</TableHead>
                      <TableHead className="text-right">دائن</TableHead>
                      <TableHead className="text-right">الرصيد</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sampleRegularData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{new Date(item.date).toLocaleDateString('ar-SA')}</TableCell>
                        <TableCell>{item.details}</TableCell>
                        <TableCell className="text-red-600 font-medium">
                          {item.debit > 0 ? new Intl.NumberFormat('ar-SA', {
                            style: 'currency',
                            currency: 'SAR'
                          }).format(item.debit) : '-'}
                        </TableCell>
                        <TableCell className="text-green-600 font-medium">
                          {item.credit > 0 ? new Intl.NumberFormat('ar-SA', {
                            style: 'currency',
                            currency: 'SAR'
                          }).format(item.credit) : '-'}
                        </TableCell>
                        <TableCell className="font-medium">
                          {new Intl.NumberFormat('ar-SA', {
                            style: 'currency',
                            currency: 'SAR'
                          }).format(item.balance)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {!selectedCustomer && (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>اختر عميل لعرض كشف الحساب</p>
                <p className="text-sm">حدد العميل والفترة الزمنية لعرض التقرير</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}