import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Navigation, TrendingUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFarmRecordSchema, type FarmRecord, type InsertFarmRecord } from "@shared/schema";
import { KENYAN_COUNTIES, CROPS, FARM_RECORD_STATUSES, calculatePerformanceRating } from "@shared/constants";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function FarmRecords() {
  const { isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FarmRecord | null>(null);
  const [gpsCapturing, setGpsCapturing] = useState(false);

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

  const form = useForm<InsertFarmRecord>({
    resolver: zodResolver(insertFarmRecordSchema),
    defaultValues: {
      crop: '',
      county: '',
      ward: '',
      plantingDate: new Date().toISOString().split('T')[0],
      area: 0,
      areaUnit: 'm²',
      status: 'planted',
      gpsLat: null,
      gpsLng: null,
    },
  });

  const selectedCounty = form.watch('county');

  const createMutation = useMutation({
    mutationFn: async (data: InsertFarmRecord) => {
      return await apiRequest('POST', '/api/farm-records', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/farm-records'] });
      toast({ title: "Success", description: "Farm record created successfully" });
      setDialogOpen(false);
      form.reset();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/farm-records/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/farm-records'] });
      toast({ title: "Success", description: "Farm record deleted successfully" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const captureGPS = () => {
    if ('geolocation' in navigator) {
      setGpsCapturing(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          form.setValue('gpsLat', position.coords.latitude);
          form.setValue('gpsLng', position.coords.longitude);
          setGpsCapturing(false);
          toast({ title: "GPS Captured", description: `Location: ${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}` });
        },
        (error) => {
          setGpsCapturing(false);
          toast({ title: "GPS Error", description: "Unable to get GPS location. Please enter manually.", variant: "destructive" });
        }
      );
    } else {
      toast({ title: "GPS Error", description: "GPS not supported on this device", variant: "destructive" });
    }
  };

  const onSubmit = (data: InsertFarmRecord) => {
    createMutation.mutate(data);
  };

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

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Farm Records</h1>
          <p className="text-muted-foreground">Track your farming activities and productivity</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-record">
              <Plus className="w-4 h-4 mr-2" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Farm Record</DialogTitle>
              <DialogDescription>Record your farming activities for tracking and analysis</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="crop"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Crop</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-crop">
                            <SelectValue placeholder="Select crop" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CROPS.map((crop) => (
                            <SelectItem key={crop.name} value={crop.name}>
                              {crop.icon} {crop.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="county"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>County</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-county">
                              <SelectValue placeholder="Select county" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.keys(KENYAN_COUNTIES).map((county) => (
                              <SelectItem key={county} value={county}>
                                {county}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="ward"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ward</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={!selectedCounty}>
                          <FormControl>
                            <SelectTrigger data-testid="select-ward">
                              <SelectValue placeholder="Select ward" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {selectedCounty && KENYAN_COUNTIES[selectedCounty as keyof typeof KENYAN_COUNTIES]?.map((ward) => (
                              <SelectItem key={ward} value={ward}>
                                {ward}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <FormLabel>GPS Location (Optional)</FormLabel>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={captureGPS}
                      disabled={gpsCapturing}
                      data-testid="button-capture-gps"
                    >
                      <Navigation className="w-4 h-4 mr-2" />
                      {gpsCapturing ? 'Capturing...' : 'Capture GPS'}
                    </Button>
                    {form.watch('gpsLat') && form.watch('gpsLng') && (
                      <Badge variant="secondary">
                        {Number(form.watch('gpsLat')).toFixed(6)}, {Number(form.watch('gpsLng')).toFixed(6)}
                      </Badge>
                    )}
                  </div>
                </div>
                <FormField
                  control={form.control}
                  name="plantingDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Planting Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} value={field.value as string} data-testid="input-planting-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Area</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-area"
                          />
                        </FormControl>
                        <FormDescription>Farm area size</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="areaUnit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-area-unit">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="m²">m² (square meters)</SelectItem>
                            <SelectItem value="ha">ha (hectares)</SelectItem>
                            <SelectItem value="acres">acres</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-status">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {FARM_RECORD_STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-record">
                    {createMutation.isPending ? 'Creating...' : 'Create Record'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {farmRecords.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <TrendingUp className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No farm records yet</h3>
              <p className="text-muted-foreground mb-4">Start tracking your farming activities</p>
              <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-record">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Record
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {farmRecords.map((record) => (
            <Card key={record.id} className="hover-elevate" data-testid={`record-card-${record.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-3xl">
                      {record.crop === 'Maize' ? '🌽' : record.crop === 'Beans' ? '🫘' : record.crop === 'Coffee' ? '☕' : record.crop === 'Tomatoes' ? '🍅' : record.crop === 'Kales' ? '🥬' : record.crop === 'Potatoes' ? '🥔' : '🥗'}
                    </div>
                    <div>
                      <CardTitle>{record.crop}</CardTitle>
                      <CardDescription>{record.county}, {record.ward}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={
                      record.status === 'harvested' ? 'default' :
                      record.status === 'failed' ? 'destructive' :
                      'secondary'
                    }>
                      {record.status}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(record.id)}
                      data-testid={`button-delete-${record.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Planting Date</p>
                    <p className="font-medium">{new Date(record.plantingDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Area</p>
                    <p className="font-medium">{record.area} {record.areaUnit}</p>
                  </div>
                  {record.harvestDate && (
                    <div>
                      <p className="text-muted-foreground">Harvest Date</p>
                      <p className="font-medium">{new Date(record.harvestDate).toLocaleDateString()}</p>
                    </div>
                  )}
                  {record.harvestAmount && (
                    <div>
                      <p className="text-muted-foreground">Harvest</p>
                      <p className="font-medium">{record.harvestAmount} {record.harvestUnit}</p>
                    </div>
                  )}
                  {record.productivityPerSqM && (
                    <div>
                      <p className="text-muted-foreground">Productivity</p>
                      <p className="font-medium text-primary">{Number(record.productivityPerSqM).toFixed(3)} kg/m²</p>
                    </div>
                  )}
                  {record.performanceRating && (
                    <div>
                      <p className="text-muted-foreground">Rating</p>
                      <Badge variant={
                        record.performanceRating === 'Excellent' ? 'default' :
                        record.performanceRating === 'Good' ? 'secondary' :
                        'outline'
                      }>
                        {record.performanceRating}
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
