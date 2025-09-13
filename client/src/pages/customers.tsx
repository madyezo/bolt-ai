import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCustomerSchema } from "@shared/schema";
import type { Customer, InsertCustomer } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToastNotification } from "@/components/notifications/toast-provider";
import { z } from "zod";

const customerFormSchema = insertCustomerSchema.extend({
  name: z.string().min(1, "اسم العميل مطلوب"),
  type: z.enum(["export", "import", "transit", "free"], {
    required_error: "نوع العميل مطلوب"
  }),
  openingBalance: z.string().default("0"),
  balanceType: z.enum(["debit", "credit"]).default("debit"),
});

type CustomerFormData = z.infer<typeof customerFormSchema>;

const customerTypeLabels = {
  export: "صادر",
  import: "وارد", 
  transit: "ترانزيت",
  free: "حر"
};

const customerTypeBadgeColors = {
  export: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  import: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  transit: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  free: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
};

export default function Customers() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const { toast } = useToastNotification();

  const { data: customers = [], isLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: "",
      type: "import",
      phone: "",
      email: "",
      address: "",
      openingBalance: "0",
      balanceType: "debit",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCustomer) => {
      const response = await apiRequest("POST", "/api/customers", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      setIsDialogOpen(false);
      form.reset();
      toast("تم إضافة العميل بنجاح", "success");
    },
    onError: () => {
      toast("فشل في إضافة العميل", "error");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertCustomer> }) => {
      const response = await apiRequest("PUT", `/api/customers/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      setIsDialogOpen(false);
      setEditingCustomer(null);
      form.reset();
      toast("تم تحديث العميل بنجاح", "success");
    },
    onError: () => {
      toast("فشل في تحديث العميل", "error");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/customers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      toast("تم حذف العميل بنجاح", "success");
    },
    onError: () => {
      toast("فشل في حذف العميل", "error");
    },
  });

  const onSubmit = (data: CustomerFormData) => {
    if (editingCustomer) {
      updateMutation.mutate({ id: editingCustomer.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    form.reset({
      name: customer.name,
      type: customer.type as any,
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || "",
      openingBalance: customer.openingBalance || "0",
      balanceType: customer.balanceType as any || "debit",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا العميل؟")) {
      deleteMutation.mutate(id);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingCustomer(null);
    form.reset();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">إدارة العملاء</h2>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">إدارة العملاء</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-customer">
              <Plus className="w-4 h-4 ml-2" />
              إضافة عميل جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? "تعديل العميل" : "إضافة عميل جديد"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">اسم العميل *</Label>
                  <Input
                    id="name"
                    {...form.register("name")}
                    placeholder="أدخل اسم العميل"
                    data-testid="input-customer-name"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="type">نوع العميل *</Label>
                  <Select
                    value={form.watch("type")}
                    onValueChange={(value: any) => form.setValue("type", value)}
                  >
                    <SelectTrigger data-testid="select-customer-type">
                      <SelectValue placeholder="اختر نوع العميل" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="export">صادر</SelectItem>
                      <SelectItem value="import">وارد</SelectItem>
                      <SelectItem value="transit">ترانزيت</SelectItem>
                      <SelectItem value="free">حر</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.type && (
                    <p className="text-sm text-destructive">{form.formState.errors.type.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الجوال</Label>
                  <Input
                    id="phone"
                    {...form.register("phone")}
                    placeholder="أدخل رقم الجوال"
                    data-testid="input-customer-phone"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register("email")}
                    placeholder="أدخل البريد الإلكتروني"
                    data-testid="input-customer-email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">العنوان</Label>
                <Textarea
                  id="address"
                  {...form.register("address")}
                  placeholder="أدخل العنوان"
                  rows={3}
                  data-testid="textarea-customer-address"
                />
              </div>

                <div className="space-y-4">
                  <Label>الرصيد الافتتاحي</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="openingBalance">المبلغ</Label>
                      <Input
                        id="openingBalance"
                        type="number"
                        step="0.01"
                        {...form.register("openingBalance")}
                        placeholder="0.00"
                        data-testid="input-opening-balance"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>نوع الرصيد</Label>
                      <RadioGroup
                        value={form.watch("balanceType")}
                        onValueChange={(value: any) => form.setValue("balanceType", value)}
                        className="flex space-x-4 space-x-reverse"
                      >
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <RadioGroupItem value="debit" id="debit" />
                          <Label htmlFor="debit">مدين (مستحق على العميل)</Label>
                        </div>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <RadioGroupItem value="credit" id="credit" />
                          <Label htmlFor="credit">دائن (مستحق للعميل)</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                </div>

              <div className="flex justify-end space-x-4 space-x-reverse">
                <Button type="button" variant="outline" onClick={closeDialog} data-testid="button-cancel-customer">
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-save-customer"
                >
                  {editingCustomer ? "تحديث العميل" : "حفظ العميل"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {customers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">لا يوجد عملاء</h3>
              <p className="text-muted-foreground mb-4">ابدأ بإضافة عميل جديد للنظام</p>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة عميل جديد
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الاسم</TableHead>
                    <TableHead className="text-right">النوع</TableHead>
                    <TableHead className="text-right">الجوال</TableHead>
                    <TableHead className="text-right">البريد الإلكتروني</TableHead>
                    <TableHead className="text-right">العنوان</TableHead>
                    <TableHead className="text-right">الرصيد</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id} data-testid={`row-customer-${customer.id}`}>
                      <TableCell className="font-medium" data-testid={`text-customer-name-${customer.id}`}>
                        {customer.name}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          className={customerTypeBadgeColors[customer.type as keyof typeof customerTypeBadgeColors]}
                          data-testid={`badge-customer-type-${customer.id}`}
                        >
                          {customerTypeLabels[customer.type as keyof typeof customerTypeLabels]}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-customer-phone-${customer.id}`}>
                        {customer.phone || "-"}
                      </TableCell>
                      <TableCell data-testid={`text-customer-email-${customer.id}`}>
                        {customer.email || "-"}
                      </TableCell>
                      <TableCell className="max-w-xs truncate" data-testid={`text-customer-address-${customer.id}`}>
                        {customer.address || "-"}
                      </TableCell>
                      <TableCell data-testid={`text-customer-balance-${customer.id}`}>
                        {parseFloat(customer.openingBalance || "0") !== 0 ? (
                          <span className={customer.balanceType === 'debit' ? 'text-red-600' : 'text-green-600'}>
                            {new Intl.NumberFormat('ar-SA', {
                              style: 'currency',
                              currency: 'SAR'
                            }).format(parseFloat(customer.openingBalance || "0"))}
                            <span className="text-xs mr-1">
                              {customer.balanceType === 'debit' ? '(مدين)' : '(دائن)'}
                            </span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2 space-x-reverse">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(customer)}
                            data-testid={`button-edit-customer-${customer.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(customer.id)}
                            className="text-destructive hover:text-destructive"
                            data-testid={`button-delete-customer-${customer.id}`}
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
    </div>
  );
}