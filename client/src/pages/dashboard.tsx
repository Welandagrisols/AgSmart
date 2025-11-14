import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Leaf, TrendingUp, FileText, Bell, AlertCircle, Plus } from "lucide-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import type { FarmRecord, Notification } from "@shared/schema";

export default function Dashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: farmRecords = [] } = useQuery<FarmRecord[]>({
    queryKey: ["/api/farm-records"],
    enabled: isAuthenticated,
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const totalFarms = farmRecords.length;
  const activeFarms = farmRecords.filter(r => r.status !== 'harvested' && r.status !== 'failed').length;
  const harvestedFarms = farmRecords.filter(r => r.status === 'harvested').length;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Welcome back, {user?.firstName || 'Farmer'}!
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of your farming activities
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="card-stat-total">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Farms</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-farms">{totalFarms}</div>
            <p className="text-xs text-muted-foreground">
              Across all locations
            </p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-active">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Farms</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="text-active-farms">{activeFarms}</div>
            <p className="text-xs text-muted-foreground">
              Currently growing
            </p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-harvested">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Harvested</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-harvested-farms">{harvestedFarms}</div>
            <p className="text-xs text-muted-foreground">
              Completed this season
            </p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-notifications">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-unread-notifications">{unreadNotifications}</div>
            <p className="text-xs text-muted-foreground">
              Unread alerts
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Notifications */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Recent Notifications
            </CardTitle>
            <CardDescription>Important updates and alerts</CardDescription>
          </CardHeader>
          <CardContent>
            {notifications.length === 0 ? (
              <div className="text-center py-8">
                <Bell className="w-12 h-12 mx-auto text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 5).map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-start gap-3 p-3 rounded-lg hover-elevate border border-border"
                    data-testid={`notification-${notification.id}`}
                  >
                    <div className="mt-0.5">
                      <AlertCircle className={`w-4 h-4 ${notification.type === 'weather' ? 'text-blue-500' : notification.type === 'productivity' ? 'text-green-500' : 'text-orange-500'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(notification.createdAt!).toLocaleDateString()}
                      </p>
                    </div>
                    {!notification.read && (
                      <Badge variant="default" className="text-xs">New</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Get started with common tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-start" data-testid="button-add-farm-record">
              <Link href="/records">
                <Plus className="w-4 h-4 mr-2" />
                Add Farm Record
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start" data-testid="button-upload-soil-analysis">
              <Link href="/soil-analysis">
                <FileText className="w-4 h-4 mr-2" />
                Upload Soil Analysis
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start" data-testid="button-get-advisory">
              <Link href="/advisory">
                <Leaf className="w-4 h-4 mr-2" />
                Get Crop Advisory
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Farm Records */}
      {farmRecords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Farm Records</CardTitle>
            <CardDescription>Your latest farming activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {farmRecords.slice(0, 5).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover-elevate"
                  data-testid={`farm-record-${record.id}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-2xl">
                      {record.crop === 'Maize' ? '🌽' : record.crop === 'Beans' ? '🫘' : record.crop === 'Coffee' ? '☕' : record.crop === 'Tomatoes' ? '🍅' : record.crop === 'Kales' ? '🥬' : record.crop === 'Potatoes' ? '🥔' : '🥗'}
                    </div>
                    <div>
                      <p className="font-medium">{record.crop}</p>
                      <p className="text-sm text-muted-foreground">
                        {record.county}, {record.ward}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={
                      record.status === 'harvested' ? 'default' :
                      record.status === 'failed' ? 'destructive' :
                      'secondary'
                    }>
                      {record.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(record.plantingDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
