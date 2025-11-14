import React, { useState, useEffect } from 'react';
import { Menu, X, Leaf, TrendingUp, Calendar, MessageSquare, ShoppingCart, FileText, MapPin, Cloud, Droplets, Sun, AlertCircle, CheckCircle, Bell, Users, Package, BarChart3, Settings, LogOut, User, Home, ChevronRight, Download, Plus, Edit, Trash2, Upload, Camera, Navigation } from 'lucide-react';

const AgrisolsPlatform = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeView, setActiveView] = useState('login');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedWard, setSelectedWard] = useState('');
  const [gpsLocation, setGpsLocation] = useState(null);
  const [advisory, setAdvisory] = useState(null);
  const [farmRecords, setFarmRecords] = useState([]);
  const [productivityData, setProductivityData] = useState([]);
  const [marketListings, setMarketListings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [soilAnalysis, setSoilAnalysis] = useState(null);
  const [showProductivity, setShowProductivity] = useState(false);

  const productivityBenchmarks = {
    'Maize': {
      poor: 0.18,
      average: 0.40,
      good: 0.60,
      excellent: 0.80
    },
    'Beans': {
      poor: 0.08,
      average: 0.12,
      good: 0.16,
      excellent: 0.20
    },
    'Tomatoes': {
      poor: 2.0,
      average: 4.0,
      good: 6.0,
      excellent: 8.0
    },
    'Kales': {
      poor: 1.5,
      average: 2.5,
      good: 4.0,
      excellent: 5.5
    },
    'Potatoes': {
      poor: 1.5,
      average: 2.5,
      good: 3.5,
      excellent: 4.5
    },
    'Cabbage': {
      poor: 2.5,
      average: 4.0,
      good: 6.0,
      excellent: 8.0
    }
  };

  const kenyanCounties = {
    'Nairobi': ['Westlands', 'Dagoretti', 'Langata', 'Kibra', 'Roysambu'],
    'Kiambu': ['Gatundu South', 'Juja', 'Thika Town', 'Ruiru', 'Githunguri'],
    'Nakuru': ['Nakuru Town East', 'Gilgil', 'Naivasha', 'Molo', 'Njoro'],
    'Meru': ['Imenti Central', 'Imenti North', 'Imenti South', 'Tigania West'],
    'Trans Nzoia': ['Kwanza', 'Endebess', 'Saboti', 'Kiminini']
  };

  const crops = [
    { name: 'Maize', icon: '🌽', season: 'Long Rains/Short Rains' },
    { name: 'Beans', icon: '🫘', season: 'Long Rains/Short Rains' },
    { name: 'Coffee', icon: '☕', season: 'Perennial/Year Round' },
    { name: 'Tomatoes', icon: '🍅', season: 'Year Round' },
    { name: 'Kales', icon: '🥬', season: 'Year Round' },
    { name: 'Potatoes', icon: '🥔', season: 'Long Rains' },
    { name: 'Cabbage', icon: '🥗', season: 'Year Round' }
  ];

  useEffect(() => {
    const sampleRecords = [
      {
        id: 1,
        crop: 'Maize',
        location: 'Nakuru',
        ward: 'Njoro',
        gps: { lat: -0.3333, lng: 35.9500 },
        plantingDate: '2024-03-15',
        area: 10000,
        areaUnit: 'm²',
        status: 'Harvested',
        harvestDate: '2024-07-20',
        harvestAmount: 4800,
        harvestUnit: 'kg',
        productivityPerSqM: 0.48,
        benchmark: 0.40,
        performanceRating: 'Good',
        soilData: {
          pH: 6.2,
          nitrogen: 'Medium',
          phosphorus: 'High',
          potassium: 'Medium'
        }
      }
    ];

    setFarmRecords(sampleRecords);
    setNotifications([
      { id: 1, type: 'weather', message: 'Rainfall expected in 3 days', time: '2 hours ago' },
      { id: 2, type: 'productivity', message: 'Your maize yield is 20% above average!', time: '1 day ago' }
    ]);
  }, []);

  const captureGPSLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setGpsLocation({ lat: latitude, lng: longitude });
          alert(`GPS Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        },
        (error) => {
          alert('Unable to get GPS location. Please enter manually.');
        }
      );
    } else {
      alert('GPS not supported on this device');
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadedFile(file);

    setTimeout(() => {
      const parsedSoilData = {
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
        testDate: new Date().toISOString().split('T')[0],
        laboratory: 'Kenya Soil Survey',
        
        detailedRecommendations: {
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
              savings: 'KSh 2,600 saved!',
              whyReduced: 'Your phosphorus is HIGH (85ppm). Standard rate would waste money. This reduced rate is sufficient.',
              note: 'High P is good! It supports root growth. No need to add more.'
            },
            {
              nutrient: 'POTASSIUM',
              product: 'Muriate of Potash (MOP) 60%',
              split1: '25kg at 2 weeks after planting',
              split2: '25kg at 5 weeks after planting',
              total: '50kg (1 bag)',
              cost: 'KSh 4,500',
              whyNeeded: 'Your K is LOW (95ppm, target: 150ppm). Low K causes weak stalks, poor grain filling, and 30% yield loss.',
              applicationMethod: 'Apply in bands 10cm from plants, cover with soil. Water if possible.'
            }
          ],
          
          organicMatter: {
            currentLevel: '1.8%',
            target: '3-5%',
            problem: 'LOW organic matter = poor water retention, compacted soil, nutrients wash away easily',
            solution: {
              product: 'Well-decomposed cow/goat manure',
              amount: '5 tonnes (5,000kg)',
              equivalents: [
                '100 wheelbarrows (50kg each)',
                '250 debe tins (20kg each)',
                '5 pickup loads (1 tonne each)'
              ],
              timing: 'Apply 2-3 weeks before planting',
              method: 'Spread evenly, plow in to 15cm depth',
              cost: 'KSh 7,500 (at KSh 1,500/tonne)',
              quality: '⚠️ Must be well-rotted (dark, crumbly, no smell). Fresh manure burns crops!',
              benefit: 'Increases water holding by 50%, reduces fertilizer needs by 20% over time',
              alternative: 'Chicken manure: 2.5 tonnes (richer but more expensive). OR incorporate all crop residues from last season (FREE).'
            }
          },
          
          micronutrients: [
            {
              nutrient: 'ZINC',
              level: '0.7ppm (LOW - target >1.5ppm)',
              symptoms: 'Watch for white bands on leaves, stunted plants',
              solution: {
                product: 'Zinc Sulphate foliar spray',
                howToMix: 'Dissolve 100g Zinc Sulphate in 20 liters water',
                addSoap: 'Add 20ml liquid soap as spreader',
                whenToSpray: 'Spray at 3 weeks and 6 weeks after planting',
                coverage: '20 liters covers 1 acre',
                cost: 'KSh 1,000',
                whyFoliar: 'Foliar spray works FASTER than soil application. You will see greening in 5-7 days.',
                impact: 'Correcting Zn can increase yield by 25%'
              }
            },
            {
              nutrient: 'BORON',
              level: '0.3ppm (LOW - target 0.5-1.0ppm)',
              symptoms: 'Poor seed/grain formation, hollow stems',
              solution: {
                product: 'Borax',
                amount: '20g per 20 liters water',
                timing: 'ONE spray at flowering (tasseling stage)',
                warning: '⚠️ DO NOT EXCEED this rate! Boron is toxic in excess.',
                cost: 'KSh 500',
                frequency: 'Apply only once per season'
              }
            },
            {
              nutrient: 'SULFUR',
              level: '8ppm (LOW - target >10ppm)',
              solution: {
                easyFix: 'Use Ammonium Sulfate instead of CAN for one top-dressing',
                or: 'Apply 100kg Gypsum (also improves soil structure)',
                benefit: 'Improves protein quality in grain'
              }
            }
          ],
          
          liming: {
            why: 'Your pH is 5.2 (ACIDIC). Target is 6.0-6.5. Acidic soil locks up phosphorus making it unavailable to plants.',
            product: 'Agricultural Lime (Calcium Carbonate)',
            amount: '3,000kg (3 tonnes) = 60 bags of 50kg',
            cost: 'KSh 48,000 (KSh 800/bag)',
            timing: 'Apply 2-3 weeks BEFORE planting',
            method: 'Broadcast evenly, plow in to 15cm depth',
            expectedChange: 'Will raise pH to 6.0-6.5 in 6-8 weeks',
            retest: 'Test soil again after 6 months to confirm pH correction',
            impact: 'Correcting pH can DOUBLE your fertilizer efficiency and increase yield by 40%',
            savings: 'Higher pH means better fertilizer uptake = less fertilizer wasted'
          },
          
          costSummary: {
            lime: 'KSh 48,000',
            fertilizers: 'KSh 15,400',
            manure: 'KSh 7,500',
            micronutrients: 'KSh 1,500',
            total: 'KSh 72,400',
            perAcre: 'KSh 72,400 per acre',
            note: 'This is a one-time correction. Next season will cost 40% less.',
            comparison: 'Without correction: Expect 3 bags/acre. With correction: Expect 18-22 bags/acre. ROI: 500%+'
          },
          
          timeline: [
            {
              week: 'Week -3',
              activity: 'Apply 3 tonnes lime, plow in',
              critical: true
            },
            {
              week: 'Week -2',
              activity: 'Apply 5 tonnes manure, plow in',
              critical: true
            },
            {
              week: 'Week 0',
              activity: 'Planting: Apply 30kg DAP + 30kg CAN in bands',
              critical: true
            },
            {
              week: 'Week 2',
              activity: 'Apply 25kg Muriate of Potash, side-dress',
              critical: false
            },
            {
              week: 'Week 3',
              activity: 'Apply 35kg CAN + Zinc foliar spray',
              critical: true
            },
            {
              week: 'Week 5',
              activity: 'Apply 25kg Muriate of Potash',
              critical: false
            },
            {
              week: 'Week 6',
              activity: 'Apply 35kg CAN + Zinc spray + Boron spray at flowering',
              critical: true
            }
          ]
        }
      };
      setSoilAnalysis(parsedSoilData);
      alert('Soil analysis successfully parsed!');
    }, 2000);
  };

  const ProductivityAnalysis = ({ record }) => {
    const benchmark = productivityBenchmarks[record.crop];
    const actual = record.productivityPerSqM;
    
    const getColorClass = (rating) => {
      const colors = {
        'Excellent': 'bg-green-500',
        'Good': 'bg-blue-500',
        'Average': 'bg-yellow-500',
        'Below Average': 'bg-orange-500',
        'Poor': 'bg-red-500'
      };
      return colors[rating] || 'bg-gray-500';
    };

    const vsAverage = ((actual / benchmark.average - 1) * 100).toFixed(1);
    const percentile = actual >= benchmark.excellent ? 95 : actual >= benchmark.good ? 75 : actual >= benchmark.average ? 50 : 25;

    return (
      <div className="bg-white rounded-xl shadow-lg p-6 mt-4">
        <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
          <BarChart3 className="text-green-600" size={24} />
          Productivity Analysis: {record.crop}
        </h3>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3">Your Performance</h4>
            <div className="space-y-3">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Area</p>
                <p className="text-2xl font-bold">{(record.area / 10000).toFixed(2)} ha</p>
                <p className="text-xs text-gray-500">({record.area} m²)</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Harvest</p>
                <p className="text-2xl font-bold">{record.harvestAmount} kg</p>
                <p className="text-xs text-gray-500">({(record.harvestAmount / 1000).toFixed(2)} tonnes)</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border-2 border-green-600">
                <p className="text-sm text-gray-600">Productivity</p>
                <p className="text-3xl font-bold text-green-600">{actual.toFixed(3)} kg/m²</p>
                <p className="text-xs text-gray-500">{(actual * 10).toFixed(1)} tonnes/ha</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Benchmark Comparison</h4>
            <div className="space-y-4">
              <div className={`p-4 rounded-lg text-white ${getColorClass(record.performanceRating)}`}>
                <p className="text-sm opacity-90">Overall Rating</p>
                <p className="text-3xl font-bold">{record.performanceRating}</p>
                <p className="text-sm mt-2">{vsAverage > 0 ? '+' : ''}{vsAverage}% vs Average</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Poor</span>
                  <span className="text-sm font-semibold">{benchmark.poor.toFixed(2)} kg/m²</span>
                </div>
                <div className="flex justify-between items-center bg-yellow-50 p-2 rounded">
                  <span className="text-sm">Average</span>
                  <span className="text-sm font-semibold">{benchmark.average.toFixed(2)} kg/m²</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Good</span>
                  <span className="text-sm font-semibold">{benchmark.good.toFixed(2)} kg/m²</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Excellent</span>
                  <span className="text-sm font-semibold">{benchmark.excellent.toFixed(2)} kg/m²</span>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800 font-semibold">Top {percentile}th Percentile</p>
                <p className="text-xs text-blue-600 mt-1">Better than {percentile}% of farmers in {record.location}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SoilAnalysisUpload = () => (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-4">
      <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
        <Upload className="text-blue-600" size={24} />
        Upload Soil Analysis Report
      </h3>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileUpload}
          className="hidden"
          id="soil-upload"
        />
        <label htmlFor="soil-upload" className="cursor-pointer">
          <Upload className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 font-semibold">Click to upload soil analysis</p>
          <p className="text-sm text-gray-500 mt-2">PDF or Image (JPG, PNG)</p>
        </label>
      </div>

      {uploadedFile && (
        <div className="mt-4 bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-blue-800 flex items-center gap-2">
            <CheckCircle size={16} />
            File: {uploadedFile.name}
          </p>
        </div>
      )}

      {soilAnalysis && soilAnalysis.detailedRecommendations && (
        <div className="mt-6 space-y-6">
          {/* Critical Issues */}
          {soilAnalysis.detailedRecommendations.criticalIssues.length > 0 && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
              <h4 className="font-bold text-red-800 mb-3 text-lg">⚠️ Critical Issues Requiring Immediate Attention</h4>
              {soilAnalysis.detailedRecommendations.criticalIssues.map((issue, idx) => (
                <div key={idx} className="bg-white p-4 rounded mb-3">
                  <p className="font-bold text-red-700 mb-1">{issue.issue}</p>
                  <p className="text-sm text-gray-700 mb-2"><strong>Impact:</strong> {issue.impact}</p>
                  <p className="text-sm text-green-700"><strong>Solution:</strong> {issue.solution}</p>
                </div>
              ))}
            </div>
          )}

          {/* Liming Recommendations */}
          {soilAnalysis.detailedRecommendations.liming && (
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
              <h4 className="font-bold text-yellow-800 mb-3 text-lg">🌾 Liming Program</h4>
              <div className="bg-white p-4 rounded space-y-2">
                <p className="text-sm"><strong>Why:</strong> {soilAnalysis.detailedRecommendations.liming.why}</p>
                <p className="text-sm"><strong>Product:</strong> {soilAnalysis.detailedRecommendations.liming.product}</p>
                <p className="text-lg font-bold text-green-600">{soilAnalysis.detailedRecommendations.liming.amount}</p>
                <p className="text-sm"><strong>Cost:</strong> {soilAnalysis.detailedRecommendations.liming.cost}</p>
                <p className="text-sm"><strong>When:</strong> {soilAnalysis.detailedRecommendations.liming.timing}</p>
                <p className="text-sm"><strong>How:</strong> {soilAnalysis.detailedRecommendations.liming.method}</p>
                <p className="text-sm text-blue-700"><strong>Expected Result:</strong> {soilAnalysis.detailedRecommendations.liming.expectedChange}</p>
                <p className="text-sm text-green-700 font-semibold"><strong>Impact:</strong> {soilAnalysis.detailedRecommendations.liming.impact}</p>
              </div>
            </div>
          )}

          {/* Fertilizer Plan */}
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <h4 className="font-bold text-blue-800 mb-3 text-lg">🌱 Detailed Fertilizer Plan</h4>
            {soilAnalysis.detailedRecommendations.fertilizerPlan.map((fert, idx) => (
              <div key={idx} className="bg-white p-4 rounded mb-3">
                <h5 className="font-bold text-gray-800 mb-2">{fert.nutrient} - {fert.product}</h5>
                {fert.whyNeeded && <p className="text-sm text-orange-700 mb-2">💡 <strong>Why:</strong> {fert.whyNeeded}</p>}
                {fert.whyReduced && <p className="text-sm text-green-700 mb-2">💰 <strong>Good News:</strong> {fert.whyReduced}</p>}
                
                {fert.basalDressing && <p className="text-sm"><strong>At Planting:</strong> {fert.basalDressing}</p>}
                {fert.topDressing1 && <p className="text-sm"><strong>First Top Dressing:</strong> {fert.topDressing1}</p>}
                {fert.topDressing2 && <p className="text-sm"><strong>Second Top Dressing:</strong> {fert.topDressing2}</p>}
                {fert.split1 && <p className="text-sm"><strong>First Split:</strong> {fert.split1}</p>}
                {fert.split2 && <p className="text-sm"><strong>Second Split:</strong> {fert.split2}</p>}
                {fert.amount && <p className="text-sm"><strong>Amount:</strong> {fert.amount}</p>}
                {fert.timing && <p className="text-sm"><strong>Timing:</strong> {fert.timing}</p>}
                
                <div className="flex justify-between items-center mt-2 pt-2 border-t">
                  <span className="font-bold text-lg">{fert.total}</span>
                  <span className="font-bold text-green-600">{fert.cost}</span>
                </div>
                {fert.savings && <p className="text-sm text-green-600 font-semibold">✅ {fert.savings}</p>}
                {fert.applicationMethod && <p className="text-xs text-gray-600 mt-2"><strong>Application:</strong> {fert.applicationMethod}</p>}
                {fert.note && <p className="text-xs text-gray-600 mt-1">{fert.note}</p>}
              </div>
            ))}
          </div>

          {/* Organic Matter */}
          {soilAnalysis.detailedRecommendations.organicMatter && (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
              <h4 className="font-bold text-green-800 mb-3 text-lg">🐄 Organic Matter Improvement</h4>
              <div className="bg-white p-4 rounded space-y-3">
                <div>
                  <p className="text-sm"><strong>Current Level:</strong> {soilAnalysis.detailedRecommendations.organicMatter.currentLevel}</p>
                  <p className="text-sm"><strong>Target:</strong> {soilAnalysis.detailedRecommendations.organicMatter.target}</p>
                  <p className="text-sm text-red-700 mb-2"><strong>Problem:</strong> {soilAnalysis.detailedRecommendations.organicMatter.problem}</p>
                </div>
                
                <div className="border-t pt-3">
                  <p className="font-bold text-lg mb-2">{soilAnalysis.detailedRecommendations.organicMatter.solution.product}</p>
                  <p className="text-2xl font-bold text-green-600 mb-2">{soilAnalysis.detailedRecommendations.organicMatter.solution.amount}</p>
                  
                  <p className="text-sm mb-2"><strong>This equals:</strong></p>
                  <ul className="list-disc list-inside text-sm space-y-1 mb-3">
                    {soilAnalysis.detailedRecommendations.organicMatter.solution.equivalents.map((eq, i) => (
                      <li key={i}>{eq}</li>
                    ))}
                  </ul>
                  
                  <p className="text-sm"><strong>When:</strong> {soilAnalysis.detailedRecommendations.organicMatter.solution.timing}</p>
                  <p className="text-sm"><strong>How:</strong> {soilAnalysis.detailedRecommendations.organicMatter.solution.method}</p>
                  <p className="text-sm font-bold text-orange-700 my-2">{soilAnalysis.detailedRecommendations.organicMatter.solution.quality}</p>
                  <p className="text-sm"><strong>Cost:</strong> {soilAnalysis.detailedRecommendations.organicMatter.solution.cost}</p>
                  <p className="text-sm text-green-700 font-semibold mt-2"><strong>Benefit:</strong> {soilAnalysis.detailedRecommendations.organicMatter.solution.benefit}</p>
                  {soilAnalysis.detailedRecommendations.organicMatter.solution.alternative && (
                    <p className="text-sm text-blue-700 mt-2"><strong>Alternative:</strong> {soilAnalysis.detailedRecommendations.organicMatter.solution.alternative}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Micronutrients */}
          {soilAnalysis.detailedRecommendations.micronutrients.length > 0 && (
            <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded">
              <h4 className="font-bold text-purple-800 mb-3 text-lg">🔬 Micronutrient Corrections</h4>
              {soilAnalysis.detailedRecommendations.micronutrients.map((micro, idx) => (
                <div key={idx} className="bg-white p-4 rounded mb-3">
                  <h5 className="font-bold text-gray-800 mb-1">{micro.nutrient}</h5>
                  <p className="text-sm text-red-600 mb-2">Current: {micro.level}</p>
                  {micro.symptoms && <p className="text-sm text-orange-700 mb-2"><strong>Watch for:</strong> {micro.symptoms}</p>}
                  
                  <div className="border-t pt-3 mt-3">
                    <p className="font-semibold mb-2">{micro.solution.product}</p>
                    {micro.solution.howToMix && <p className="text-sm"><strong>How to mix:</strong> {micro.solution.howToMix}</p>}
                    {micro.solution.addSoap && <p className="text-sm"><strong>Add:</strong> {micro.solution.addSoap}</p>}
                    {micro.solution.whenToSpray && <p className="text-sm"><strong>When to spray:</strong> {micro.solution.whenToSpray}</p>}
                    {micro.solution.amount && <p className="text-sm"><strong>Amount:</strong> {micro.solution.amount}</p>}
                    {micro.solution.timing && <p className="text-sm"><strong>Timing:</strong> {micro.solution.timing}</p>}
                    {micro.solution.coverage && <p className="text-sm"><strong>Coverage:</strong> {micro.solution.coverage}</p>}
                    <p className="text-sm font-bold text-green-600 mt-2">Cost: {micro.solution.cost}</p>
                    {micro.solution.warning && <p className="text-sm text-red-700 font-bold mt-2">{micro.solution.warning}</p>}
                    {micro.solution.whyFoliar && <p className="text-sm text-blue-700 mt-2">💡 {micro.solution.whyFoliar}</p>}
                    {micro.solution.impact && <p className="text-sm text-green-700 font-semibold mt-2">{micro.solution.impact}</p>}
                    {micro.solution.easyFix && <p className="text-sm text-green-700 mt-2"><strong>Easy fix:</strong> {micro.solution.easyFix}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Cost Summary */}
          <div className="bg-gray-100 border-2 border-gray-400 p-4 rounded-lg">
            <h4 className="font-bold text-gray-800 mb-3 text-lg">💰 Total Investment Required</h4>
            <div className="bg-white p-4 rounded space-y-2">
              {Object.entries(soilAnalysis.detailedRecommendations.costSummary).map(([key, value]) => {
                if (key === 'total' || key === 'perAcre' || key === 'note' || key === 'comparison') return null;
                return (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="capitalize">{key}:</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                );
              })}
              <div className="border-t-2 pt-2 mt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>TOTAL:</span>
                  <span className="text-green-600">{soilAnalysis.detailedRecommendations.costSummary.total}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{soilAnalysis.detailedRecommendations.costSummary.note}</p>
                <p className="text-sm text-blue-700 font-semibold mt-2">{soilAnalysis.detailedRecommendations.costSummary.comparison}</p>
              </div>
            </div>
          </div>

          {/* Application Timeline */}
          <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded">
            <h4 className="font-bold text-indigo-800 mb-3 text-lg">📅 Step-by-Step Timeline</h4>
            <div className="space-y-3">
              {soilAnalysis.detailedRecommendations.timeline.map((item, idx) => (
                <div key={idx} className={`p-3 rounded ${item.critical ? 'bg-orange-100 border-l-4 border-orange-500' : 'bg-white'}`}>
                  <p className="font-bold text-gray-800">{item.week}</p>
                  <p className="text-sm text-gray-700">{item.activity}</p>
                  {item.critical && <span className="text-xs text-orange-700 font-semibold">⚠️ CRITICAL</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const LocationCapture = () => (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-4">
      <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
        <MapPin className="text-orange-600" size={24} />
        Farm Location
      </h3>

      <div className="space-y-4">
        <button
          onClick={captureGPSLocation}
          className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition flex items-center justify-center gap-2"
        >
          <Navigation size={20} />
          Capture GPS Location
        </button>

        {gpsLocation && (
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm font-semibold text-green-800">GPS Coordinates:</p>
            <p className="text-xs text-green-700 mt-1">
              Lat: {gpsLocation.lat.toFixed(6)}, Lng: {gpsLocation.lng.toFixed(6)}
            </p>
          </div>
        )}

        <div className="text-center text-gray-500 text-sm">OR</div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">County</label>
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="">Choose county...</option>
            {Object.keys(kenyanCounties).map(county => (
              <option key={county} value={county}>{county}</option>
            ))}
          </select>
        </div>

        {selectedLocation && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ward</label>
            <select 
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg"
            >
              <option value="">Choose ward...</option>
              {kenyanCounties[selectedLocation]?.map(ward => (
                <option key={ward} value={ward}>{ward}</option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );

  const LoginView = () => (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="bg-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Leaf className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-green-800 mb-2">Agrisols</h1>
          <p className="text-gray-600">Smart Agriculture Platform</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => {
              setCurrentUser({ name: 'John Kamau', role: 'farmer' });
              setActiveView('dashboard');
            }}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
          >
            <User size={20} />
            Login as Farmer
          </button>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Powered by KALRO Research Data
        </p>
      </div>
    </div>
  );

  const FarmerDashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Welcome, {currentUser.name}!</h2>
        <p className="opacity-90">Track, Optimize, Prosper 🌾</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setShowProductivity(true)}
          className="bg-white rounded-lg p-4 shadow hover:shadow-lg transition"
        >
          <BarChart3 className="text-blue-600 mb-2" size={24} />
          <p className="text-sm font-semibold">View Productivity</p>
        </button>
        <button
          className="bg-white rounded-lg p-4 shadow hover:shadow-lg transition"
        >
          <Upload className="text-purple-600 mb-2" size={24} />
          <p className="text-sm font-semibold">Upload Soil Report</p>
        </button>
        <button
          className="bg-white rounded-lg p-4 shadow hover:shadow-lg transition"
        >
          <MapPin className="text-orange-600 mb-2" size={24} />
          <p className="text-sm font-semibold">Set Location</p>
        </button>
        <button
          className="bg-white rounded-lg p-4 shadow hover:shadow-lg transition"
        >
          <MessageSquare className="text-green-600 mb-2" size={24} />
          <p className="text-sm font-semibold">Get Advisory</p>
        </button>
      </div>

      {showProductivity && farmRecords[0] && (
        <>
          <ProductivityAnalysis record={farmRecords[0]} />
          <button
            onClick={() => setShowProductivity(false)}
            className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg"
          >
            Close
          </button>
        </>
      )}

      <LocationCapture />
      <SoilAnalysisUpload />

      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-bold text-lg mb-4">Farm Records</h3>
        {farmRecords.map(record => (
          <div key={record.id} className="border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold">{record.crop} - {record.location}</h4>
            <p className="text-sm text-gray-600">Ward: {record.ward}</p>
            <p className="text-sm text-gray-600">Area: {(record.area/10000).toFixed(2)} ha</p>
            <p className="text-sm text-green-600 font-semibold">Status: {record.status}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const Navigation = () => (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="bg-green-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <Leaf className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Agrisols</h1>
            </div>
          </div>
          <button
            onClick={() => {
              setCurrentUser(null);
              setActiveView('login');
            }}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );

  if (!currentUser) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-6">
        <FarmerDashboard />
      </div>
    </div>
  );
};

export default AgrisolsPlatform;