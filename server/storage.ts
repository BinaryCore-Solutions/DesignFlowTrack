import { 
  clients, projects, timeEntries, invoices, privacySettings,
  type Client, type InsertClient,
  type Project, type InsertProject,
  type TimeEntry, type InsertTimeEntry,
  type Invoice, type InsertInvoice,
  type PrivacySettings, type InsertPrivacySettings
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // Clients
  getClient(id: string): Promise<Client | undefined>;
  getAllClients(): Promise<Client[]>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client>;
  deleteClient(id: string): Promise<void>;

  // Projects
  getProject(id: string): Promise<Project | undefined>;
  getAllProjects(): Promise<Project[]>;
  getProjectsByClient(clientId: string): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: string): Promise<void>;

  // Time Entries
  getTimeEntry(id: string): Promise<TimeEntry | undefined>;
  getTimeEntriesByProject(projectId: string): Promise<TimeEntry[]>;
  getRunningTimeEntry(): Promise<TimeEntry | undefined>;
  createTimeEntry(timeEntry: InsertTimeEntry): Promise<TimeEntry>;
  updateTimeEntry(id: string, timeEntry: Partial<InsertTimeEntry>): Promise<TimeEntry>;
  deleteTimeEntry(id: string): Promise<void>;

  // Invoices
  getInvoice(id: string): Promise<Invoice | undefined>;
  getAllInvoices(): Promise<Invoice[]>;
  getInvoicesByClient(clientId: string): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: string): Promise<void>;

  // Privacy Settings
  getPrivacySettings(): Promise<PrivacySettings | undefined>;
  updatePrivacySettings(settings: Partial<InsertPrivacySettings>): Promise<PrivacySettings>;

  // Analytics
  getDashboardStats(): Promise<{
    totalRevenue: number;
    hoursLogged: number;
    activeProjects: number;
    pendingInvoices: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Clients
  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async getAllClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async updateClient(id: string, client: Partial<InsertClient>): Promise<Client> {
    const [updatedClient] = await db
      .update(clients)
      .set({ ...client, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return updatedClient;
  }

  async deleteClient(id: string): Promise<void> {
    await db.delete(clients).where(eq(clients.id, id));
  }

  // Projects
  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async getAllProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getProjectsByClient(clientId: string): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.clientId, clientId));
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project> {
    const [updatedProject] = await db
      .update(projects)
      .set({ ...project, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updatedProject;
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Time Entries
  async getTimeEntry(id: string): Promise<TimeEntry | undefined> {
    const [timeEntry] = await db.select().from(timeEntries).where(eq(timeEntries.id, id));
    return timeEntry || undefined;
  }

  async getTimeEntriesByProject(projectId: string): Promise<TimeEntry[]> {
    return await db.select().from(timeEntries)
      .where(eq(timeEntries.projectId, projectId))
      .orderBy(desc(timeEntries.startTime));
  }

  async getRunningTimeEntry(): Promise<TimeEntry | undefined> {
    const [runningEntry] = await db.select().from(timeEntries)
      .where(eq(timeEntries.isRunning, true));
    return runningEntry || undefined;
  }

  async createTimeEntry(timeEntry: InsertTimeEntry): Promise<TimeEntry> {
    const [newTimeEntry] = await db.insert(timeEntries).values(timeEntry).returning();
    return newTimeEntry;
  }

  async updateTimeEntry(id: string, timeEntry: Partial<InsertTimeEntry>): Promise<TimeEntry> {
    const [updatedTimeEntry] = await db
      .update(timeEntries)
      .set(timeEntry)
      .where(eq(timeEntries.id, id))
      .returning();
    return updatedTimeEntry;
  }

  async deleteTimeEntry(id: string): Promise<void> {
    await db.delete(timeEntries).where(eq(timeEntries.id, id));
  }

  // Invoices
  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice || undefined;
  }

  async getAllInvoices(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
  }

  async getInvoicesByClient(clientId: string): Promise<Invoice[]> {
    return await db.select().from(invoices)
      .where(eq(invoices.clientId, clientId))
      .orderBy(desc(invoices.createdAt));
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [newInvoice] = await db.insert(invoices).values(invoice).returning();
    return newInvoice;
  }

  async updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice> {
    const [updatedInvoice] = await db
      .update(invoices)
      .set({ ...invoice, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return updatedInvoice;
  }

  async deleteInvoice(id: string): Promise<void> {
    await db.delete(invoices).where(eq(invoices.id, id));
  }

  // Privacy Settings
  async getPrivacySettings(): Promise<PrivacySettings | undefined> {
    const [settings] = await db.select().from(privacySettings).limit(1);
    return settings || undefined;
  }

  async updatePrivacySettings(settings: Partial<InsertPrivacySettings>): Promise<PrivacySettings> {
    const existing = await this.getPrivacySettings();
    
    if (existing) {
      const [updated] = await db
        .update(privacySettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(privacySettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(privacySettings).values(settings).returning();
      return created;
    }
  }

  // Analytics
  async getDashboardStats(): Promise<{
    totalRevenue: number;
    hoursLogged: number;
    activeProjects: number;
    pendingInvoices: number;
  }> {
    const [revenueResult] = await db
      .select({ total: sql<number>`COALESCE(SUM(${projects.totalRevenue}), 0)` })
      .from(projects);

    const [hoursResult] = await db
      .select({ total: sql<number>`COALESCE(SUM(${projects.totalHours}), 0)` })
      .from(projects);

    const [activeProjectsResult] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(projects)
      .where(eq(projects.status, 'active'));

    const [pendingInvoicesResult] = await db
      .select({ total: sql<number>`COALESCE(SUM(${invoices.amount}), 0)` })
      .from(invoices)
      .where(and(
        eq(invoices.status, 'sent'),
        gte(invoices.dueDate, new Date())
      ));

    return {
      totalRevenue: Number(revenueResult.total),
      hoursLogged: Number(hoursResult.total),
      activeProjects: Number(activeProjectsResult.count),
      pendingInvoices: Number(pendingInvoicesResult.total),
    };
  }
}

export const storage = new DatabaseStorage();
