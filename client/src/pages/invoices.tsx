import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Truck, Package, Route, FileText, Plus, Edit, Trash2, Save, Eye, Printer } from "lucide-react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema, insertInvoiceItemSchema, insertTransitItemSchema } from "@shared/schema";
import type { Customer, Invoice, InsertInvoice, InsertInvoiceItem, InsertTransitItem } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToastNotification } from "@/components/notifications/toast-provider";
import { z } from "zod";

const invoiceFormSchema = insertInvoiceSchema.extend({
  customerId: z.string().min(1, "العميل مطلوب"),
  date: z.string().min(1, "التاريخ مطلوب"),
  customsNumber: z.string().optional(),
});

const invoiceItemSchema = insertInvoiceItemSchema.extend({
  itemName: z.string().min(1, "اسم البند مطلوب"),
  amount: z.string().min(1, "المبلغ مطلوب"),
});

const transitItemSchema = insertTransitItemSchema.extend({
  driverName: z.string().min(1, "اسم السائق مطلوب"),
  plateNumber: z.string().min(1, "رقم اللوحة مطلوب"),
  declarationNumber: z.string().min(1, "رقم البيان مطلوب"),
  cargo: z.string().min(1, "البضاعة مطلوبة"),
  ferry: z.string().min(1, "العبارة مطلوبة"),
  freightUsd: z.string().min(1, "النولون بالدولار مطلوب"),
  freightSar: z.string().min(1, "النولون بالريال مطلوب"),
  clearancePermit: z.string().min(1, "إذن التسليم والتخليص مطلوب"),
  adminFees: z.string().min(1, "الرسوم الإدارية مطلوبة"),
});

type InvoiceFormData = z.infer<typeof invoiceFormSchema>;
type InvoiceItemFormData = z.infer<typeof invoiceItemSchema>;
type TransitItemFormData = z.infer<typeof transitItemSchema>;

const invoiceTypes = [
  {
    type: "export",
    title: "فاتورة صادر",
    description: "إنشاء فاتورة للبضائع المصدرة",
    icon: Truck,
    color: "bg-green-500",
    items: ["أتعاب المكتب", "نولون (الحجز)", "مصاريف أخرى"]
  },
  {
    type: "import", 
    title: "فاتورة استيراد",
    description: "إنشاء فاتورة للبضائع المستوردة",
    icon: Package,
    color: "bg-blue-500",
    items: ["رسوم جمركية", "أتعاب المكتب", "نولون", "أجور مواني", "تحميل وتنزيل", "مصاريف أخرى"]
  },
  {
    type: "transit",
    title: "فاتورة ترانزيت", 
    description: "إنشاء فاتورة للبضائع العابرة",
    icon: Route,
    color: "bg-orange-500",
    items: []
  },
  {
    type: "free",
    title: "فاتورة حر",
    description: "إنشاء فاتورة حرة",
    icon: FileText,
    color: "bg-purple-500",
    items: ["أتعاب المكتب", "مصاريف أخرى"]
  },
];

