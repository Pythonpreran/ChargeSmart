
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
  ArrowRight
} from "lucide-react";

const RoutePlanner = () => {
  const [destination, setDestination] = useState("");
  const [routeCalculated, setRouteCalculated] = useState(false);
  const [currentBattery] = useState(45);

  const suggestedRoute = {
    totalDistance: 285,
    estimatedTime: "4h 20m",
    batteryNeeded: 78,
    chargingStops: [
      {
        id: 1,
        name: "Mumbai Central Hub",
        location: "Mumbai, Maharashtra",
        distance: 125,
        chargingTime: "25 min",
        type: "fast-charging",
        availability: "Available",
        cost: "₹180"
      },
      {
        id: 2,
        name: "Pune Smart Station", 
        location: "Pune, Maharashtra",
        distance: 200,
        chargingTime: "15 min",
        type: "battery-swap",
        availability: "Available",
        cost: "₹150"
      }
    ],
    alternativeRoutes: [
      { name: "Fastest Route", time: "4h 20m", stops: 2, savings: "Best Time" },
      { name: "Cheapest Route", time: "4h 45m", stops: 1, savings: "Save ₹80" },
      { name: "Scenic Route", time: "5h 10m", stops: 3, savings: "Nice Views" }
    ]
  };

  const handlePlanRoute = () => {
    if (destination.trim()) {
      setRouteCalculated(true);
    }
  };

  return (
    <section className="py-8 min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Smart Route Planner</h2>
          <p className="text-gray-600 text-lg">
            AI-powered routing with optimal charging stops for your journey
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Route Input */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-white/70 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Route className="w-5 h-5 mr-2 text-green-600" />
                  Plan Your Journey
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">From</label>
                  <Input 
                    value="Mumbai, Maharashtra" 
                    disabled
                    className="bg-gray-100"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">To</label>
                  <Input 
                    placeholder="Enter destination..."
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600"
                  onClick={handlePlanRoute}
                  disabled={!destination.trim()}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Plan Route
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
                  Estimated range: {Math.round(currentBattery * 4.2)} km
                </div>
                <div className="flex items-center text-sm">
                  <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                  Mumbai Central, Mumbai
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
                      <Route className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">Ready to Plan Your Route</h3>
                    <p className="text-gray-500">
                      Enter your destination to get AI-powered route suggestions
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* Route Overview */}
                <Card className="bg-white/70 backdrop-blur-sm border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Navigation className="w-5 h-5 mr-2 text-green-600" />
                      Recommended Route to {destination}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 mb-4">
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
                    </div>
                    
                    {currentBattery < 50 && (
                      <div className="flex items-center p-3 bg-orange-50 border border-orange-200 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-orange-600 mr-2" />
                        <span className="text-sm text-orange-800">
                          Charging recommended before long journey
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Charging Stops */}
                <Card className="bg-white/70 backdrop-blur-sm border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Zap className="w-5 h-5 mr-2 text-blue-600" />
                      Suggested Charging Stops
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {suggestedRoute.chargingStops.map((stop, index) => (
                        <div key={stop.id} className="flex items-center p-4 bg-gray-50 rounded-lg">
                          <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-gray-900">{stop.name}</h4>
                              <Badge className={
                                stop.type === 'fast-charging' 
                                  ? 'bg-green-100 text-green-700 border-green-200'
                                  : 'bg-purple-100 text-purple-700 border-purple-200'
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
                            <p className="text-sm text-gray-600 mb-2">{stop.location}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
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
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Alternative Routes */}
                <Card className="bg-white/70 backdrop-blur-sm border-0">
                  <CardHeader>
                    <CardTitle>Alternative Routes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {suggestedRoute.alternativeRoutes.map((route, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <h4 className="font-medium text-gray-900">{route.name}</h4>
                            <p className="text-sm text-gray-600">{route.time} • {route.stops} stops</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{route.savings}</Badge>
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
                    Start Navigation
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RoutePlanner;
