
import { useState, useEffect, useCallback } from "react";
import { Zap } from "lucide-react";
import { hybridMLPredictor } from '../utils/hybridMLPredictor';
import MapContainer from './map/MapContainer';
import StationList from './map/StationList';
import ControlPanel from './map/ControlPanel';
import MLStatusPanel from './map/MLStatusPanel';

const BangaloreStationMap = () => {
  const [selectedStation, setSelectedStation] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isSimulating, setIsSimulating] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [isModelReady, setIsModelReady] = useState(false);

  // Station display data
  const stationDisplayData = [
    {
      id: 1,
      name: "Koramangala Hub",
      type: "fast-charging",
      location: "Koramangala, Bangalore",
      lat: 12.9279, lng: 77.6271,
      price: 15,
      distance: 2.1,
    },
    {
      id: 2,
      name: "Electronic City Express",
      type: "battery-swap",
      location: "Electronic City, Bangalore",
      lat: 12.8456, lng: 77.6603,
      price: 12,
      distance: 8.5,
    },
    {
      id: 3,
      name: "Whitefield Tech Park",
      type: "fast-charging",
      location: "Whitefield, Bangalore",
      lat: 12.9698, lng: 77.7500,
      price: 18,
      distance: 15.2,
    },
    {
      id: 4,
      name: "Indiranagar Central",
      type: "standard",
      location: "Indiranagar, Bangalore",
      lat: 12.9784, lng: 77.6408,
      price: 10,
      distance: 4.8,
    },
    {
      id: 5,
      name: "JP Nagar Station",
      type: "fast-charging",
      location: "JP Nagar, Bangalore",
      lat: 12.9082, lng: 77.5753,
      price: 14,
      distance: 3.2,
    },
    {
      id: 6,
      name: "Hebbal Flyover Point",
      type: "battery-swap",
      location: "Hebbal, Bangalore", 
      lat: 13.0357, lng: 77.5970,
      price: 11,
      distance: 12.1,
    },
    {
      id: 7,
      name: "Marathahalli Bridge",
      type: "fast-charging",
      location: "Marathahalli, Bangalore",
      lat: 12.9591, lng: 77.6974,
      price: 16,
      distance: 11.8,
    },
    {
      id: 8,
      name: "Jayanagar Shopping Hub",
      type: "standard",
      location: "Jayanagar, Bangalore",
      lat: 12.9254, lng: 77.5832,
      price: 9,
      distance: 2.8,
    },
    {
      id: 9,
      name: "Banashankari Terminal",
      type: "fast-charging", 
      location: "Banashankari, Bangalore",
      lat: 12.9250, lng: 77.5514,
      price: 13,
      distance: 5.1,
    },
    {
      id: 10,
      name: "Bellandur Lake View",
      type: "battery-swap",
      location: "Bellandur, Bangalore",
      lat: 12.9698, lng: 77.6750,
      price: 12,
      distance: 9.4,
    },
    {
      id: 11,
      name: "MG Road Premium",
      type: "fast-charging",
      location: "MG Road, Bangalore",
      lat: 12.9759, lng: 77.6063,
      price: 20,
      distance: 1.2,
    },
    {
      id: 12,
      name: "HSR Layout Corner",
      type: "standard",
      location: "HSR Layout, Bangalore",
      lat: 12.9116, lng: 77.6498,
      price: 11,
      distance: 6.3,
    }
  ];

  // Initialize hybrid ML predictor
  useEffect(() => {
    console.log('🚀 Initializing hybrid ML predictor...');
    setIsModelReady(true);
    console.log('✅ Hybrid ML predictor ready!');
  }, []);

  // Optimized time simulation with better performance
  useEffect(() => {
    if (!isSimulating) return;
    
    const interval = setInterval(() => {
      setCurrentTime(prev => {
        const newTime = new Date(prev);
        newTime.setMinutes(newTime.getMinutes() + simulationSpeed);
        return newTime;
      });
    }, 2000); // Slower updates for better performance

    return () => clearInterval(interval);
  }, [isSimulating, simulationSpeed]);

  // Memoized prediction function using hybrid ML
  const getPredictionData = useCallback((stationId: number) => {
    return hybridMLPredictor.predict(stationId, currentTime);
  }, [currentTime]);

  // Memoized heat color function
  const getHeatColor = useCallback((stationId: number) => {
    const prediction = getPredictionData(stationId);
    const usage = prediction.predictedUsage;
    
    if (usage >= 0.95) return '#7f1d1d'; // Very dark red
    if (usage >= 0.8) return '#dc2626';  // Dark red
    if (usage >= 0.7) return '#ef4444';  // Red
    if (usage >= 0.6) return '#f97316';  // Orange
    if (usage >= 0.5) return '#f59e0b';  // Amber
    if (usage >= 0.4) return '#eab308';  // Yellow
    if (usage >= 0.3) return '#84cc16';  // Lime
    if (usage >= 0.2) return '#22c55e';  // Green
    return '#16a34a'; // Dark green
  }, [getPredictionData]);

  // Enhanced station selection with navigation support
  const handleStationSelect = (station: any) => {
    setSelectedStation(station);
    console.log('🎯 Station selected:', station.name);
  };

  // Filter and sort stations by availability (highest availability first)
  const filteredStations = stationDisplayData
    .filter(station => {
      const matchesFilter = filterType === "all" || station.type === filterType;
      const matchesSearch = station.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          station.location.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => {
      // Sort by availability (descending) - most available first
      const predictionA = getPredictionData(a.id);
      const predictionB = getPredictionData(b.id);
      
      // Primary sort: availability (higher first)
      if (predictionB.availability !== predictionA.availability) {
        return predictionB.availability - predictionA.availability;
      }
      
      // Secondary sort: wait time (lower first)
      if (predictionA.waitTime !== predictionB.waitTime) {
        return predictionA.waitTime - predictionB.waitTime;
      }
      
      // Tertiary sort: distance (closer first)
      return a.distance - b.distance;
    });

  // Debug logging
  console.log('🔍 Current filter type:', filterType);
  console.log('📊 Total stations:', stationDisplayData.length);
  console.log('🎯 Filtered stations:', filteredStations.length);
  console.log('📋 Station types available:', [...new Set(stationDisplayData.map(s => s.type))]);

  return (
    <section className="py-8 min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            🧠 Smart Bangalore EV Map
          </h2>
          <p className="text-gray-600 text-lg">
            Hybrid ML prediction system with real-time optimization and intelligent navigation
          </p>
        </div>

        <MLStatusPanel isTraining={false} trainingProgress={1} />

        {/* Filter Buttons */}
        <div className="mb-6">
          <div className="flex items-center gap-4 p-4 bg-white/70 backdrop-blur-sm rounded-lg border-0">
            <h3 className="text-lg font-semibold text-gray-900">Smart Prediction Map</h3>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  console.log('All button clicked');
                  setFilterType("all");
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === "all"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                All
              </button>
              <button
                onClick={() => {
                  console.log('Fast button clicked');
                  setFilterType("fast-charging");
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                  filterType === "fast-charging"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                <Zap className="w-4 h-4" />
                Fast
              </button>
              <button
                onClick={() => {
                  console.log('Swap button clicked');
                  setFilterType("battery-swap");
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterType === "battery-swap"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Swap
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <ControlPanel 
            currentTime={currentTime}
            isSimulating={isSimulating}
            simulationSpeed={simulationSpeed}
            isModelReady={isModelReady}
            onToggleSimulation={() => setIsSimulating(!isSimulating)}
            onSpeedChange={setSimulationSpeed}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <MapContainer
              stations={filteredStations}
              selectedStation={selectedStation}
              onStationSelect={handleStationSelect}
              filterType={filterType}
              isModelReady={isModelReady}
              currentTime={currentTime}
              getPredictionData={getPredictionData}
              getHeatColor={getHeatColor}
            />
          </div>

          <StationList
            stations={filteredStations}
            selectedStation={selectedStation}
            onStationSelect={handleStationSelect}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            getPredictionData={getPredictionData}
            isModelReady={isModelReady}
          />
        </div>
      </div>
    </section>
  );
};

export default BangaloreStationMap;