export default function Invoices() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const { toast } = useToastNotification();

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      invoiceNumber: "",
      type: "export",
      customerId: "",
      date: new Date().toISOString().split('T')[0],
      customsNumber: "",
      driverName: "",
      shipperName: "",
      plateNumber: "",
      cargoType: "",
    },
  });

  const { fields: itemFields, append: appendItem, remove: removeItem } = useFieldArray({
    control: form.control,
    name: "items" as any,
  });

  const { fields: transitFields, append: appendTransit, remove: removeTransit } = useFieldArray({
    control: form.control,
    name: "transitItems" as any,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/invoices", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      setIsDialogOpen(false);
      form.reset();
      toast("تم إنشاء الفاتورة بنجاح", "success");
    },
    onError: () => {
      toast("فشل في إنشاء الفاتورة", "error");
    },
  });

  const onSubmit = (data: any) => {
    createMutation.mutate(data);
  };

  const openInvoiceDialog = (type: string) => {
    setSelectedType(type);
    form.setValue("type", type);
    
    // Set default items based on invoice type
    const invoiceType = invoiceTypes.find(t => t.type === type);
    if (invoiceType && invoiceType.items.length > 0) {
      form.setValue("items" as any, invoiceType.items.map(item => ({
        itemName: item,
        amount: "0",
        taxRate: type === "import" && item === "أتعاب المكتب" ? "15" : "0",
        total: "0"
      })));
    }
    
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedType(null);
    setEditingInvoice(null);
    form.reset();
  };

  const getFilteredCustomers = () => {
    if (!selectedType) return customers;
    return customers.filter(customer => customer.type === selectedType);
  };

  const selectedCustomer = customers.find(c => c.id === form.watch("customerId"));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">إدارة الفواتير الجمركية</h2>
      
      {/* Invoice Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {invoiceTypes.map((invoiceType) => (
          <Card 
            key={invoiceType.type}
            className="hover:shadow-lg transition-shadow cursor-pointer group"
            onClick={() => openInvoiceDialog(invoiceType.type)}
            data-testid={`card-invoice-${invoiceType.type}`}
          >
            <CardContent className="p-6">
              <div className="text-center">
                <div className={`w-16 h-16 ${invoiceType.color} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  <invoiceType.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {invoiceType.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {invoiceType.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Invoice Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-6xl max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedType === "transit" && selectedCustomer 
                ? `رحلات ${selectedCustomer.name} بتاريخ ${new Date().toLocaleDateString('ar-SA')}`
                : invoiceTypes.find(t => t.type === selectedType)?.title
              }
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Invoice Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="invoiceNumber">رقم الفاتورة *</Label>
                <Input
                  id="invoiceNumber"
                  {...form.register("invoiceNumber")}
                  placeholder="رقم الفاتورة"
                  data-testid="input-invoice-number"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="customerId">العميل *</Label>
                <Select
                  value={form.watch("customerId")}
                  onValueChange={(value) => form.setValue("customerId", value)}
                >
                  <SelectTrigger data-testid="select-customer">
                    <SelectValue placeholder="اختر العميل" />
                  </SelectTrigger>
                  <SelectContent>
                    {getFilteredCustomers().map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="date">التاريخ *</Label>
                <Input
                  id="date"
                  type="date"
                  {...form.register("date")}
                  data-testid="input-invoice-date"
                />
              </div>
            </div>

            {/* Additional Fields for non-transit invoices */}
            {selectedType !== "transit" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedType !== "free" && (
                  <div className="space-y-2">
                    <Label htmlFor="customsNumber">الرقم الجمركي {selectedType !== "free" ? "*" : ""}</Label>
                    <Input
                      id="customsNumber"
                      {...form.register("customsNumber")}
                      placeholder="الرقم الجمركي"
                      data-testid="input-customs-number"
                    />
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="driverName">اسم السائق</Label>
                  <Input
                    id="driverName"
                    {...form.register("driverName")}
                    placeholder="اسم السائق"
                    data-testid="input-driver-name"
                  />
                </div>
                
                {selectedType !== "free" && (
                  <div className="space-y-2">
                    <Label htmlFor="shipperName">اسم الشاحن</Label>
                    <Input
                      id="shipperName"
                      {...form.register("shipperName")}
                      placeholder="اسم الشاحن"
                      data-testid="input-shipper-name"
                    />
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="plateNumber">رقم اللوحة</Label>
                  <Input
                    id="plateNumber"
                    {...form.register("plateNumber")}
                    placeholder="رقم اللوحة"
                    data-testid="input-plate-number"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cargoType">نوع البضاعة</Label>
                  <Input
                    id="cargoType"
                    {...form.register("cargoType")}
                    placeholder="نوع البضاعة"
                    data-testid="input-cargo-type"
                  />
                </div>
              </div>
            )}

            {/* Transit Items Table */}
            {selectedType === "transit" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">بنود الرحلة</h3>
                  <Button
                    type="button"
                    onClick={() => appendTransit({
                      driverName: "",
                      plateNumber: "",
                      declarationNumber: "",
                      cargo: "",
                      ferry: "",
                      freightUsd: "0",
                      freightSar: "0",
                      clearancePermit: "0",
                      adminFees: "0",
                      returned: "0",
                      total: "0",
                      collected: false
                    })}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة بند
                  </Button>
                </div>
                
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">م</TableHead>
                        <TableHead className="text-right">اسم السائق</TableHead>
                        <TableHead className="text-right">رقم اللوحة</TableHead>
                        <TableHead className="text-right">رقم البيان</TableHead>
                        <TableHead className="text-right">البضاعة</TableHead>
                        <TableHead className="text-right">العبارة</TableHead>
                        <TableHead className="text-right">النولون (دولار)</TableHead>
                        <TableHead className="text-right">النولون (ريال)</TableHead>
                        <TableHead className="text-right">إذن التسليم والتخليص</TableHead>
                        <TableHead className="text-right">الرسوم الإدارية</TableHead>
                        <TableHead className="text-right">المرتجع</TableHead>
                        <TableHead className="text-right">الإجمالي</TableHead>
                        <TableHead className="text-right">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transitFields.map((field, index) => (
                        <TableRow key={field.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>
                            <Input
                              {...form.register(`transitItems.${index}.driverName` as any)}
                              placeholder="اسم السائق"
                              className="min-w-32"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              {...form.register(`transitItems.${index}.plateNumber` as any)}
                              placeholder="رقم اللوحة"
                              className="min-w-32"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              {...form.register(`transitItems.${index}.declarationNumber` as any)}
                              placeholder="رقم البيان"
                              className="min-w-32"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              {...form.register(`transitItems.${index}.cargo` as any)}
                              placeholder="البضاعة"
                              className="min-w-32"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              {...form.register(`transitItems.${index}.ferry` as any)}
                              placeholder="العبارة"
                              className="min-w-32"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`transitItems.${index}.freightUsd` as any)}
                              placeholder="0.00"
                              className="min-w-24"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`transitItems.${index}.freightSar` as any)}
                              placeholder="0.00"
                              className="min-w-24"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`transitItems.${index}.clearancePermit` as any)}
                              placeholder="0.00"
                              className="min-w-24"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`transitItems.${index}.adminFees` as any)}
                              placeholder="0.00"
                              className="min-w-24"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`transitItems.${index}.returned` as any)}
                              placeholder="0.00"
                              className="min-w-24"
                            />
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">
                              {/* Calculate total automatically */}
                              0.00
                            </span>
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeTransit(index)}
                              className="text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Regular Invoice Items */}
            {selectedType !== "transit" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">بنود الفاتورة</h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">البند</TableHead>
                        <TableHead className="text-right">المبلغ</TableHead>
                        {selectedType === "import" && <TableHead className="text-right">الضريبة %</TableHead>}
                        <TableHead className="text-right">الإجمالي</TableHead>
                        <TableHead className="text-right">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {itemFields.map((field, index) => (
                        <TableRow key={field.id}>
                          <TableCell>
                            <Input
                              {...form.register(`items.${index}.itemName` as any)}
                              placeholder="اسم البند"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              {...form.register(`items.${index}.amount` as any)}
                              placeholder="0.00"
                            />
                          </TableCell>
                          {selectedType === "import" && (
                            <TableCell>
                              <Input
                                type="number"
                                step="0.01"
                                {...form.register(`items.${index}.taxRate` as any)}
                                placeholder="0.00"
                              />
                            </TableCell>
                          )}
                          <TableCell>
                            <span className="font-medium">0.00</span>
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(index)}
                              className="text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => appendItem({
                    itemName: "",
                    amount: "0",
                    taxRate: "0",
                    total: "0"
                  })}
                >
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة بند
                </Button>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 space-x-reverse">
              <Button type="button" variant="outline" onClick={closeDialog}>
                إلغاء
              </Button>
              {selectedType === "transit" && (
                <>
                  <Button type="button" variant="outline">
                    <Eye className="w-4 h-4 ml-2" />
                    عرض الرحلة
                  </Button>
                  <Button type="button" variant="outline">
                    <Printer className="w-4 h-4 ml-2" />
                    طباعة كشف الرحلة
                  </Button>
                </>
              )}
              <Button type="submit" disabled={createMutation.isPending}>
                <Save className="w-4 h-4 ml-2" />
                {selectedType === "transit" ? "حفظ البيانات" : "حفظ الفاتورة"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Invoices List */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الفواتير</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded"></div>
              ))}
            </div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-medium text-foreground mb-2">لا توجد فواتير</h3>
              <p className="text-muted-foreground">اختر نوع الفاتورة أعلاه لإنشاء فاتورة جديدة</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">رقم الفاتورة</TableHead>
                    <TableHead className="text-right">النوع</TableHead>
                    <TableHead className="text-right">العميل</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">الرقم الجمركي</TableHead>
                    <TableHead className="text-right">الإجمالي</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                      <TableCell>
                        {invoiceTypes.find(t => t.type === invoice.type)?.title}
                      </TableCell>
                      <TableCell>
                        {customers.find(c => c.id === invoice.customerId)?.name || "-"}
                      </TableCell>
                      <TableCell>
                        {new Date(invoice.date).toLocaleDateString('ar-SA')}
                      </TableCell>
                      <TableCell>{invoice.customsNumber || "-"}</TableCell>
                      <TableCell className="font-medium">
                        {new Intl.NumberFormat('ar-SA', {
                          style: 'currency',
                          currency: 'SAR'
                        }).format(parseFloat(invoice.total || "0"))}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2 space-x-reverse">
                          <Button variant="ghost" size="icon">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Printer className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive">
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