
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { 
  MapPin, 
  Zap, 
  Battery, 
  Clock, 
  Navigation,
  Search,
  Brain,
  TrendingUp,
  Star
} from "lucide-react";

interface StationListProps {
  stations: any[];
  selectedStation: any;
  onStationSelect: (station: any) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  getPredictionData: (stationId: number) => any;
  isModelReady: boolean;
}

const StationList = ({ 
  stations, 
  selectedStation, 
  onStationSelect, 
  searchTerm, 
  onSearchChange,
  getPredictionData,
  isModelReady 
}: StationListProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-500";
      case "moderate": return "bg-yellow-400";
      case "busy": return "bg-orange-500";
      case "critical": return "bg-red-600";
      case "full": return "bg-red-800";
      default: return "bg-gray-500";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "fast-charging": return <Zap className="w-4 h-4" />;
      case "battery-swap": return <Battery className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getAvailabilityRank = (index: number) => {
    if (index === 0) return { icon: <Star className="w-3 h-3" />, label: "Best", color: "text-green-600" };
    if (index <= 2) return { icon: <TrendingUp className="w-3 h-3" />, label: "Good", color: "text-blue-600" };
    return null;
  };

  const handleNavigateClick = (station: any) => {
    // Use the global navigation function
    if ((window as any).navigateToStation) {
      (window as any).navigateToStation(station.id);
    }
    onStationSelect(station);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <Search className="w-5 h-5 text-gray-400" />
        <Input 
          placeholder="Search stations..." 
          className="flex-1" 
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
        <div className="flex items-center space-x-2 text-blue-700 text-sm">
          <Brain className="w-4 h-4" />
          <span className="font-medium">Smart Sorting Active</span>
        </div>
        <p className="text-blue-600 text-xs mt-1">
          Stations ordered by availability → wait time → distance
        </p>
      </div>

      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        {stations.map((station, index) => {
          const prediction = getPredictionData(station.id);
          const rank = getAvailabilityRank(index);
          
          return (
            <Card 
              key={station.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg bg-white/70 backdrop-blur-sm border-0 relative ${
                selectedStation?.id === station.id ? 'ring-2 ring-green-500' : ''
              }`}
              onClick={() => onStationSelect(station)}
            >
              {rank && (
                <div className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md border">
                  <div className={`flex items-center space-x-1 ${rank.color} text-xs font-medium px-2 py-1`}>
                    {rank.icon}
                    <span>{rank.label}</span>
                  </div>
                </div>
              )}

              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center">
                      {getTypeIcon(station.type)}
                      <span className="ml-2">{station.name}</span>
                      {isModelReady && (
                        <Badge className="ml-2 bg-blue-100 text-blue-700">
                          <Brain className="w-3 h-3 mr-1" />
                          ML Enhanced
                        </Badge>
                      )}
                    </CardTitle>
                    <p className="text-gray-600 text-sm">{station.location}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(prediction.status)}`}></div>
                    <Badge 
                      variant="outline" 
                      className={`${
                        prediction.status === 'available' ? 'border-green-200 text-green-700' :
                        prediction.status === 'moderate' ? 'border-yellow-200 text-yellow-700' :
                        prediction.status === 'busy' ? 'border-orange-200 text-orange-700' :
                        prediction.status === 'critical' ? 'border-red-200 text-red-700' :
                        'border-red-300 text-red-800'
                      }`}
                    >
                      {prediction.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Availability</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{prediction.availability}/8</span>
                      {prediction.availability >= 6 && (
                        <Badge variant="outline" className="text-xs border-green-200 text-green-700">
                          High
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <Progress 
                    value={(prediction.availability / 8) * 100} 
                    className="h-2"
                  />
                  
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <Clock className="w-4 h-4 mx-auto text-gray-400 mb-1" />
                      <div className="font-medium">{prediction.waitTime}m</div>
                      <div className="text-gray-500">Wait time</div>
                    </div>
                    <div className="text-center">
                      <Navigation className="w-4 h-4 mx-auto text-gray-400 mb-1" />
                      <div className="font-medium">{station.distance}km</div>
                      <div className="text-gray-500">Distance</div>
                    </div>
                    <div className="text-center">
                      <Zap className="w-4 h-4 mx-auto text-gray-400 mb-1" />
                      <div className="font-medium">₹{station.price}/hr</div>
                      <div className="text-gray-500">Rate</div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 bg-gradient-to-r from-blue-50 to-green-50 p-2 rounded border">
                    🧠 Hybrid ML: {Math.round(prediction.predictedUsage * 100)}% usage • 
                    📊 Confidence: {Math.round(prediction.confidence * 100)}% •
                    ⚡ Optimized: #{index + 1}
                  </div>
                  
                  <Button 
                    className="w-full mt-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNavigateClick(station);
                    }}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    Navigate Here
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default StationList;
