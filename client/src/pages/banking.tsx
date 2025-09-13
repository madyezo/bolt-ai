import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Banknote, CreditCard, Receipt, DollarSign, Plus, Edit, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBankAccountSchema } from "@shared/schema";
import type { BankAccount, InsertBankAccount } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToastNotification } from "@/components/notifications/toast-provider";
import { z } from "zod";

const bankAccountFormSchema = insertBankAccountSchema.extend({
  bankName: z.string().min(1, "اسم البنك مطلوب"),
  accountNumber: z.string().min(1, "رقم الحساب مطلوب"),
  balance: z.string().default("0"),
});

type BankAccountFormData = z.infer<typeof bankAccountFormSchema>;

const bankingTypes = [
  {
    type: "accounts",
    title: "الحسابات البنكية",
    description: "إدارة الحسابات البنكية والأرصدة",
    icon: Banknote,
    color: "bg-primary",
  },
  {
    type: "treasury", 
    title: "إدارة الخزنة",
    description: "إدارة الخزنة والحركات النقدية",
    icon: CreditCard,
    color: "bg-secondary",
  },
  {
    type: "receipts",
    title: "سندات القبض",
    description: "إدارة سندات القبض والمدفوعات",
    icon: Receipt,
    color: "bg-accent",
  },
  {
    type: "payments",
    title: "سندات الصرف", 
    description: "إدارة سندات الصرف والمدفوعات",
    icon: DollarSign,
    color: "bg-destructive",
  },
];

