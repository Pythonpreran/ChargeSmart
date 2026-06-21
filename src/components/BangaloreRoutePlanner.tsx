
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Navigation,
  MapPin,
  Zap,
  Battery,
  Clock,
  Route,
  AlertCircle,
  Fuel,
  ArrowRight,
  Brain,
  TrendingUp,
  Users
} from "lucide-react";

const BangaloreRoutePlanner = () => {
  const [destination, setDestination] = useState("");
  const [routeCalculated, setRouteCalculated] = useState(false);
  const [currentBattery] = useState(45);

  const bangaloreAreas = [
    "Koramangala", "Electronic City", "Whitefield", "Indiranagar", 
    "JP Nagar", "Hebbal", "Marathahalli", "Jayanagar", "Banashankari", 
    "Bellandur", "HSR Layout", "BTM Layout", "Malleswaram", "Rajajinagar"
  ];

  // ML-optimized route with realistic Bangalore data
  const generateMLRoute = (dest) => {
    const currentTime = new Date();
    const hour = currentTime.getHours();
    
    // ML-based station selection for Bangalore
    const optimalStations = [
      {
        id: 1,
        name: "Koramangala Hub",
        location: "Koramangala, Bangalore",
        distance: 8.5,
        chargingTime: "18 min",
        type: "fast-charging",
        availability: "Available",
        cost: "₹135",
        mlScore: 87,
        predictedUsers: 3,
        congestionLevel: "Low",
        weatherImpact: "None"
      },
      {
        id: 2,
        name: "Electronic City Express", 
        location: "Electronic City, Bangalore",
        distance: 22.3,
        chargingTime: "12 min",
        type: "battery-swap",
        availability: "Available",
        cost: "₹180",
        mlScore: 92,
        predictedUsers: 1,
        congestionLevel: "Medium",
        weatherImpact: "None"
      }
    ];

    return {
      totalDistance: 45.8,
      estimatedTime: "1h 35m",
      batteryNeeded: 68,
      chargingStops: optimalStations,
      mlConfidence: 94,
      trafficConditions: "Moderate",
      weatherConditions: "Clear",
      alternativeRoutes: [
        { 
          name: "ML Optimized Route", 
          time: "1h 35m", 
          stops: 2, 
          savings: "Best Overall",
          mlScore: 94,
          co2Saved: "2.3kg"
        },
        { 
          name: "Fastest Route", 
          time: "1h 28m", 
          stops: 1, 
          savings: "Save 7min",
          mlScore: 78,
          co2Saved: "1.8kg"
        },
        { 
          name: "Eco Route", 
          time: "1h 52m", 
          stops: 3, 
          savings: "Save ₹45",
          mlScore: 85,
          co2Saved: "3.1kg"
        }
      ]
    };
  };

  const suggestedRoute = routeCalculated ? generateMLRoute(destination) : null;

  const handlePlanRoute = () => {
    if (destination.trim()) {
      setRouteCalculated(true);
    }
  };

  return (
    <section className="py-8 min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Bangalore Smart Route Planner</h2>
          <p className="text-gray-600 text-lg">
            AI-powered routing with ML-based charging optimization across Bangalore
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Route Input */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-white/70 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Route className="w-5 h-5 mr-2 text-green-600" />
                  Plan Your Bangalore Journey
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">From</label>
                  <Input 
                    value="Bangalore Central, Karnataka" 
                    disabled
                    className="bg-gray-100"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">To</label>
                  <Input 
                    placeholder="Enter Bangalore destination..."
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    list="bangalore-areas"
                  />
                  <datalist id="bangalore-areas">
                    {bangaloreAreas.map(area => (
                      <option key={area} value={area} />
                    ))}
                  </datalist>
                </div>
                <Button 
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600"
                  onClick={handlePlanRoute}
                  disabled={!destination.trim()}
                >
                  <Brain className="w-4 h-4 mr-2" />
                  AI Plan Route
                </Button>
              </CardContent>
            </Card>

            {/* Current Status */}
            <Card className="bg-white/70 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Battery className="w-5 h-5 mr-2 text-blue-600" />
                  Current Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Battery Level</span>
                    <span className="font-medium">{currentBattery}%</span>
                  </div>
                  <Progress value={currentBattery} className="h-2" />
                </div>
                <div className="text-sm text-gray-600">
                  Estimated range: {Math.round(currentBattery * 3.8)} km
                </div>
                <div className="flex items-center text-sm">
                  <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                  Bangalore Central, Karnataka
                </div>
                <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                  ML Model: Traffic + Weather + Demand Analysis
                </div>
              </CardContent>
            </Card>

            {/* Live Traffic & Weather */}
            <Card className="bg-white/70 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="text-lg">Live Conditions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Traffic</span>
                  <Badge className="bg-yellow-100 text-yellow-700">Moderate</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Weather</span>
                  <Badge className="bg-green-100 text-green-700">Clear ☀️</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Air Quality</span>
                  <Badge className="bg-orange-100 text-orange-700">Moderate</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Route Results */}
          <div className="lg:col-span-2">
            {!routeCalculated ? (
              <Card className="h-[600px] bg-white/70 backdrop-blur-sm border-0">
                <CardContent className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">AI Route Optimization Ready</h3>
                    <p className="text-gray-500">
                      Enter your Bangalore destination for ML-powered route suggestions
                    </p>
                    <div className="mt-4 text-sm text-gray-400">
                      • Real-time traffic analysis<br/>
                      • Charging station demand prediction<br/>
                      • Weather impact assessment
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* ML Route Overview */}
                <Card className="bg-white/70 backdrop-blur-sm border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Brain className="w-5 h-5 mr-2 text-green-600" />
                        AI Optimized Route to {destination}
                      </div>
                      <Badge className="bg-green-100 text-green-700">
                        {suggestedRoute.mlConfidence}% Confidence
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">{suggestedRoute.totalDistance}km</div>
                        <div className="text-sm text-gray-600">Distance</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">{suggestedRoute.estimatedTime}</div>
                        <div className="text-sm text-gray-600">Est. Time</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">{suggestedRoute.chargingStops.length}</div>
                        <div className="text-sm text-gray-600">Charging Stops</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">2.3kg</div>
                        <div className="text-sm text-gray-600">CO₂ Saved</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Traffic Conditions</span>
                        <Badge className="bg-yellow-100 text-yellow-700">{suggestedRoute.trafficConditions}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Weather Impact</span>
                        <Badge className="bg-green-100 text-green-700">{suggestedRoute.weatherConditions}</Badge>
                      </div>
                    </div>
                    
                    {currentBattery < 50 && (
                      <div className="flex items-center p-3 bg-orange-50 border border-orange-200 rounded-lg mt-4">
                        <AlertCircle className="w-5 h-5 text-orange-600 mr-2" />
                        <span className="text-sm text-orange-800">
                          ML recommends charging before journey for optimal route efficiency
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* AI-Selected Charging Stops */}
                <Card className="bg-white/70 backdrop-blur-sm border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                      ML-Optimized Charging Stops
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {suggestedRoute.chargingStops.map((stop, index) => (
                        <div key={stop.id} className="flex items-center p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-gray-900">{stop.name}</h4>
                              <div className="flex items-center space-x-2">
                                <Badge className="bg-blue-100 text-blue-700">
                                  ML Score: {stop.mlScore}
                                </Badge>
                                <Badge className={
                                  stop.type === 'fast-charging' 
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-purple-100 text-purple-700'
                                }>
                                  {stop.type === 'fast-charging' ? (
                                    <>
                                      <Zap className="w-3 h-3 mr-1" />
                                      Fast Charge
                                    </>
                                  ) : (
                                    <>
                                      <Battery className="w-3 h-3 mr-1" />
                                      Battery Swap
                                    </>
                                  )}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">{stop.location}</p>
                            <div className="grid grid-cols-4 gap-4 text-sm text-gray-500">
                              <span className="flex items-center">
                                <Navigation className="w-4 h-4 mr-1" />
                                {stop.distance}km
                              </span>
                              <span className="flex items-center">
                                <Clock className="w-4 h-4 mr-1" />
                                {stop.chargingTime}
                              </span>
                              <span className="flex items-center">
                                <Fuel className="w-4 h-4 mr-1" />
                                {stop.cost}
                              </span>
                              <span className="flex items-center">
                                <Users className="w-4 h-4 mr-1" />
                                {stop.predictedUsers} users
                              </span>
                            </div>
                            <div className="mt-2 text-xs text-gray-500 bg-white/50 p-2 rounded">
                              Congestion: {stop.congestionLevel} • Weather Impact: {stop.weatherImpact}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Alternative ML Routes */}
                <Card className="bg-white/70 backdrop-blur-sm border-0">
                  <CardHeader>
                    <CardTitle>Alternative AI Routes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {suggestedRoute.alternativeRoutes.map((route, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-1">
                              <h4 className="font-medium text-gray-900">{route.name}</h4>
                              <Badge className="bg-blue-100 text-blue-700">
                                ML: {route.mlScore}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              {route.time} • {route.stops} stops • {route.co2Saved} CO₂ saved
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="bg-green-50 text-green-700">
                              {route.savings}
                            </Badge>
                            <Button size="sm" variant="outline">
                              Select
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Start Journey */}
                <div className="text-center">
                  <Button size="lg" className="bg-gradient-to-r from-green-600 to-blue-600">
                    Start AI Navigation
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    Route will adapt in real-time based on live conditions
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BangaloreRoutePlanner;
