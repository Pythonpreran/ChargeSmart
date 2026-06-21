
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { 
  Navigation, 
  MapPin, 
  Zap, 
  Clock, 
  Battery,
  Route,
  TrendingUp,
  AlertCircle
} from "lucide-react";

const RouteOptimizer = () => {
  const [batteryLevel, setBatteryLevel] = useState(45);
  const [destination, setDestination] = useState("");
  const [routeCalculated, setRouteCalculated] = useState(false);

  const optimizedRoutes = [
    {
      id: 1,
      name: "Fastest Route",
      totalTime: "2h 15m",
      chargingStops: 1,
      totalDistance: "180 km",
      estimatedCost: "₹320",
      batteryAtDestination: 25,
      confidence: 95,
      stops: [
        {
          name: "Mumbai Power Hub",
          type: "fast-charging",
          chargingTime: "25m",
          waitTime: "5m",
          batteryAfter: 80
        }
      ]
    },
    {
      id: 2,
      name: "Most Efficient",
      totalTime: "2h 45m",
      chargingStops: 1,
      totalDistance: "170 km",
      estimatedCost: "₹280",
      batteryAtDestination: 35,
      confidence: 89,
      stops: [
        {
          name: "Eco Charge Station",
          type: "standard",
          chargingTime: "45m",
          waitTime: "2m",
          batteryAfter: 85
        }
      ]
    },
    {
      id: 3,
      name: "Battery Swap Route",
      totalTime: "1h 50m",
      chargingStops: 1,
      totalDistance: "185 km",
      estimatedCost: "₹240",
      batteryAtDestination: 90,
      confidence: 92,
      stops: [
        {
          name: "Quick Swap Center",
          type: "battery-swap",
          chargingTime: "5m",
          waitTime: "10m",
          batteryAfter: 100
        }
      ]
    }
  ];

  const handleCalculateRoute = () => {
    setRouteCalculated(true);
  };

  const getRouteIcon = (name) => {
    if (name.includes("Fastest")) return <Navigation className="w-5 h-5 text-blue-600" />;
    if (name.includes("Efficient")) return <TrendingUp className="w-5 h-5 text-green-600" />;
    return <Battery className="w-5 h-5 text-purple-600" />;
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "fast-charging": return "bg-blue-100 text-blue-700 border-blue-200";
      case "battery-swap": return "bg-purple-100 text-purple-700 border-purple-200";
      default: return "bg-green-100 text-green-700 border-green-200";
    }
  };

  return (
    <section className="py-8 min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Smart Route Optimizer</h2>
          <p className="text-gray-600 text-lg">
            AI-powered routing that considers battery level, traffic, and charging availability
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Route Input */}
          <div className="lg:col-span-1">
            <Card className="bg-white/70 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Route className="w-5 h-5 mr-2 text-green-600" />
                  Trip Planning
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">From</label>
                  <Input placeholder="Current location" value="Mumbai, Maharashtra" readOnly />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">To</label>
                  <Input 
                    placeholder="Enter destination" 
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Current Battery Level: {batteryLevel}%
                  </label>
                  <Progress value={batteryLevel} className="mb-2" />
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={batteryLevel}
                    onChange={(e) => setBatteryLevel(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">Vehicle Info</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Range: 350 km</p>
                    <p>Charging Speed: 50 kW</p>
                    <p>Battery: 60 kWh</p>
                  </div>
                </div>
                
                <Button 
                  onClick={handleCalculateRoute}
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                  disabled={!destination}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Calculate Smart Route
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Route Options */}
          <div className="lg:col-span-2">
            {routeCalculated ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-gray-900">Optimized Routes</h3>
                  <Badge className="bg-green-100 text-green-700 border-green-200">
                    AI Powered
                  </Badge>
                </div>
                
                <div className="space-y-4">
                  {optimizedRoutes.map((route, index) => (
                    <Card 
                      key={route.id}
                      className={`bg-white/70 backdrop-blur-sm border-0 hover:shadow-lg transition-all duration-300 ${
                        index === 0 ? 'ring-2 ring-green-500' : ''
                      }`}
                    >
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            {getRouteIcon(route.name)}
                            <CardTitle className="ml-2">{route.name}</CardTitle>
                            {index === 0 && (
                              <Badge className="ml-2 bg-green-100 text-green-700 border-green-200">
                                Recommended
                              </Badge>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-500">Confidence</div>
                            <div className="font-bold text-green-600">{route.confidence}%</div>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          <div className="text-center">
                            <Clock className="w-5 h-5 mx-auto text-gray-400 mb-1" />
                            <div className="font-medium">{route.totalTime}</div>
                            <div className="text-xs text-gray-500">Total Time</div>
                          </div>
                          <div className="text-center">
                            <MapPin className="w-5 h-5 mx-auto text-gray-400 mb-1" />
                            <div className="font-medium">{route.totalDistance}</div>
                            <div className="text-xs text-gray-500">Distance</div>
                          </div>
                          <div className="text-center">
                            <Zap className="w-5 h-5 mx-auto text-gray-400 mb-1" />
                            <div className="font-medium">{route.estimatedCost}</div>
                            <div className="text-xs text-gray-500">Est. Cost</div>
                          </div>
                          <div className="text-center">
                            <Battery className="w-5 h-5 mx-auto text-gray-400 mb-1" />
                            <div className="font-medium">{route.batteryAtDestination}%</div>
                            <div className="text-xs text-gray-500">Battery Left</div>
                          </div>
                        </div>
                        
                        {route.stops.map((stop, stopIndex) => (
                          <div key={stopIndex} className="bg-gray-50 rounded-lg p-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-gray-900">{stop.name}</h4>
                              <Badge className={getTypeColor(stop.type)}>
                                {stop.type.replace('-', ' ')}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <div className="text-gray-500">Charging Time</div>
                                <div className="font-medium">{stop.chargingTime}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Wait Time</div>
                                <div className="font-medium">{stop.waitTime}</div>
                              </div>
                              <div>
                                <div className="text-gray-500">Battery After</div>
                                <div className="font-medium">{stop.batteryAfter}%</div>
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        <Button 
                          className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                        >
                          <Navigation className="w-4 h-4 mr-2" />
                          Start Navigation
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <Card className="h-full bg-white/70 backdrop-blur-sm border-0">
                <CardContent className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <Route className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">
                      Enter destination to see optimized routes
                    </h3>
                    <p className="text-gray-500">
                      Our AI will analyze traffic, charging stations, and your battery level
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RouteOptimizer;
