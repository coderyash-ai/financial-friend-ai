import { useState } from "react";
import { Button } from "@/components/ui/button";
import ChatBox from "@/components/ChatBox";
import BottomTabBar from "@/components/BottomTabBar";
import DesktopSidebar from "@/components/DesktopSidebar";
import SIPCalculator from "@/components/calculators/SIPCalculator";
import StepUpSIPCalculator from "@/components/calculators/StepUpSIPCalculator";
import SWPCalculator from "@/components/calculators/SWPCalculator";
import RetirementCalculator from "@/components/calculators/RetirementCalculator";
import EMICalculator from "@/components/calculators/EMICalculator";
import GoalPlanningCalculator from "@/components/calculators/GoalPlanningCalculator";
import { useNavigate } from "react-router-dom";
import { LogOut, Calculator } from "lucide-react";
import { authService } from "../firebase";

type CalculatorType = 'ai-chat' | 'sip' | 'stepup-sip' | 'swp' | 'retirement' | 'emi' | 'child-education' | 'marriage' | 'home' | 'car' | 'wealth';

export default function Home() {
  const navigate = useNavigate();
  const [selectedCalculator, setSelectedCalculator] = useState<string>('ai-chat');

  const handleLogout = async () => {
    try {
      authService.logout();
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
      authService.logout();
      navigate("/");
    }
  };

  const renderMainContent = () => {
    switch (selectedCalculator) {
      case 'sip':
        return <SIPCalculator />;
      case 'stepup-sip':
        return <StepUpSIPCalculator />;
      case 'swp':
        return <SWPCalculator />;
      case 'retirement':
        return <RetirementCalculator />;
      case 'emi':
        return <EMICalculator />;
      case 'wealth':
        return <GoalPlanningCalculator goalType="wealth-creation" />;
      case 'child-education':
        return <GoalPlanningCalculator goalType="child-education" />;
      case 'marriage':
        return <GoalPlanningCalculator goalType="marriage" />;
      case 'home':
        return <GoalPlanningCalculator goalType="home" />;
      case 'car':
        return <GoalPlanningCalculator goalType="car" />;
      case 'ai-chat':
      default:
        return (
          <div style={{backgroundColor: '#FFD8C8'}} className="h-full">
            <ChatBox />
          </div>
        );
    }
  };

  return (
    <div className="h-screen bg-white">
      {/* Desktop Layout */}
      <div className="hidden lg:flex h-full">
        {/* Desktop Sidebar */}
        <DesktopSidebar
          selectedCalculator={selectedCalculator}
          onCalculatorSelect={setSelectedCalculator}
        />
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Top Bar */}
          <div className="border-b border-gray-200 bg-white px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#FFD8C8] rounded-full flex items-center justify-center">
                <Calculator size={16} className="text-gray-700" />
              </div>
              <span className="text-lg font-semibold text-gray-900">Financial Friend AI</span>
            </div>
            
            <Button 
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto">
            {renderMainContent()}
          </div>

          {/* Footer - only show when in chat mode */}
          {(selectedCalculator === 'ai-chat') && (
            <footer className="border-t border-gray-200 bg-white px-6 py-2">
              <div className="text-center text-xs text-gray-500">
                <p>
                  © 2024 Financial Friend. All rights reserved. | 
                  <a href="/privacy-policy" className="hover:text-gray-700 ml-1">Privacy Policy</a> | 
                  <a href="/terms-of-service" className="hover:text-gray-700 ml-1">Terms of Service</a>
                </p>
                <p>Contact: info@financialfriend.in | +91 9981998013</p>
              </div>
            </footer>
          )}
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden h-screen flex flex-col">
        {/* Top Bar */}
        <div className="border-b border-gray-200 bg-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#FFD8C8] rounded-full flex items-center justify-center">
              <Calculator size={16} className="text-gray-700" />
            </div>
            <span className="text-lg font-semibold text-gray-900">Financial Friend AI</span>
          </div>
          
          <Button 
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-900 p-2"
            title="Sign Out"
          >
            <LogOut size={18} />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto pb-16">
          {renderMainContent()}
        </div>

        {/* Bottom Tab Bar - Mobile Only */}
        <BottomTabBar
          selectedCalculator={selectedCalculator}
          onCalculatorSelect={setSelectedCalculator}
        />
      </div>
    </div>
  );
}
