import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, Droplets, Sun, Wind, CloudRain, CloudSnow } from "lucide-react";

export default function Weather() {
  const { isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [weather, setWeather] = useState({
    current: {
      temp: 24,
      condition: 'Partly Cloudy',
      humidity: 65,
      wind: 12,
      location: 'Nairobi',
    },
    forecast: [
      { day: 'Monday', high: 26, low: 18, condition: 'Sunny', rainfall: 0 },
      { day: 'Tuesday', high: 25, low: 17, condition: 'Partly Cloudy', rainfall: 0 },
      { day: 'Wednesday', high: 23, low: 16, condition: 'Rainy', rainfall: 80 },
      { day: 'Thursday', high: 24, low: 17, condition: 'Cloudy', rainfall: 20 },
      { day: 'Friday', high: 26, low: 18, condition: 'Sunny', rainfall: 0 },
    ],
  });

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

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'sunny':
        return <Sun className="w-12 h-12 text-yellow-500" />;
      case 'rainy':
        return <CloudRain className="w-12 h-12 text-blue-500" />;
      case 'cloudy':
      case 'partly cloudy':
        return <Cloud className="w-12 h-12 text-gray-500" />;
      default:
        return <Cloud className="w-12 h-12 text-gray-500" />;
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Weather Forecast</h1>
        <p className="text-muted-foreground">Location-specific weather updates for farm planning</p>
      </div>

      {/* Current Weather */}
      <Card>
        <CardHeader>
          <CardTitle>Current Conditions</CardTitle>
          <CardDescription>{weather.current.location}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-8">
            <div className="flex-shrink-0">
              {getWeatherIcon(weather.current.condition)}
            </div>
            <div>
              <div className="text-5xl font-bold">{weather.current.temp}°C</div>
              <p className="text-lg text-muted-foreground">{weather.current.condition}</p>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4 ml-8">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Humidity</p>
                  <p className="font-semibold">{weather.current.humidity}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Wind</p>
                  <p className="font-semibold">{weather.current.wind} km/h</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Forecast */}
      <Card>
        <CardHeader>
          <CardTitle>5-Day Forecast</CardTitle>
          <CardDescription>Plan your farming activities ahead</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-4">
            {weather.forecast.map((day) => (
              <Card key={day.day} className="hover-elevate">
                <CardContent className="p-4 text-center">
                  <p className="font-semibold mb-3">{day.day}</p>
                  <div className="flex justify-center mb-3">
                    {getWeatherIcon(day.condition)}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{day.condition}</p>
                  <div className="flex justify-between text-sm">
                    <span>H: {day.high}°</span>
                    <span>L: {day.low}°</span>
                  </div>
                  {day.rainfall > 0 && (
                    <div className="flex items-center justify-center gap-1 mt-2 text-blue-500">
                      <Droplets className="w-3 h-3" />
                      <span className="text-xs">{day.rainfall}%</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Weather Alerts */}
      <Card className="border-primary/50">
        <CardHeader className="bg-primary/5">
          <CardTitle className="text-primary">Weather Alert</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-sm">Rainfall expected on Wednesday. Good time for planting if soil conditions are ready. Avoid spraying pesticides on rainy days.</p>
        </CardContent>
      </Card>
    </div>
  );
}
