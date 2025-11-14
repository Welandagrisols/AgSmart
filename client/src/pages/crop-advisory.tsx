import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Leaf, MapPin, Navigation, CheckCircle } from "lucide-react";
import { KENYAN_COUNTIES, CROPS } from "@shared/constants";

export default function CropAdvisory() {
  const { isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedCounty, setSelectedCounty] = useState('');
  const [selectedWard, setSelectedWard] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [gpsLocation, setGpsLocation] = useState<{lat: number; lng: number} | null>(null);
  const [advisory, setAdvisory] = useState<string | null>(null);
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

  const captureGPS = () => {
    if ('geolocation' in navigator) {
      setGpsCapturing(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
          setGpsCapturing(false);
          toast({ title: "GPS Captured", description: `Location: ${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}` });
        },
        (error) => {
          setGpsCapturing(false);
          toast({ title: "GPS Error", description: "Unable to get GPS location.", variant: "destructive" });
        }
      );
    } else {
      toast({ title: "GPS Error", description: "GPS not supported on this device", variant: "destructive" });
    }
  };

  const generateAdvisory = () => {
    if (!selectedCrop || !selectedCounty || !selectedWard) {
      toast({ title: "Missing Information", description: "Please select crop, county, and ward", variant: "destructive" });
      return;
    }

    const advisoryText = `Recommendations for growing ${selectedCrop} in ${selectedWard}, ${selectedCounty}:\n\n` +
      `🌱 Planting: Best during the long rains (March-May) and short rains (October-December)\n` +
      `💧 Watering: Requires 500-800mm rainfall during growing season. Supplement with irrigation during dry spells\n` +
      `🌾 Fertilizer: Apply DAP at planting (50kg/acre) and top-dress with CAN at 3 weeks (50kg/acre)\n` +
      `🐛 Pest Control: Watch for fall armyworm and aphids. Use recommended pesticides or integrated pest management\n` +
      `📅 Harvest: Ready for harvest 3-4 months after planting when grains are hard and dry\n\n` +
      `Contact your local agricultural extension officer for more specific advice for ${selectedWard}.`;

    setAdvisory(advisoryText);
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
      <div>
        <h1 className="text-3xl font-bold mb-2">Crop Advisory</h1>
        <p className="text-muted-foreground">Get personalized recommendations for your location</p>
      </div>

      {/* Location Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Select Your Location
          </CardTitle>
          <CardDescription>Choose your county and ward for location-specific advice</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">County</label>
              <Select value={selectedCounty} onValueChange={(value) => { setSelectedCounty(value); setSelectedWard(''); }}>
                <SelectTrigger data-testid="select-advisory-county">
                  <SelectValue placeholder="Select county" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(KENYAN_COUNTIES).map((county) => (
                    <SelectItem key={county} value={county}>
                      {county}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Ward</label>
              <Select value={selectedWard} onValueChange={setSelectedWard} disabled={!selectedCounty}>
                <SelectTrigger data-testid="select-advisory-ward">
                  <SelectValue placeholder="Select ward" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCounty && KENYAN_COUNTIES[selectedCounty as keyof typeof KENYAN_COUNTIES]?.map((ward) => (
                    <SelectItem key={ward} value={ward}>
                      {ward}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <Button
              variant="outline"
              onClick={captureGPS}
              disabled={gpsCapturing}
              data-testid="button-advisory-gps"
            >
              <Navigation className="w-4 h-4 mr-2" />
              {gpsCapturing ? 'Capturing...' : 'Capture GPS Location'}
            </Button>
            {gpsLocation && (
              <Badge variant="secondary">
                {gpsLocation.lat.toFixed(6)}, {gpsLocation.lng.toFixed(6)}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Crop Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="w-5 h-5" />
            Select Crop
          </CardTitle>
          <CardDescription>Choose the crop you want to grow</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {CROPS.map((crop) => (
              <Card
                key={crop.name}
                className={`cursor-pointer hover-elevate active-elevate-2 ${selectedCrop === crop.name ? 'border-primary bg-primary/5' : ''}`}
                onClick={() => setSelectedCrop(crop.name)}
                data-testid={`crop-card-${crop.name.toLowerCase()}`}
              >
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-2">{crop.icon}</div>
                  <p className="font-semibold">{crop.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{crop.season}</p>
                  {selectedCrop === crop.name && (
                    <CheckCircle className="w-5 h-5 text-primary mx-auto mt-2" />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Generate Advisory Button */}
      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={generateAdvisory}
          disabled={!selectedCrop || !selectedCounty || !selectedWard}
          data-testid="button-generate-advisory"
        >
          <Leaf className="w-4 h-4 mr-2" />
          Get Recommendations
        </Button>
      </div>

      {/* Advisory Results */}
      {advisory && (
        <Alert className="border-primary">
          <Leaf className="h-4 w-4" />
          <AlertTitle>Advisory for {selectedCrop} in {selectedWard}, {selectedCounty}</AlertTitle>
          <AlertDescription className="mt-4 whitespace-pre-line">
            {advisory}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
