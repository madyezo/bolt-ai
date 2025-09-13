import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Users, 
  Building, 
  Palette, 
  Plus, 
  Edit, 
  Trash2,
  Moon,
  Sun,
  Eye,
  EyeOff
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, insertCompanySettingsSchema } from "@shared/schema";
import type { User, InsertUser, CompanySettings, InsertCompanySettings } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToastNotification } from "@/components/notifications/toast-provider";
import { useTheme } from "@/components/layout/theme-provider";
import { z } from "zod";

const userFormSchema = insertUserSchema.extend({
  name: z.string().min(1, "اسم المستخدم مطلوب"),
  username: z.string().min(1, "اسم الدخول مطلوب"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
  role: z.enum(["admin", "user"], {
    required_error: "الدور مطلوب"
  }),
});

const companyFormSchema = insertCompanySettingsSchema.extend({
  nameArabic: z.string().min(1, "اسم الشركة بالعربية مطلوب"),
  nameEnglish: z.string().min(1, "اسم الشركة بالإنجليزية مطلوب"),
  activityArabic: z.string().min(1, "نشاط الشركة بالعربية مطلوب"),
  activityEnglish: z.string().min(1, "نشاط الشركة بالإنجليزية مطلوب"),
  licenseNumber: z.string().min(1, "رقم الترخيص مطلوب"),
});

type UserFormData = z.infer<typeof userFormSchema>;
type CompanyFormData = z.infer<typeof companyFormSchema>;

const permissionLabels = {
  users: "إدارة المستخدمين",
  customers: "إدارة العملاء", 
  invoices: "إدارة الفواتير",
  banking: "إدارة البنوك",
  reports: "التقارير",
  settings: "الإعدادات"
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState<"users" | "company" | "appearance">("users");
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToastNotification();
  const { theme, toggleTheme } = useTheme();

  // Users queries and mutations
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: companySettings, isLoading: companyLoading } = useQuery<CompanySettings>({
    queryKey: ["/api/company-settings"],
  });

  const userForm = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: "",
      username: "",
      password: "",
      role: "user",
      permissions: [],
    },
  });

  const companyForm = useForm<CompanyFormData>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: companySettings || {
      nameArabic: "",
      nameEnglish: "",
      activityArabic: "",
      activityEnglish: "",
      licenseNumber: "",
      taxNumber: "",
      email: "",
      phone: "",
    },
  });

  React.useEffect(() => {
    if (companySettings) {
      companyForm.reset({
        nameArabic: companySettings.nameArabic,
        nameEnglish: companySettings.nameEnglish,
        activityArabic: companySettings.activityArabic,
        activityEnglish: companySettings.activityEnglish,
        licenseNumber: companySettings.licenseNumber,
        taxNumber: companySettings.taxNumber || "",
        email: companySettings.email || "",
        phone: companySettings.phone || "",
      });
    }
  }, [companySettings, companyForm]);

  const createUserMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const response = await apiRequest("POST", "/api/users", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setIsUserDialogOpen(false);
      userForm.reset();
      toast("تم إضافة المستخدم بنجاح", "success");
    },
    onError: () => {
      toast("فشل في إضافة المستخدم", "error");
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertUser> }) => {
      const response = await apiRequest("PUT", `/api/users/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setIsUserDialogOpen(false);
      setEditingUser(null);
      userForm.reset();
      toast("تم تحديث المستخدم بنجاح", "success");
    },
    onError: () => {
      toast("فشل في تحديث المستخدم", "error");
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast("تم حذف المستخدم بنجاح", "success");
    },
    onError: () => {
      toast("فشل في حذف المستخدم", "error");
    },
  });

  const updateCompanyMutation = useMutation({
    mutationFn: async (data: InsertCompanySettings) => {
      const response = await apiRequest("PUT", "/api/company-settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/company-settings"] });
      toast("تم تحديث بيانات الشركة بنجاح", "success");
    },
    onError: () => {
      toast("فشل في تحديث بيانات الشركة", "error");
    },
  });

  const onUserSubmit = (data: UserFormData) => {
    if (editingUser) {
      updateUserMutation.mutate({ id: editingUser.id, data });
    } else {
      createUserMutation.mutate(data);
    }
  };

  const onCompanySubmit = (data: CompanyFormData) => {
    updateCompanyMutation.mutate(data);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    userForm.reset({
      name: user.name,
      username: user.username,
      password: "",
      role: user.role as any,
      permissions: user.permissions || [],
    });
    setIsUserDialogOpen(true);
  };

  const handleDeleteUser = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا المستخدم؟")) {
      deleteUserMutation.mutate(id);
    }
  };

  const closeUserDialog = () => {
    setIsUserDialogOpen(false);
    setEditingUser(null);
    userForm.reset();
    setShowPassword(false);
  };

  const settingsTabs = [
    { key: "users", label: "إدارة المستخدمين", icon: Users },
    { key: "company", label: "بيانات الشركة", icon: Building },
    { key: "appearance", label: "تنسيق البرنامج", icon: Palette },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">الإعدادات</h2>
      
      {/* Settings Tabs */}
      <div className="flex space-x-1 space-x-reverse bg-muted rounded-lg p-1">
        {settingsTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex items-center px-4 py-2 rounded-md transition-colors ${
              activeTab === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid={`tab-${tab.key}`}
          >
            <tab.icon className="w-4 h-4 ml-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Users Management Tab */}
      {activeTab === "users" && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>إدارة المستخدمين</CardTitle>
              <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-user">
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة مستخدم جديد
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingUser ? "تعديل المستخدم" : "إضافة مستخدم جديد"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={userForm.handleSubmit(onUserSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">الاسم *</Label>
                        <Input
                          id="name"
                          {...userForm.register("name")}
                          placeholder="أدخل اسم المستخدم"
                          data-testid="input-user-name"
                        />
                        {userForm.formState.errors.name && (
                          <p className="text-sm text-destructive">{userForm.formState.errors.name.message}</p>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="username">اسم الدخول *</Label>
                        <Input
                          id="username"
                          {...userForm.register("username")}
                          placeholder="أدخل اسم الدخول"
                          data-testid="input-username"
                        />
                        {userForm.formState.errors.username && (
                          <p className="text-sm text-destructive">{userForm.formState.errors.username.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password">كلمة المرور *</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            {...userForm.register("password")}
                            placeholder={editingUser ? "اتركه فارغ لعدم التغيير" : "أدخل كلمة المرور"}
                            data-testid="input-password"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute left-2 top-1/2 transform -translate-y-1/2 h-8 w-8"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        {userForm.formState.errors.password && (
                          <p className="text-sm text-destructive">{userForm.formState.errors.password.message}</p>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="role">الدور *</Label>
                        <Select
                          value={userForm.watch("role")}
                          onValueChange={(value: any) => userForm.setValue("role", value)}
                        >
                          <SelectTrigger data-testid="select-user-role">
                            <SelectValue placeholder="اختر الدور" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">مدير</SelectItem>
                            <SelectItem value="user">مستخدم</SelectItem>
                          </SelectContent>
                        </Select>
                        {userForm.formState.errors.role && (
                          <p className="text-sm text-destructive">{userForm.formState.errors.role.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>الصلاحيات</Label>
                      <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                        {Object.entries(permissionLabels).map(([key, label]) => (
                          <div key={key} className="flex items-center space-x-2 space-x-reverse">
                            <Switch
                              id={key}
                              checked={userForm.watch("permissions")?.includes(key) || false}
                              onCheckedChange={(checked) => {
                                const currentPermissions = userForm.watch("permissions") || [];
                                if (checked) {
                                  userForm.setValue("permissions", [...currentPermissions, key]);
                                } else {
                                  userForm.setValue("permissions", currentPermissions.filter(p => p !== key));
                                }
                              }}
                              data-testid={`switch-permission-${key}`}
                            />
                            <Label htmlFor={key} className="text-sm">{label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end space-x-4 space-x-reverse">
                      <Button type="button" variant="outline" onClick={closeUserDialog}>
                        إلغاء
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createUserMutation.isPending || updateUserMutation.isPending}
                        data-testid="button-save-user"
                      >
                        {editingUser ? "تحديث المستخدم" : "حفظ المستخدم"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {usersLoading ? (
              <div className="animate-pulse space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-muted rounded"></div>
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">لا يوجد مستخدمين</h3>
                <p className="text-muted-foreground mb-4">ابدأ بإضافة مستخدم جديد للنظام</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">الاسم</TableHead>
                      <TableHead className="text-right">اسم الدخول</TableHead>
                      <TableHead className="text-right">الدور</TableHead>
                      <TableHead className="text-right">الصلاحيات</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.username}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            user.role === 'admin' 
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          }`}>
                            {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {(user.permissions || []).slice(0, 3).map((permission) => (
                              <span 
                                key={permission} 
                                className="px-2 py-1 bg-muted rounded text-xs"
                              >
                                {permissionLabels[permission as keyof typeof permissionLabels]}
                              </span>
                            ))}
                            {(user.permissions || []).length > 3 && (
                              <span className="px-2 py-1 bg-muted rounded text-xs">
                                +{(user.permissions || []).length - 3}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2 space-x-reverse">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditUser(user)}
                              data-testid={`button-edit-user-${user.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            {user.username !== "admin" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-destructive hover:text-destructive"
                                data-testid={`button-delete-user-${user.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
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

      {/* Company Settings Tab */}
      {activeTab === "company" && (
        <Card>
          <CardHeader>
            <CardTitle>بيانات الشركة</CardTitle>
            <p className="text-sm text-muted-foreground">
              هذه البيانات ستظهر في رؤوس الفواتير والتقارير المطبوعة
            </p>
          </CardHeader>
          <CardContent>
            {companyLoading ? (
              <div className="animate-pulse space-y-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-16 bg-muted rounded"></div>
                ))}
              </div>
            ) : (
              <form onSubmit={companyForm.handleSubmit(onCompanySubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="nameArabic">اسم الشركة بالعربية *</Label>
                    <Input
                      id="nameArabic"
                      {...companyForm.register("nameArabic")}
                      placeholder="أدخل اسم الشركة بالعربية"
                      data-testid="input-company-name-ar"
                    />
                    {companyForm.formState.errors.nameArabic && (
                      <p className="text-sm text-destructive">{companyForm.formState.errors.nameArabic.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="nameEnglish">اسم الشركة بالإنجليزية *</Label>
                    <Input
                      id="nameEnglish"
                      {...companyForm.register("nameEnglish")}
                      placeholder="أدخل اسم الشركة بالإنجليزية"
                      data-testid="input-company-name-en"
                    />
                    {companyForm.formState.errors.nameEnglish && (
                      <p className="text-sm text-destructive">{companyForm.formState.errors.nameEnglish.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="activityArabic">نشاط الشركة بالعربية *</Label>
                    <Textarea
                      id="activityArabic"
                      {...companyForm.register("activityArabic")}
                      placeholder="أدخل نشاط الشركة بالعربية"
                      rows={3}
                      data-testid="textarea-activity-ar"
                    />
                    {companyForm.formState.errors.activityArabic && (
                      <p className="text-sm text-destructive">{companyForm.formState.errors.activityArabic.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="activityEnglish">نشاط الشركة بالإنجليزية *</Label>
                    <Textarea
                      id="activityEnglish"
                      {...companyForm.register("activityEnglish")}
                      placeholder="أدخل نشاط الشركة بالإنجليزية"
                      rows={3}
                      data-testid="textarea-activity-en"
                    />
                    {companyForm.formState.errors.activityEnglish && (
                      <p className="text-sm text-destructive">{companyForm.formState.errors.activityEnglish.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">رقم الترخيص *</Label>
                    <Input
                      id="licenseNumber"
                      {...companyForm.register("licenseNumber")}
                      placeholder="أدخل رقم الترخيص"
                      data-testid="input-license-number"
                    />
                    {companyForm.formState.errors.licenseNumber && (
                      <p className="text-sm text-destructive">{companyForm.formState.errors.licenseNumber.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="taxNumber">الرقم الضريبي</Label>
                    <Input
                      id="taxNumber"
                      {...companyForm.register("taxNumber")}
                      placeholder="أدخل الرقم الضريبي"
                      data-testid="input-tax-number"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      {...companyForm.register("email")}
                      placeholder="أدخل البريد الإلكتروني"
                      data-testid="input-company-email"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone">رقم الجوال</Label>
                    <Input
                      id="phone"
                      {...companyForm.register("phone")}
                      placeholder="أدخل رقم الجوال"
                      data-testid="input-company-phone"
                    />
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">عنوان الشركة</Label>
                    <Input
                      id="address"
                      {...companyForm.register("address")}
                      placeholder="أدخل عنوان الشركة"
                      data-testid="input-company-address"
                    />
                  </div>
                </div>

                <Separator />

                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">معاينة الرأس المطبوع:</h4>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded border text-sm">
                    <div className="flex justify-between">
                      <div className="text-right">
                        <div className="font-bold text-lg">{companyForm.watch("nameArabic") || "اسم الشركة"}</div>
                        <div className="text-sm mt-1">{companyForm.watch("activityArabic") || "نشاط الشركة"}</div>
                        <div className="text-sm">الرقم الضريبي: {companyForm.watch("taxNumber") || "000000000000000"}</div>
                        <div className="text-sm">ترخيص رقم: {companyForm.watch("licenseNumber") || "0000"}</div>
                        <div className="text-sm">الجوال: {companyForm.watch("phone") || "05xxxxxxxx"}</div>
                        <div className="text-sm mt-2 font-medium">العنوان: {companyForm.watch("address") || "عنوان الشركة"}</div>
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-lg">{companyForm.watch("nameEnglish") || "Company Name"}</div>
                        <div className="text-sm mt-1">{companyForm.watch("activityEnglish") || "Company Activity"}</div>
                        <div className="text-sm">Tax Number: {companyForm.watch("taxNumber") || "000000000000000"}</div>
                        <div className="text-sm">License No.: {companyForm.watch("licenseNumber") || "0000"}</div>
                        <div className="text-sm">Mobile: {companyForm.watch("phone") || "05xxxxxxxx"}</div>
                        <div className="text-sm mt-2 font-medium">Address: {companyForm.watch("address") || "Company Address"}</div>
                      </div>
                    </div>
                    <div className="text-center mt-4 pt-4 border-t">
                      <div className="text-sm">
                        <span className="font-medium">العنوان:</span> {companyForm.watch("address") || "عنوان الشركة"}
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">الجوال:</span> {companyForm.watch("phone") || "05xxxxxxxx"} | 
                        <span className="font-medium"> الإيميل:</span> {companyForm.watch("email") || "email@company.com"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button 
                    type="submit" 
                    disabled={updateCompanyMutation.isPending}
                    data-testid="button-save-company"
                  >
                    حفظ بيانات الشركة
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* Appearance Tab */}
      {activeTab === "appearance" && (
        <Card>
          <CardHeader>
            <CardTitle>تنسيق البرنامج</CardTitle>
            <p className="text-sm text-muted-foreground">
              اضبط مظهر البرنامج والإعدادات المرئية
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base">المظهر</Label>
                <p className="text-sm text-muted-foreground">اختر بين المظهر الليلي والنهاري</p>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                data-testid="button-toggle-theme-settings"
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
            </div>
            
            <Separator />
            
            <div className="space-y-4">
              <Label className="text-base">الألوان</Label>
              <div className="grid grid-cols-4 gap-4">
                {[
                  { name: "الأساسي", class: "bg-primary", color: "hsl(207, 75%, 42%)" },
                  { name: "الثانوي", class: "bg-secondary", color: "hsl(120, 48%, 39%)" },
                  { name: "التمييز", class: "bg-accent", color: "hsl(35, 91%, 47%)" },
                  { name: "الخطر", class: "bg-destructive", color: "hsl(356, 91%, 55%)" },
                ].map((colorItem) => (
                  <div key={colorItem.name} className="text-center">
                    <div className={`w-16 h-16 ${colorItem.class} rounded-lg mx-auto mb-2`}></div>
                    <p className="text-sm font-medium">{colorItem.name}</p>
                    <p className="text-xs text-muted-foreground">{colorItem.color}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-4">
              <Label className="text-base">معلومات النظام</Label>
              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">إصدار النظام:</span>
                  <span className="text-sm font-mono">v1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">اللغة:</span>
                  <span className="text-sm">العربية (RTL)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">المطور:</span>
                  <span className="text-sm">نظام إدارة العمليات الجمركية</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}