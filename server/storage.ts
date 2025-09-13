import { 
  type User, type InsertUser,
  type Customer, type InsertCustomer,
  type BankAccount, type InsertBankAccount,
  type TreasuryTransaction, type InsertTreasuryTransaction,
  type Invoice, type InsertInvoice,
  type InvoiceItem, type InsertInvoiceItem,
  type Receipt, type InsertReceipt,
  type Payment, type InsertPayment,
  type TransitItem, type InsertTransitItem,
  type CompanySettings, type InsertCompanySettings
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  
  // Company Settings
  getCompanySettings(): Promise<CompanySettings | undefined>;
  updateCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings>;
  
  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomersByType(type: string): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;
  
  // Bank Accounts
  getBankAccounts(): Promise<BankAccount[]>;
  getBankAccount(id: string): Promise<BankAccount | undefined>;
  createBankAccount(account: InsertBankAccount): Promise<BankAccount>;
  updateBankAccount(id: string, account: Partial<InsertBankAccount>): Promise<BankAccount | undefined>;
  deleteBankAccount(id: string): Promise<boolean>;
  
  // Treasury
  getTreasuryTransactions(): Promise<TreasuryTransaction[]>;
  createTreasuryTransaction(transaction: InsertTreasuryTransaction): Promise<TreasuryTransaction>;
  getTreasuryBalance(): Promise<number>;
  
  // Invoices
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice | undefined>;
  deleteInvoice(id: string): Promise<boolean>;
  
  // Invoice Items
  getInvoiceItems(invoiceId: string): Promise<InvoiceItem[]>;
  createInvoiceItem(item: InsertInvoiceItem): Promise<InvoiceItem>;
  updateInvoiceItem(id: string, item: Partial<InsertInvoiceItem>): Promise<InvoiceItem | undefined>;
  deleteInvoiceItem(id: string): Promise<boolean>;
  
  // Receipts
  getReceipts(): Promise<Receipt[]>;
  createReceipt(receipt: InsertReceipt): Promise<Receipt>;
  
  // Payments
  getPayments(): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  
  // Transit Items
  getTransitItems(invoiceId: string): Promise<TransitItem[]>;
  createTransitItem(item: InsertTransitItem): Promise<TransitItem>;
  updateTransitItem(id: string, item: Partial<InsertTransitItem>): Promise<TransitItem | undefined>;
  deleteTransitItem(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private customers: Map<string, Customer> = new Map();
  private bankAccounts: Map<string, BankAccount> = new Map();
  private treasuryTransactions: Map<string, TreasuryTransaction> = new Map();
  private invoices: Map<string, Invoice> = new Map();
  private invoiceItems: Map<string, InvoiceItem> = new Map();
  private receipts: Map<string, Receipt> = new Map();
  private payments: Map<string, Payment> = new Map();
  private transitItems: Map<string, TransitItem> = new Map();
  private companySettings: CompanySettings | undefined = undefined;

  constructor() {
    // Initialize with default admin user
    this.createUser({
      username: "admin",
      password: "admin123",
      name: "محمد أحمد",
      role: "admin",
      permissions: ["users", "customers", "invoices", "banking", "reports", "settings"]
    });

    // Initialize default company settings
    this.companySettings = {
      id: randomUUID(),
      nameArabic: "مؤسسة أحمد عبدالله نورالدين",
      nameEnglish: "Ahmed Abdullah Nouraldeen Establishment",
      activityArabic: "للتخليص الجمركي والترانزيت والنقل الدولي",
      activityEnglish: "For Customs Clearance & Transportation",
      licenseNumber: "4003",
      taxNumber: "310430599900003",
      email: "ms203040@hotmail.com",
      phone: "0550659311",
      address: "الرياض، المملكة العربية السعودية",
      updatedAt: new Date()
    };
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      role: insertUser.role || "user",
      permissions: insertUser.permissions || [],
      id, 
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updated = { ...user, ...updateData };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  // Company Settings
  async getCompanySettings(): Promise<CompanySettings | undefined> {
    return this.companySettings;
  }

  async updateCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings> {
    this.companySettings = {
      id: this.companySettings?.id || randomUUID(),
      ...settings,
      email: settings.email || null,
      phone: settings.phone || null,
      taxNumber: settings.taxNumber || null,
      address: settings.address || null,
      updatedAt: new Date()
    };
    return this.companySettings;
  }

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async getCustomersByType(type: string): Promise<Customer[]> {
    return Array.from(this.customers.values()).filter(customer => customer.type === type);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = { 
      ...insertCustomer,
      phone: insertCustomer.phone || null,
      email: insertCustomer.email || null,
      address: insertCustomer.address || null,
      openingBalance: insertCustomer.openingBalance || "0",
      balanceType: insertCustomer.balanceType || "debit",
      id, 
      createdAt: new Date() 
    };
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: string, updateData: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const customer = this.customers.get(id);
    if (!customer) return undefined;
    
    const updated = { ...customer, ...updateData };
    this.customers.set(id, updated);
    return updated;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }

  // Bank Accounts
  async getBankAccounts(): Promise<BankAccount[]> {
    return Array.from(this.bankAccounts.values());
  }

  async getBankAccount(id: string): Promise<BankAccount | undefined> {
    return this.bankAccounts.get(id);
  }

  async createBankAccount(insertAccount: InsertBankAccount): Promise<BankAccount> {
    const id = randomUUID();
    const account: BankAccount = { 
      ...insertAccount,
      balance: insertAccount.balance || null,
      id, 
      createdAt: new Date() 
    };
    this.bankAccounts.set(id, account);
    return account;
  }

  async updateBankAccount(id: string, updateData: Partial<InsertBankAccount>): Promise<BankAccount | undefined> {
    const account = this.bankAccounts.get(id);
    if (!account) return undefined;
    
    const updated = { ...account, ...updateData };
    this.bankAccounts.set(id, updated);
    return updated;
  }

  async deleteBankAccount(id: string): Promise<boolean> {
    return this.bankAccounts.delete(id);
  }

  // Treasury
  async getTreasuryTransactions(): Promise<TreasuryTransaction[]> {
    return Array.from(this.treasuryTransactions.values());
  }

  async createTreasuryTransaction(insertTransaction: InsertTreasuryTransaction): Promise<TreasuryTransaction> {
    const id = randomUUID();
    const transaction: TreasuryTransaction = { 
      ...insertTransaction, 
      id, 
      createdAt: new Date() 
    };
    this.treasuryTransactions.set(id, transaction);
    return transaction;
  }

  async getTreasuryBalance(): Promise<number> {
    const transactions = Array.from(this.treasuryTransactions.values());
    return transactions.reduce((balance, transaction) => {
      const amount = parseFloat(transaction.amount);
      return transaction.type === 'income' ? balance + amount : balance - amount;
    }, 0);
  }

  // Invoices
  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values());
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoice: Invoice = { 
      ...insertInvoice,
      customerId: insertInvoice.customerId || null,
      customsNumber: insertInvoice.customsNumber || null,
      driverName: insertInvoice.driverName || null,
      shipperName: insertInvoice.shipperName || null,
      plateNumber: insertInvoice.plateNumber || null,
      cargoType: insertInvoice.cargoType || null,
      total: insertInvoice.total || null,
      id, 
      createdAt: new Date() 
    };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async updateInvoice(id: string, updateData: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const invoice = this.invoices.get(id);
    if (!invoice) return undefined;
    
    const updated = { ...invoice, ...updateData };
    this.invoices.set(id, updated);
    return updated;
  }

  async deleteInvoice(id: string): Promise<boolean> {
    return this.invoices.delete(id);
  }

  // Invoice Items
  async getInvoiceItems(invoiceId: string): Promise<InvoiceItem[]> {
    return Array.from(this.invoiceItems.values()).filter(item => item.invoiceId === invoiceId);
  }

  async createInvoiceItem(insertItem: InsertInvoiceItem): Promise<InvoiceItem> {
    const id = randomUUID();
    const item: InvoiceItem = { 
      ...insertItem,
      invoiceId: insertItem.invoiceId || null,
      taxRate: insertItem.taxRate || null,
      id 
    };
    this.invoiceItems.set(id, item);
    return item;
  }

  async updateInvoiceItem(id: string, updateData: Partial<InsertInvoiceItem>): Promise<InvoiceItem | undefined> {
    const item = this.invoiceItems.get(id);
    if (!item) return undefined;
    
    const updated = { ...item, ...updateData };
    this.invoiceItems.set(id, updated);
    return updated;
  }

  async deleteInvoiceItem(id: string): Promise<boolean> {
    return this.invoiceItems.delete(id);
  }

  // Receipts
  async getReceipts(): Promise<Receipt[]> {
    return Array.from(this.receipts.values());
  }

  async createReceipt(insertReceipt: InsertReceipt): Promise<Receipt> {
    const id = randomUUID();
    const receipt: Receipt = { 
      ...insertReceipt,
      customerId: insertReceipt.customerId || null,
      bankAccountId: insertReceipt.bankAccountId || null,
      description: insertReceipt.description || null,
      id, 
      createdAt: new Date() 
    };
    this.receipts.set(id, receipt);
    return receipt;
  }

  // Payments
  async getPayments(): Promise<Payment[]> {
    return Array.from(this.payments.values());
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = { 
      ...insertPayment,
      bankAccountId: insertPayment.bankAccountId || null,
      id, 
      createdAt: new Date() 
    };
    this.payments.set(id, payment);
    return payment;
  }

  // Transit Items
  async getTransitItems(invoiceId: string): Promise<TransitItem[]> {
    return Array.from(this.transitItems.values()).filter(item => item.invoiceId === invoiceId);
  }

  async createTransitItem(insertItem: InsertTransitItem): Promise<TransitItem> {
    const id = randomUUID();
    const item: TransitItem = { 
      ...insertItem,
      invoiceId: insertItem.invoiceId || null,
      returned: insertItem.returned || null,
      collected: insertItem.collected || false,
      id 
    };
    this.transitItems.set(id, item);
    return item;
  }

  async updateTransitItem(id: string, updateData: Partial<InsertTransitItem>): Promise<TransitItem | undefined> {
    const item = this.transitItems.get(id);
    if (!item) return undefined;
    
    const updated = { ...item, ...updateData };
    this.transitItems.set(id, updated);
    return updated;
  }

  async deleteTransitItem(id: string): Promise<boolean> {
    return this.transitItems.delete(id);
  }
}

export const storage = new MemStorage();
