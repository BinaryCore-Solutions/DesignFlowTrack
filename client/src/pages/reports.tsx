import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Calendar,
  Download,
  DollarSign,
  Clock,
  FileText,
  Users
} from "lucide-react";
import type { Project, Invoice, Client, TimeEntry } from "@shared/schema";

type ReportPeriod = "7d" | "30d" | "90d" | "1y" | "all";

export default function Reports() {
  const [period, setPeriod] = useState<ReportPeriod>("30d");

  // Fetch all data for reports
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: invoices = [] } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  // Filter data by period
  const getFilteredData = (data: any[], dateField: string) => {
    if (period === "all") return data;
    
    const now = new Date();
    const periodDays = {
      "7d": 7,
      "30d": 30,
      "90d": 90,
      "1y": 365,
    }[period];
    
    const cutoffDate = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);
    
    return data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return itemDate >= cutoffDate;
    });
  };

  const filteredProjects = getFilteredData(projects, "createdAt");
  const filteredInvoices = getFilteredData(invoices, "createdAt");

  // Calculate metrics
  const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + Number(inv.amount), 0);
  const paidRevenue = filteredInvoices
    .filter(inv => inv.status === "paid")
    .reduce((sum, inv) => sum + Number(inv.amount), 0);
  const pendingRevenue = filteredInvoices
    .filter(inv => inv.status === "sent")
    .reduce((sum, inv) => sum + Number(inv.amount), 0);
  
  const totalHours = filteredProjects.reduce((sum, proj) => sum + Number(proj.totalHours || 0), 0);
  
  const averageHourlyRate = totalHours > 0 ? totalRevenue / totalHours : 0;

  // Project type distribution
  const projectTypeData = filteredProjects.reduce((acc, project) => {
    acc[project.projectType] = (acc[project.projectType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Client revenue ranking
  const clientRevenueMap = filteredInvoices.reduce((acc, invoice) => {
    acc[invoice.clientId] = (acc[invoice.clientId] || 0) + Number(invoice.amount);
    return acc;
  }, {} as Record<string, number>);

  const topClients = Object.entries(clientRevenueMap)
    .map(([clientId, revenue]) => {
      const client = clients.find(c => c.id === clientId);
      return { client, revenue: revenue as number };
    })
    .filter(item => item.client)
    .sort((a, b) => (b.revenue as number) - (a.revenue as number))
    .slice(0, 5) as Array<{ client: Client; revenue: number }>;

  // Monthly revenue trend (simplified)
  const monthlyRevenue = filteredInvoices.reduce((acc, invoice) => {
    const month = new Date(invoice.createdAt!).toLocaleString('default', { month: 'short', year: 'numeric' });
    acc[month] = (acc[month] || 0) + Number(invoice.amount);
    return acc;
  }, {} as Record<string, number>);

  const monthlyValues = Object.values(monthlyRevenue) as number[];
  const revenueGrowth = monthlyValues.length >= 2
    ? ((monthlyValues.slice(-1)[0] - monthlyValues.slice(-2, -1)[0]) / monthlyValues.slice(-2, -1)[0]) * 100
    : 0;

  const handleExportReport = () => {
    const reportData = {
      period,
      generatedAt: new Date().toISOString(),
      summary: {
        totalRevenue,
        paidRevenue,
        pendingRevenue,
        totalHours,
        averageHourlyRate,
        activeProjects: filteredProjects.filter(p => p.status === 'active').length,
        totalClients: clients.length,
      },
      projectTypes: projectTypeData,
      topClients: topClients.map(({ client, revenue }) => ({
        name: client!.name,
        company: client!.company,
        revenue,
      })),
      monthlyRevenue,
      revenueGrowth,
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `designflow-report-${period}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <>
      <header className="bg-card border-b border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Reports & Analytics</h2>
            <p className="text-muted-foreground">Track your business performance and insights</p>
          </div>
          <div className="flex items-center space-x-4">
            <Select value={period} onValueChange={(value: ReportPeriod) => setPeriod(value)}>
              <SelectTrigger className="w-40" data-testid="period-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
                <SelectItem value="all">All time</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              variant="outline"
              onClick={handleExportReport}
              data-testid="export-report-button"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold" data-testid="report-total-revenue">
                    ${totalRevenue.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
              {revenueGrowth !== 0 && (
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  <span className={revenueGrowth > 0 ? "text-green-600" : "text-red-600"}>
                    {revenueGrowth > 0 ? "+" : ""}{revenueGrowth.toFixed(1)}%
                  </span>
                  <span className="text-muted-foreground ml-2">from last period</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Hours Worked</p>
                  <p className="text-2xl font-bold" data-testid="report-total-hours">
                    {totalHours.toFixed(1)}h
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-muted-foreground">Avg rate: ${averageHourlyRate.toFixed(0)}/hr</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Projects</p>
                  <p className="text-2xl font-bold" data-testid="report-active-projects">
                    {filteredProjects.filter(p => p.status === 'active').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Invoices Sent</p>
                  <p className="text-2xl font-bold" data-testid="report-invoices-sent">
                    {filteredInvoices.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600">
                  ${paidRevenue.toLocaleString()} paid
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="w-5 h-5 mr-2" />
                Revenue Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-medium">Paid</span>
                  </div>
                  <span className="font-bold text-green-600">
                    ${paidRevenue.toLocaleString()} ({totalRevenue > 0 ? ((paidRevenue / totalRevenue) * 100).toFixed(0) : 0}%)
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="font-medium">Pending</span>
                  </div>
                  <span className="font-bold text-yellow-600">
                    ${pendingRevenue.toLocaleString()} ({totalRevenue > 0 ? ((pendingRevenue / totalRevenue) * 100).toFixed(0) : 0}%)
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="font-medium">Overdue</span>
                  </div>
                  <span className="font-bold text-red-600">
                    ${filteredInvoices
                      .filter(inv => inv.status === "overdue")
                      .reduce((sum, inv) => sum + Number(inv.amount), 0)
                      .toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project Types */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Project Types
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(projectTypeData).length === 0 ? (
                  <p className="text-muted-foreground">No projects in this period</p>
                ) : (
                  Object.entries(projectTypeData).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">
                          {type === "design" ? "🎨" : 
                           type === "development" ? "💻" : 
                           type === "consulting" ? "💼" : "📁"}
                        </span>
                        <span className="capitalize font-medium">{String(type)}</span>
                      </div>
                      <Badge variant="secondary">{count as number} projects</Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Clients */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Top Clients by Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topClients.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No client revenue data available for this period
              </p>
            ) : (
              <div className="space-y-4">
                {topClients.map(({ client, revenue }, index) => (
                  <div 
                    key={client!.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    data-testid={`top-client-${index}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium">{client!.name}</h4>
                        {client!.company && (
                          <p className="text-sm text-muted-foreground">{client!.company}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">${(revenue as number).toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {totalRevenue > 0 ? (((revenue as number) / totalRevenue) * 100).toFixed(1) : 0}% of total
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Revenue Trend */}
        {Object.keys(monthlyRevenue).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Monthly Revenue Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(monthlyRevenue).map(([month, revenue]) => (
                  <div 
                    key={month}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <span className="font-medium">{month}</span>
                    <span className="font-bold">${(revenue as number).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
