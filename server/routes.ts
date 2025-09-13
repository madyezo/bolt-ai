import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertCustomerSchema, insertBankAccountSchema, insertTreasuryTransactionSchema,
  insertInvoiceSchema, insertInvoiceItemSchema, insertReceiptSchema, insertPaymentSchema,
  insertTransitItemSchema, insertUserSchema, insertCompanySettingsSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
      }
      
      res.json({ user: { id: user.id, username: user.username, name: user.name } });
    } catch (error) {
      res.status(500).json({ message: "خطأ في الخادم" });
    }
  });

  // Customers
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب العملاء" });
    }
  });

  app.get("/api/customers/by-type/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const customers = await storage.getCustomersByType(type);
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب العملاء" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.json(customer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء العميل" });
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const customerData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(id, customerData);
      
      if (!customer) {
        return res.status(404).json({ message: "العميل غير موجود" });
      }
      
      res.json(customer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في تحديث العميل" });
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteCustomer(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "العميل غير موجود" });
      }
      
      res.json({ message: "تم حذف العميل بنجاح" });
    } catch (error) {
      res.status(500).json({ message: "خطأ في حذف العميل" });
    }
  });

  // Bank Accounts
  app.get("/api/bank-accounts", async (req, res) => {
    try {
      const accounts = await storage.getBankAccounts();
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب الحسابات البنكية" });
    }
  });

  app.post("/api/bank-accounts", async (req, res) => {
    try {
      const accountData = insertBankAccountSchema.parse(req.body);
      const account = await storage.createBankAccount(accountData);
      res.json(account);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء الحساب البنكي" });
    }
  });

  app.put("/api/bank-accounts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const accountData = insertBankAccountSchema.partial().parse(req.body);
      const account = await storage.updateBankAccount(id, accountData);
      
      if (!account) {
        return res.status(404).json({ message: "الحساب البنكي غير موجود" });
      }
      
      res.json(account);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في تحديث الحساب البنكي" });
    }
  });

  app.delete("/api/bank-accounts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteBankAccount(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "الحساب البنكي غير موجود" });
      }
      
      res.json({ message: "تم حذف الحساب البنكي بنجاح" });
    } catch (error) {
      res.status(500).json({ message: "خطأ في حذف الحساب البنكي" });
    }
  });

  // Treasury
  app.get("/api/treasury/balance", async (req, res) => {
    try {
      const balance = await storage.getTreasuryBalance();
      res.json({ balance });
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب رصيد الخزنة" });
    }
  });

  app.get("/api/treasury/transactions", async (req, res) => {
    try {
      const transactions = await storage.getTreasuryTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب حركات الخزنة" });
    }
  });

  app.post("/api/treasury/transactions", async (req, res) => {
    try {
      const transactionData = insertTreasuryTransactionSchema.parse(req.body);
      const transaction = await storage.createTreasuryTransaction(transactionData);
      res.json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء حركة الخزنة" });
    }
  });

  // Invoices
  app.get("/api/invoices", async (req, res) => {
    try {
      const invoices = await storage.getInvoices();
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب الفواتير" });
    }
  });

  app.post("/api/invoices", async (req, res) => {
    try {
      const invoiceData = insertInvoiceSchema.parse(req.body);
      const invoice = await storage.createInvoice(invoiceData);
      res.json(invoice);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء الفاتورة" });
    }
  });

  app.get("/api/invoices/:id/items", async (req, res) => {
    try {
      const { id } = req.params;
      const items = await storage.getInvoiceItems(id);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب بنود الفاتورة" });
    }
  });

  app.post("/api/invoices/:id/items", async (req, res) => {
    try {
      const { id } = req.params;
      const itemData = insertInvoiceItemSchema.parse({ ...req.body, invoiceId: id });
      const item = await storage.createInvoiceItem(itemData);
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء بند الفاتورة" });
    }
  });

  // Receipts
  app.get("/api/receipts", async (req, res) => {
    try {
      const receipts = await storage.getReceipts();
      res.json(receipts);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب سندات القبض" });
    }
  });

  app.post("/api/receipts", async (req, res) => {
    try {
      const receiptData = insertReceiptSchema.parse(req.body);
      const receipt = await storage.createReceipt(receiptData);
      res.json(receipt);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء سند القبض" });
    }
  });

  // Payments
  app.get("/api/payments", async (req, res) => {
    try {
      const payments = await storage.getPayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب سندات الصرف" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(paymentData);
      res.json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء سند الصرف" });
    }
  });

  // Users Management
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users.map(user => ({ ...user, password: undefined }))); // Don't send passwords
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب المستخدمين" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json({ ...user, password: undefined });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في إنشاء المستخدم" });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const userData = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(id, userData);
      
      if (!user) {
        return res.status(404).json({ message: "المستخدم غير موجود" });
      }
      
      res.json({ ...user, password: undefined });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في تحديث المستخدم" });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteUser(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "المستخدم غير موجود" });
      }
      
      res.json({ message: "تم حذف المستخدم بنجاح" });
    } catch (error) {
      res.status(500).json({ message: "خطأ في حذف المستخدم" });
    }
  });

  // Company Settings
  app.get("/api/company-settings", async (req, res) => {
    try {
      const settings = await storage.getCompanySettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب بيانات الشركة" });
    }
  });

  app.put("/api/company-settings", async (req, res) => {
    try {
      const settingsData = insertCompanySettingsSchema.parse(req.body);
      const settings = await storage.updateCompanySettings(settingsData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "بيانات غير صحيحة", errors: error.errors });
      }
      res.status(500).json({ message: "خطأ في تحديث بيانات الشركة" });
    }
  });

  // Statistics
  app.get("/api/statistics", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      const invoices = await storage.getInvoices();
      const treasuryBalance = await storage.getTreasuryBalance();
      const bankAccounts = await storage.getBankAccounts();
      
      const bankBalance = bankAccounts.reduce((total, account) => {
        return total + parseFloat(account.balance || "0");
      }, 0);

      const monthlyInvoices = invoices.filter(invoice => {
        const invoiceDate = new Date(invoice.date);
        const now = new Date();
        return invoiceDate.getMonth() === now.getMonth() && 
               invoiceDate.getFullYear() === now.getFullYear();
      }).length;

      res.json({
        totalCustomers: customers.length,
        monthlyInvoices,
        treasuryBalance,
        bankBalance
      });
    } catch (error) {
      res.status(500).json({ message: "خطأ في جلب الإحصائيات" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
