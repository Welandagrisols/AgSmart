import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertFarmRecordSchema, insertSoilAnalysisSchema, insertNotificationSchema, insertMarketListingSchema } from "@shared/schema";
import { calculatePerformanceRating } from "@shared/constants";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Farm Records routes
  app.get("/api/farm-records", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const records = await storage.getFarmRecordsByUserId(userId);
      res.json(records);
    } catch (error) {
      console.error("Error fetching farm records:", error);
      res.status(500).json({ message: "Failed to fetch farm records" });
    }
  });

  app.post("/api/farm-records", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertFarmRecordSchema.parse(req.body);

      // Calculate productivity if harvest data is available
      let productivityPerSqM: number | null = null;
      let performanceRating: string | null = null;

      if (parsed.harvestAmount && parsed.area) {
        const harvestAmountNum = typeof parsed.harvestAmount === 'string' ? parseFloat(parsed.harvestAmount) : Number(parsed.harvestAmount);
        const areaNum = typeof parsed.area === 'string' ? parseFloat(parsed.area) : Number(parsed.area);

        // Convert area to m² if needed
        let areaInSqM = areaNum;
        if (parsed.areaUnit === 'ha') {
          areaInSqM = areaNum * 10000; // 1 hectare = 10,000 m²
        } else if (parsed.areaUnit === 'acres') {
          areaInSqM = areaNum * 4046.86; // 1 acre = 4,046.86 m²
        }

        productivityPerSqM = harvestAmountNum / areaInSqM;
        performanceRating = calculatePerformanceRating(parsed.crop as any, productivityPerSqM);
      }

      const record = await storage.createFarmRecord({
        ...parsed,
        userId,
        productivityPerSqM: productivityPerSqM !== null ? productivityPerSqM.toString() : null,
        performanceRating,
      });

      // Create notification for productivity insights with benchmark context
      if (performanceRating && productivityPerSqM !== null) {
        const benchmarkInfo = `${productivityPerSqM.toFixed(3)} kg/m²`;
        const vsAverage = productivityPerSqM >= 0.40 ? 
          `${Math.round(((productivityPerSqM / 0.40) - 1) * 100)}% above average` :
          `${Math.round((1 - (productivityPerSqM / 0.40)) * 100)}% below average`;
        
        await storage.createNotification({
          userId,
          type: 'productivity',
          message: `Your ${parsed.crop} yield is ${performanceRating}! Achieved ${benchmarkInfo} - ${vsAverage}. ${performanceRating === 'Excellent' ? 'Outstanding work!' : performanceRating === 'Good' ? 'Great results!' : 'Consider soil analysis for improvement.'}`,
          read: false,
        });
      }

      res.json(record);
    } catch (error: any) {
      console.error("Error creating farm record:", error);
      res.status(400).json({ message: error.message || "Failed to create farm record" });
    }
  });

  app.delete("/api/farm-records/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFarmRecord(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting farm record:", error);
      res.status(500).json({ message: "Failed to delete farm record" });
    }
  });

  // Soil Analysis routes
  app.get("/api/soil-analyses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const analyses = await storage.getSoilAnalysesByUserId(userId);
      res.json(analyses);
    } catch (error) {
      console.error("Error fetching soil analyses:", error);
      res.status(500).json({ message: "Failed to fetch soil analyses" });
    }
  });

  app.post("/api/soil-analyses/upload", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { fileName } = req.body;

      // Simulate soil analysis parsing - in production, this would parse the actual PDF
      const mockAnalysis = {
        userId,
        fileName,
        pH: 5.2,
        nitrogen: 'Low',
        nitrogenPPM: 25,
        phosphorus: 'High',
        phosphorusPPM: 85,
        potassium: 'Low',
        potassiumPPM: 95,
        organicMatter: 1.8,
        zinc: 0.7,
        boron: 0.3,
        sulfur: 8,
        testDate: new Date(),
        laboratory: 'Kenya Soil Survey',
        recommendations: {
          criticalIssues: [
            {
              issue: 'ACIDIC SOIL (pH 5.2)',
              severity: 'HIGH',
              impact: 'Limits nutrient availability. Reduces yields by 30-50%.',
              solution: 'Apply 3 tonnes (60 bags) agricultural lime 2-3 weeks before planting. Cost: KSh 48,000'
            },
            {
              issue: 'LOW NITROGEN (25 ppm)',
              severity: 'HIGH',
              impact: 'Severely limits growth. Yield reduction of 40-60% expected.',
              solution: 'Increase CAN application to 100kg total (2 bags). Apply in 3 splits.'
            }
          ],
          fertilizerPlan: [
            {
              nutrient: 'NITROGEN',
              product: 'CAN 26%',
              basalDressing: '30kg at planting',
              topDressing1: '35kg at 3-4 weeks (knee-high)',
              topDressing2: '35kg at 6-8 weeks (tasseling)',
              total: '100kg (2 bags)',
              cost: 'KSh 7,000',
              whyNeeded: 'Your soil has only 25ppm N (target: 40-60ppm). Without correction, expect stunted plants and 50% yield loss.'
            },
            {
              nutrient: 'PHOSPHORUS',
              product: 'DAP 18-46-0',
              amount: '30kg (0.6 bags) - REDUCED RATE',
              timing: 'At planting, banded 5cm from seed',
              cost: 'KSh 3,900',
              whyReduced: 'Your phosphorus is HIGH (85ppm). Standard rate would waste money.'
            },
            {
              nutrient: 'POTASSIUM',
              product: 'Muriate of Potash (MOP) 60%',
              split1: '25kg at 2 weeks after planting',
              split2: '25kg at 5 weeks after planting',
              total: '50kg (1 bag)',
              cost: 'KSh 4,500',
              whyNeeded: 'Your K is LOW (95ppm, target: 150ppm). Low K causes weak stalks and 30% yield loss.'
            }
          ],
          timeline: [
            { week: 'Week -3', activity: 'Apply 3 tonnes lime, plow in', critical: true },
            { week: 'Week -2', activity: 'Apply 5 tonnes manure, plow in', critical: true },
            { week: 'Week 0', activity: 'Planting: Apply 30kg DAP + 30kg CAN in bands', critical: true },
            { week: 'Week 2', activity: 'Apply 25kg Muriate of Potash, side-dress', critical: false },
            { week: 'Week 3', activity: 'Apply 35kg CAN + Zinc foliar spray', critical: true },
            { week: 'Week 5', activity: 'Apply 25kg Muriate of Potash', critical: false },
            { week: 'Week 6', activity: 'Apply 35kg CAN + Zinc spray + Boron spray at flowering', critical: true }
          ],
          costSummary: {
            lime: 'KSh 48,000',
            fertilizers: 'KSh 15,400',
            manure: 'KSh 7,500',
            micronutrients: 'KSh 1,500',
            total: 'KSh 72,400',
            note: 'This is a one-time correction. Next season will cost 40% less.',
            comparison: 'Without correction: Expect 3 bags/acre. With correction: Expect 18-22 bags/acre. ROI: 500%+'
          },
          micronutrients: [
            {
              nutrient: 'ZINC',
              level: '0.7ppm (LOW - target >1.5ppm)',
              symptoms: 'Watch for white bands on leaves, stunted plants',
              solution: {
                product: 'Zinc Sulphate foliar spray',
                howToMix: 'Dissolve 100g Zinc Sulphate in 20 liters water',
                whenToSpray: 'Spray at 3 weeks and 6 weeks after planting',
                cost: 'KSh 1,000',
                impact: 'Correcting Zn can increase yield by 25%'
              }
            }
          ]
        }
      };

      const analysis = await storage.createSoilAnalysis(mockAnalysis);

      // Create notification
      await storage.createNotification({
        userId,
        type: 'alert',
        message: 'Soil analysis complete! Critical issues found - check recommendations.',
        read: false,
      });

      res.json(analysis);
    } catch (error: any) {
      console.error("Error uploading soil analysis:", error);
      res.status(400).json({ message: error.message || "Failed to upload soil analysis" });
    }
  });

  // Notifications routes
  app.get("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifs = await storage.getNotificationsByUserId(userId);
      res.json(notifs);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Market Listings routes
  app.get("/api/market-listings", isAuthenticated, async (req: any, res) => {
    try {
      const listings = await storage.getMarketListings();
      res.json(listings);
    } catch (error) {
      console.error("Error fetching market listings:", error);
      res.status(500).json({ message: "Failed to fetch market listings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
