
import { useState } from "react";
import { Zap, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import HomePage from "@/components/HomePage";
import SimpleEVSelection from "@/components/SimpleEVSelection";
import SimpleDashboard from "@/components/SimpleDashboard";
import BangaloreRoutePlanner from "@/components/BangaloreRoutePlanner";
import BangaloreStationMap from "@/components/BangaloreStationMap";
import MobileNavigation from "@/components/MobileNavigation";
import AdminDashboard from "@/components/AdminDashboard";

const AppContent = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [currentStep, setCurrentStep] = useState("home");
  const [vehicleData, setVehicleData] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  const handleEVSelection = (evData: any) => {
    setVehicleData(evData);
    setCurrentStep("dashboard");
  };

  const handleLogout = () => {
    logout();
    setCurrentStep("home");
    setVehicleData(null);
    setActiveTab("dashboard");
  };

  // Show home page if not authenticated
  if (!isAuthenticated) {
    return <HomePage />;
  }

  // Show admin dashboard if user is admin
  if (user?.email === "admin@admin.com") {
    return <AdminDashboard />;
  }

  // Show EV selection if authenticated but no vehicle selected
  if (currentStep === "home" || !vehicleData) {
    return <SimpleEVSelection onComplete={handleEVSelection} />;
  }

  // Show dashboard with tabs
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50">
      {/* Header with navigation */}
      <header className="bg-white/80 backdrop-blur-md border-b border-green-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                ChargeSmart Bangalore
              </h1>
              {vehicleData && (
                <Badge variant="outline" className="ml-2">
                  {vehicleData.model}
                </Badge>
              )}
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-6">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === "dashboard"
                    ? "bg-green-100 text-green-700 font-medium"
                    : "text-gray-600 hover:text-green-600"
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab("map")}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === "map"
                    ? "bg-green-100 text-green-700 font-medium"
                    : "text-gray-600 hover:text-green-600"
                }`}
              >
                Bangalore Live Map
              </button>
              <button
                onClick={() => setActiveTab("routing")}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === "routing"
                    ? "bg-green-100 text-green-700 font-medium"
                    : "text-gray-600 hover:text-green-600"
                }`}
              >
                AI Route Planner
              </button>
            </nav>

            {/* Mobile Navigation */}
            <div className="md:hidden">
              <MobileNavigation activeTab={activeTab} onTabChange={setActiveTab} />
            </div>
            
            {/* User section */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
                <span className="text-gray-700 font-medium">{user?.username}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {activeTab === "dashboard" && <SimpleDashboard vehicleData={vehicleData} />}
        {activeTab === "map" && <BangaloreStationMap />}
        {activeTab === "routing" && <BangaloreRoutePlanner />}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">ChargeSmart Bangalore</span>
            </div>
            <p className="text-gray-400">
              AI-powered EV charging optimization for Bangalore's electric future.
            </p>
            <p className="text-gray-500 text-sm mt-4">
              &copy; 2024 ChargeSmart. Powering Bangalore's EV Revolution.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

const Index = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default Index;
