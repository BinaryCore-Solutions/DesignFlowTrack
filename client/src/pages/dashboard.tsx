import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DollarSign, 
  Clock, 
  FolderOpen, 
  FileText, 
  Plus,
  Eye,
  Download,
  Send,
  AlertTriangle
} from "lucide-react";
import TimerWidget from "@/components/timer-widget";
import CreateProjectModal from "@/components/modals/create-project-modal";
import { useState } from "react";
import type { Project, Invoice } from "@shared/schema";

export default function Dashboard() {
  const [showCreateProject, setShowCreateProject] = useState(false);

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalRevenue: number;
    hoursLogged: number;
    activeProjects: number;
    pendingInvoices: number;
  }>({
    queryKey: ["/api/dashboard/stats"],
  });

  // Fetch recent projects
  const { data: projects, isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Fetch recent invoices
  const { data: invoices, isLoading: invoicesLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const recentProjects = projects?.slice(0, 3) || [];
  const recentInvoices = invoices?.slice(0, 5) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
      case "sent":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100";
      case "overdue":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100";
    }
  };

  const getProjectIcon = (type: string) => {
    switch (type) {
      case "design":
        return "🎨";
      case "development":
        return "💻";
      case "consulting":
        return "💼";
      default:
        return "📁";
    }
  };

  return (
    <>
      <header className="bg-card border-b border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
            <p className="text-muted-foreground">Welcome back! Here's your project overview.</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => setShowCreateProject(true)}
              data-testid="create-project-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold" data-testid="total-revenue">
                    {statsLoading ? "..." : `$${Number(stats?.totalRevenue || 0).toLocaleString()}`}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600 dark:text-green-400">↗ 12%</span>
                <span className="text-muted-foreground ml-2">vs last month</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Hours Logged</p>
                  <p className="text-2xl font-bold" data-testid="hours-logged">
                    {statsLoading ? "..." : `${Number(stats?.hoursLogged || 0).toFixed(1)}h`}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600 dark:text-green-400">↗ 8%</span>
                <span className="text-muted-foreground ml-2">vs last month</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Projects</p>
                  <p className="text-2xl font-bold" data-testid="active-projects">
                    {statsLoading ? "..." : stats?.activeProjects || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <FolderOpen className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600 dark:text-green-400">↗ 2</span>
                <span className="text-muted-foreground ml-2">new this month</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Invoices</p>
                  <p className="text-2xl font-bold" data-testid="pending-invoices">
                    {statsLoading ? "..." : `$${Number(stats?.pendingInvoices || 0).toLocaleString()}`}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-orange-600 dark:text-orange-400">3 invoices</span>
                <span className="text-muted-foreground ml-2">awaiting payment</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Projects */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Recent Projects</CardTitle>
                  <Button variant="ghost" data-testid="view-all-projects">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {projectsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 animate-pulse">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-muted rounded-lg"></div>
                          <div>
                            <div className="h-4 bg-muted rounded w-32 mb-2"></div>
                            <div className="h-3 bg-muted rounded w-24"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentProjects.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No projects yet. Create your first project to get started!</p>
                    <Button 
                      className="mt-4" 
                      onClick={() => setShowCreateProject(true)}
                      data-testid="create-first-project"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Project
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentProjects.map((project) => (
                      <div 
                        key={project.id} 
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        data-testid={`project-card-${project.id}`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-lg">
                            {getProjectIcon(project.projectType)}
                          </div>
                          <div>
                            <h4 className="font-medium">{project.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {project.status === "active" ? "Active" : "Completed"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{Number(project.totalHours || 0).toFixed(1)}h</p>
                          <p className="text-sm text-muted-foreground">${project.hourlyRate}/hr</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Timer Widget */}
          <div>
            <TimerWidget 
              projectName={recentProjects[0]?.name}
              onSwitchProject={() => {}}
              onAddManualTime={() => {}}
            />
          </div>
        </div>

        {/* Recent Invoices */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Invoices</CardTitle>
              <Button data-testid="create-invoice-button">
                <Plus className="w-4 h-4 mr-2" />
                Create Invoice
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted/50 rounded animate-pulse"></div>
                ))}
              </div>
            ) : recentInvoices.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No invoices yet. Create your first invoice!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium">Invoice #</th>
                      <th className="text-left p-4 font-medium">Amount</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Due Date</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentInvoices.map((invoice) => (
                      <tr 
                        key={invoice.id} 
                        className="border-b border-border hover:bg-muted/25 transition-colors"
                        data-testid={`invoice-row-${invoice.id}`}
                      >
                        <td className="p-4 font-mono text-sm">{invoice.invoiceNumber}</td>
                        <td className="p-4 font-medium">${Number(invoice.amount).toLocaleString()}</td>
                        <td className="p-4">
                          <Badge className={getStatusColor(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {new Date(invoice.dueDate).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              data-testid={`view-invoice-${invoice.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              data-testid={`download-invoice-${invoice.id}`}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                            {invoice.status === "sent" && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                data-testid={`send-reminder-${invoice.id}`}
                              >
                                <Send className="w-4 h-4" />
                              </Button>
                            )}
                            {invoice.status === "overdue" && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-red-500"
                                data-testid={`overdue-warning-${invoice.id}`}
                              >
                                <AlertTriangle className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showCreateProject && (
        <CreateProjectModal 
          isOpen={showCreateProject}
          onClose={() => setShowCreateProject(false)}
        />
      )}
    </>
  );
}
