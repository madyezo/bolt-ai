import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"), // admin, user
  permissions: text("permissions").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const companySettings = pgTable("company_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nameArabic: text("name_arabic").notNull(),
  nameEnglish: text("name_english").notNull(),
  activityArabic: text("activity_arabic").notNull(),
  activityEnglish: text("activity_english").notNull(),
  licenseNumber: text("license_number").notNull(),
  taxNumber: text("tax_number"),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // export, import, transit, free
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  openingBalance: decimal("opening_balance", { precision: 12, scale: 2 }).default("0"),
  balanceType: text("balance_type").default("debit"), // debit (مدين), credit (دائن)
  createdAt: timestamp("created_at").defaultNow(),
});

export const bankAccounts = pgTable("bank_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  balance: decimal("balance", { precision: 12, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const treasuryTransactions = pgTable("treasury_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // income, expense
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description").notNull(),
  referenceType: text("reference_type"), // invoice, receipt, payment
  referenceId: varchar("reference_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  type: text("type").notNull(), // export, import, transit, free
  customerId: varchar("customer_id").references(() => customers.id),
  date: timestamp("date").notNull(),
  customsNumber: text("customs_number"),
  driverName: text("driver_name"),
  shipperName: text("shipper_name"),
  plateNumber: text("plate_number"),
  cargoType: text("cargo_type"),
  total: decimal("total", { precision: 12, scale: 2 }).default("0"),
  status: text("status").default("draft"), // draft, confirmed, paid
  createdAt: timestamp("created_at").defaultNow(),
});

export const invoiceItems = pgTable("invoice_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").references(() => invoices.id),
  itemName: text("item_name").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("0"),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),
});

export const receipts = pgTable("receipts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  receiptNumber: text("receipt_number").notNull().unique(),
  customerId: varchar("customer_id").references(() => customers.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").notNull(), // cash, bank_transfer
  bankAccountId: varchar("bank_account_id").references(() => bankAccounts.id),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paymentNumber: text("payment_number").notNull().unique(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").notNull(), // cash, bank_transfer
  bankAccountId: varchar("bank_account_id").references(() => bankAccounts.id),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transitItems = pgTable("transit_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").references(() => invoices.id),
  driverName: text("driver_name").notNull(),
  plateNumber: text("plate_number").notNull(),
  declarationNumber: text("declaration_number").notNull(),
  cargo: text("cargo").notNull(),
  ferry: text("ferry").notNull(),
  freightUsd: decimal("freight_usd", { precision: 12, scale: 2 }).notNull(),
  freightSar: decimal("freight_sar", { precision: 12, scale: 2 }).notNull(),
  clearancePermit: decimal("clearance_permit", { precision: 12, scale: 2 }).notNull(),
  adminFees: decimal("admin_fees", { precision: 12, scale: 2 }).notNull(),
  returned: decimal("returned", { precision: 12, scale: 2 }).default("0"),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),
  collected: boolean("collected").default(false),
});

// Customer Transactions for account statements
export const customerTransactions = pgTable("customer_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").references(() => customers.id).notNull(),
  type: text("type").notNull(), // debit, credit
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description").notNull(),
  referenceType: text("reference_type"), // invoice, receipt, payment
  referenceId: varchar("reference_id"),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertCompanySettingsSchema = createInsertSchema(companySettings).omit({
  id: true,
  updatedAt: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});

export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({
  id: true,
  createdAt: true,
});

export const insertTreasuryTransactionSchema = createInsertSchema(treasuryTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
});

export const insertInvoiceItemSchema = createInsertSchema(invoiceItems).omit({
  id: true,
});

export const insertReceiptSchema = createInsertSchema(receipts).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertTransitItemSchema = createInsertSchema(transitItems).omit({});

export const insertCustomerTransactionSchema = createInsertSchema(customerTransactions).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;
export type BankAccount = typeof bankAccounts.$inferSelect;

export type InsertTreasuryTransaction = z.infer<typeof insertTreasuryTransactionSchema>;
export type TreasuryTransaction = typeof treasuryTransactions.$inferSelect;

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;
export type InvoiceItem = typeof invoiceItems.$inferSelect;

export type InsertReceipt = z.infer<typeof insertReceiptSchema>;
export type Receipt = typeof receipts.$inferSelect;

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

export type InsertTransitItem = z.infer<typeof insertTransitItemSchema>;
export type TransitItem = typeof transitItems.$inferSelect;

export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;
export type CompanySettings = typeof companySettings.$inferSelect;

export type InsertCustomerTransaction = z.infer<typeof insertCustomerTransactionSchema>;
export type CustomerTransaction = typeof customerTransactions.$inferSelect;