export default function Banking() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const { toast } = useToastNotification();

  const { data: bankAccounts = [], isLoading } = useQuery<BankAccount[]>({
    queryKey: ["/api/bank-accounts"],
  });

  const { data: treasuryBalance } = useQuery<{ balance: number }>({
    queryKey: ["/api/treasury/balance"],
  });

  const form = useForm<BankAccountFormData>({
    resolver: zodResolver(bankAccountFormSchema),
    defaultValues: {
      bankName: "",
      accountNumber: "",
      balance: "0",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertBankAccount) => {
      const response = await apiRequest("POST", "/api/bank-accounts", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bank-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      setIsDialogOpen(false);
      form.reset();
      toast("تم إضافة الحساب البنكي بنجاح", "success");
    },
    onError: () => {
      toast("فشل في إضافة الحساب البنكي", "error");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertBankAccount> }) => {
      const response = await apiRequest("PUT", `/api/bank-accounts/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bank-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      setIsDialogOpen(false);
      setEditingAccount(null);
      form.reset();
      toast("تم تحديث الحساب البنكي بنجاح", "success");
    },
    onError: () => {
      toast("فشل في تحديث الحساب البنكي", "error");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/bank-accounts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bank-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      toast("تم حذف الحساب البنكي بنجاح", "success");
    },
    onError: () => {
      toast("فشل في حذف الحساب البنكي", "error");
    },
  });

  const onSubmit = (data: BankAccountFormData) => {
    if (editingAccount) {
      updateMutation.mutate({ id: editingAccount.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (account: BankAccount) => {
    setEditingAccount(account);
    form.reset({
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      balance: account.balance || "0",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا الحساب البنكي؟")) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingAccount(null);
    form.reset();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">إدارة الحسابات البنكية</h2>
      
      {/* Banking Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {bankingTypes.map((bankingType) => (
          <Card 
            key={bankingType.type}
            className={`hover:shadow-lg transition-shadow cursor-pointer group ${
              selectedType === bankingType.type ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedType(selectedType === bankingType.type ? null : bankingType.type)}
            data-testid={`card-banking-${bankingType.type}`}
          >
            <CardContent className="p-6">
              <div className="text-center">
                <div className={`w-16 h-16 ${bankingType.color} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  <bankingType.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {bankingType.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {bankingType.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Treasury Balance Card */}
      {selectedType === "treasury" && (
        <Card>
          <CardHeader>
            <CardTitle>رصيد الخزنة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2" data-testid="text-treasury-balance">
                {new Intl.NumberFormat('ar-SA', {
                  style: 'currency',
                  currency: 'SAR'
                }).format(treasuryBalance?.balance || 0)}
              </div>
              <p className="text-muted-foreground">الرصيد الحالي للخزنة</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bank Accounts Section */}
      {selectedType === "accounts" && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>الحسابات البنكية</CardTitle>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-bank-account">
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة حساب جديد
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingAccount ? "تعديل الحساب البنكي" : "إضافة حساب بنكي جديد"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="bankName">اسم البنك *</Label>
                      <Input
                        id="bankName"
                        {...form.register("bankName")}
                        placeholder="أدخل اسم البنك"
                        data-testid="input-bank-name"
                      />
                      {form.formState.errors.bankName && (
                        <p className="text-sm text-destructive">{form.formState.errors.bankName.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="accountNumber">رقم الحساب *</Label>
                      <Input
                        id="accountNumber"
                        {...form.register("accountNumber")}
                        placeholder="أدخل رقم الحساب"
                        data-testid="input-account-number"
                      />
                      {form.formState.errors.accountNumber && (
                        <p className="text-sm text-destructive">{form.formState.errors.accountNumber.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="balance">الرصيد الابتدائي</Label>
                      <Input
                        id="balance"
                        type="number"
                        step="0.01"
                        {...form.register("balance")}
                        placeholder="أدخل الرصيد الابتدائي"
                        data-testid="input-account-balance"
                      />
                    </div>

                    <div className="flex justify-end space-x-4 space-x-reverse">
                      <Button type="button" variant="outline" onClick={closeDialog} data-testid="button-cancel-account">
                        إلغاء
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createMutation.isPending || updateMutation.isPending}
                        data-testid="button-save-account"
                      >
                        {editingAccount ? "تحديث الحساب" : "حفظ الحساب"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-muted rounded"></div>
                ))}
              </div>
            ) : bankAccounts.length === 0 ? (
              <div className="text-center py-8">
                <Banknote className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">لا توجد حسابات بنكية</h3>
                <p className="text-muted-foreground mb-4">ابدأ بإضافة حساب بنكي جديد</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">اسم البنك</TableHead>
                      <TableHead className="text-right">رقم الحساب</TableHead>
                      <TableHead className="text-right">الرصيد</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bankAccounts.map((account) => (
                      <TableRow key={account.id} data-testid={`row-account-${account.id}`}>
                        <TableCell className="font-medium" data-testid={`text-bank-name-${account.id}`}>
                          {account.bankName}
                        </TableCell>
                        <TableCell data-testid={`text-account-number-${account.id}`}>
                          {account.accountNumber}
                        </TableCell>
                        <TableCell className="font-medium text-secondary" data-testid={`text-account-balance-${account.id}`}>
                          {new Intl.NumberFormat('ar-SA', {
                            style: 'currency',
                            currency: 'SAR'
                          }).format(parseFloat(account.balance || "0"))}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2 space-x-reverse">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(account)}
                              data-testid={`button-edit-account-${account.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(account.id)}
                              className="text-destructive hover:text-destructive"
                              data-testid={`button-delete-account-${account.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Placeholder for other sections */}
      {selectedType && selectedType !== "accounts" && selectedType !== "treasury" && (
        <Card>
          <CardHeader>
            <CardTitle>
              {bankingTypes.find(t => t.type === selectedType)?.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-12 text-center">
            {bankingTypes.find(t => t.type === selectedType)?.icon && (
              <div className="mb-4">
                {React.createElement(bankingTypes.find(t => t.type === selectedType)!.icon, {
                  className: "w-16 h-16 mx-auto text-muted-foreground opacity-50"
                })}
              </div>
            )}
            {selectedType === "receipts" && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground mb-2">سندات القبض</h3>
                <p className="text-muted-foreground mb-4">إدارة سندات القبض من العملاء</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <div className="space-y-2">
                    <Label>العميل</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر العميل" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="customer1">عميل تجريبي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>المبلغ</Label>
                    <Input type="number" placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <Label>طريقة السداد</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر طريقة السداد" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">نقدي</SelectItem>
                        <SelectItem value="bank">تحويل بنكي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>الحساب البنكي</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الحساب" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="account1">حساب تجريبي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>البيان</Label>
                    <Input placeholder="بيان السند" />
                  </div>
                </div>
                <Button className="mt-4">
                  <Plus className="w-4 h-4 ml-2" />
                  إنشاء سند قبض
                </Button>
              </div>
            )}
            
            {selectedType === "payments" && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground mb-2">سندات الصرف</h3>
                <p className="text-muted-foreground mb-4">إدارة سندات الصرف والمدفوعات</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <div className="space-y-2">
                    <Label>المبلغ</Label>
                    <Input type="number" placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <Label>طريقة الصرف</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر طريقة الصرف" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">نقدي</SelectItem>
                        <SelectItem value="bank">تحويل بنكي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>الحساب البنكي</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الحساب" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="account1">حساب تجريبي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>البيان *</Label>
                    <Input placeholder="بيان الصرف (إلزامي)" />
                  </div>
                </div>
                <Button className="mt-4">
                  <Plus className="w-4 h-4 ml-2" />
                  إنشاء سند صرف
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
