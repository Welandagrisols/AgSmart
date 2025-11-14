import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Plus, Phone } from "lucide-react";
import type { MarketListing } from "@shared/schema";

export default function Market() {
  const { isLoading, isAuthenticated } = useAuth();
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

  const { data: listings = [] } = useQuery<MarketListing[]>({
    queryKey: ["/api/market-listings"],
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

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Market</h1>
          <p className="text-muted-foreground">Buy and sell agricultural products</p>
        </div>
        <Button data-testid="button-add-listing">
          <Plus className="w-4 h-4 mr-2" />
          Add Listing
        </Button>
      </div>

      {listings.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No market listings yet</h3>
              <p className="text-muted-foreground mb-4">Start buying or selling agricultural products</p>
              <Button data-testid="button-add-first-listing">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Listing
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <Card key={listing.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{listing.product}</CardTitle>
                    <CardDescription>{listing.category}</CardDescription>
                  </div>
                  <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                    {listing.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-2xl font-bold text-primary">
                    KSh {Number(listing.price).toLocaleString()}
                  </div>
                  <p className="text-sm text-muted-foreground">per {listing.unit}</p>
                </div>
                <div className="text-sm space-y-1">
                  <p><span className="text-muted-foreground">Quantity:</span> {listing.quantity} {listing.unit}</p>
                  <p><span className="text-muted-foreground">Location:</span> {listing.county}{listing.ward ? `, ${listing.ward}` : ''}</p>
                  {listing.description && (
                    <p className="text-muted-foreground">{listing.description}</p>
                  )}
                </div>
                {listing.contactPhone && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={`tel:${listing.contactPhone}`}>
                      <Phone className="w-4 h-4 mr-2" />
                      Contact Seller
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
