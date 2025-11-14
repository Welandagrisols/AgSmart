import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, CheckCircle, AlertCircle, FileText } from "lucide-react";
import type { SoilAnalysis } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function SoilAnalysisPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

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

  const { data: soilAnalyses = [] } = useQuery<SoilAnalysis[]>({
    queryKey: ["/api/soil-analyses"],
    enabled: isAuthenticated,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      return await apiRequest('POST', '/api/soil-analyses/upload', { fileName: file.name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/soil-analyses'] });
      toast({ title: "Success", description: "Soil analysis uploaded and parsed successfully!" });
      setUploadedFile(null);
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

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    uploadMutation.mutate(file);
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

  const latestAnalysis = soilAnalyses[0];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Soil Analysis</h1>
        <p className="text-muted-foreground">Upload lab reports and get detailed fertilizer recommendations</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload Soil Analysis Report
          </CardTitle>
          <CardDescription>Upload your soil test results (PDF or Image)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover-elevate">
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
              className="hidden"
              id="soil-upload"
              data-testid="input-soil-upload"
            />
            <label htmlFor="soil-upload" className="cursor-pointer">
              <Upload className="mx-auto text-muted-foreground mb-4" size={48} />
              <p className="text-foreground font-semibold">Click to upload soil analysis</p>
              <p className="text-sm text-muted-foreground mt-2">PDF or Image (JPG, PNG)</p>
            </label>
          </div>
          {uploadedFile && (
            <div className="mt-4 bg-primary/10 border border-primary/20 p-4 rounded-lg">
              <p className="text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-primary" />
                File: {uploadedFile.name}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {latestAnalysis && latestAnalysis.recommendations && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
              <CardDescription>
                Test Date: {latestAnalysis.testDate ? new Date(latestAnalysis.testDate).toLocaleDateString() : 'N/A'} | 
                Laboratory: {latestAnalysis.laboratory || 'N/A'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-card border border-card-border">
                  <p className="text-sm text-muted-foreground">pH Level</p>
                  <p className="text-2xl font-bold">{latestAnalysis.pH || 'N/A'}</p>
                </div>
                <div className="p-4 rounded-lg bg-card border border-card-border">
                  <p className="text-sm text-muted-foreground">Nitrogen</p>
                  <p className="text-lg font-semibold">{latestAnalysis.nitrogen}</p>
                  <p className="text-xs text-muted-foreground">{latestAnalysis.nitrogenPPM} ppm</p>
                </div>
                <div className="p-4 rounded-lg bg-card border border-card-border">
                  <p className="text-sm text-muted-foreground">Phosphorus</p>
                  <p className="text-lg font-semibold">{latestAnalysis.phosphorus}</p>
                  <p className="text-xs text-muted-foreground">{latestAnalysis.phosphorusPPM} ppm</p>
                </div>
                <div className="p-4 rounded-lg bg-card border border-card-border">
                  <p className="text-sm text-muted-foreground">Potassium</p>
                  <p className="text-lg font-semibold">{latestAnalysis.potassium}</p>
                  <p className="text-xs text-muted-foreground">{latestAnalysis.potassiumPPM} ppm</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Critical Issues */}
          {(latestAnalysis.recommendations as any)?.criticalIssues?.length > 0 && (
            <Card className="border-destructive/50">
              <CardHeader className="bg-destructive/5">
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="w-5 h-5" />
                  Critical Issues Requiring Immediate Attention
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {(latestAnalysis.recommendations as any).criticalIssues.map((issue: any, idx: number) => (
                    <Card key={idx}>
                      <CardHeader>
                        <CardTitle className="text-lg">{issue.issue}</CardTitle>
                        <Badge variant="destructive">{issue.severity}</Badge>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className="text-sm"><strong>Impact:</strong> {issue.impact}</p>
                        <p className="text-sm text-primary"><strong>Solution:</strong> {issue.solution}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Detailed Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="fertilizer" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="fertilizer">Fertilizer Plan</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                  <TabsTrigger value="cost">Cost Summary</TabsTrigger>
                  <TabsTrigger value="micronutrients">Micronutrients</TabsTrigger>
                </TabsList>
                <TabsContent value="fertilizer" className="space-y-4 pt-4">
                  {(latestAnalysis.recommendations as any)?.fertilizerPlan?.map((fert: any, idx: number) => (
                    <Card key={idx}>
                      <CardHeader>
                        <CardTitle className="text-lg">{fert.nutrient} - {fert.product}</CardTitle>
                        {fert.whyNeeded && <p className="text-sm text-muted-foreground">{fert.whyNeeded}</p>}
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {fert.basalDressing && <p className="text-sm"><strong>At Planting:</strong> {fert.basalDressing}</p>}
                        {fert.topDressing1 && <p className="text-sm"><strong>First Top Dressing:</strong> {fert.topDressing1}</p>}
                        {fert.topDressing2 && <p className="text-sm"><strong>Second Top Dressing:</strong> {fert.topDressing2}</p>}
                        {fert.split1 && <p className="text-sm"><strong>First Split:</strong> {fert.split1}</p>}
                        {fert.split2 && <p className="text-sm"><strong>Second Split:</strong> {fert.split2}</p>}
                        <div className="flex justify-between items-center pt-2 border-t border-border">
                          <span className="font-bold">{fert.total}</span>
                          <Badge variant="default">{fert.cost}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
                <TabsContent value="timeline" className="space-y-3 pt-4">
                  {(latestAnalysis.recommendations as any)?.timeline?.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg border ${item.critical ? 'border-primary bg-primary/5' : 'border-border'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{item.week}</p>
                          <p className="text-sm text-muted-foreground">{item.activity}</p>
                        </div>
                        {item.critical && <Badge variant="default">Critical</Badge>}
                      </div>
                    </div>
                  ))}
                </TabsContent>
                <TabsContent value="cost" className="pt-4">
                  {(latestAnalysis.recommendations as any)?.costSummary && (
                    <Card>
                      <CardContent className="pt-6 space-y-3">
                        <div className="flex justify-between">
                          <span>Lime</span>
                          <span className="font-semibold">{(latestAnalysis.recommendations as any).costSummary.lime}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Fertilizers</span>
                          <span className="font-semibold">{(latestAnalysis.recommendations as any).costSummary.fertilizers}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Manure</span>
                          <span className="font-semibold">{(latestAnalysis.recommendations as any).costSummary.manure}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Micronutrients</span>
                          <span className="font-semibold">{(latestAnalysis.recommendations as any).costSummary.micronutrients}</span>
                        </div>
                        <div className="flex justify-between pt-3 border-t border-border text-lg">
                          <span className="font-bold">Total</span>
                          <span className="font-bold text-primary">{(latestAnalysis.recommendations as any).costSummary.total}</span>
                        </div>
                        <p className="text-sm text-muted-foreground pt-2">{(latestAnalysis.recommendations as any).costSummary.note}</p>
                        <p className="text-sm text-muted-foreground">{(latestAnalysis.recommendations as any).costSummary.comparison}</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
                <TabsContent value="micronutrients" className="space-y-4 pt-4">
                  {(latestAnalysis.recommendations as any)?.micronutrients?.map((micro: any, idx: number) => (
                    <Card key={idx}>
                      <CardHeader>
                        <CardTitle className="text-lg">{micro.nutrient}</CardTitle>
                        <Badge variant="outline">{micro.level}</Badge>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {micro.symptoms && <p className="text-sm text-muted-foreground"><strong>Symptoms:</strong> {micro.symptoms}</p>}
                        {micro.solution && (
                          <div className="space-y-1">
                            <p className="text-sm"><strong>Product:</strong> {micro.solution.product}</p>
                            {micro.solution.howToMix && <p className="text-sm">{micro.solution.howToMix}</p>}
                            {micro.solution.whenToSpray && <p className="text-sm"><strong>When:</strong> {micro.solution.whenToSpray}</p>}
                            {micro.solution.cost && <Badge variant="default">{micro.solution.cost}</Badge>}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}

      {soilAnalyses.length === 0 && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FileText className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No soil analysis yet</h3>
              <p className="text-muted-foreground">Upload your first soil test report to get started</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
