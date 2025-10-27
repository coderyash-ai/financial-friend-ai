import React, { useState } from 'react';
import { 
  MessageCircle, 
  TrendingUp, 
  Calculator, 
  Target, 
  Calendar,
  Menu,
  X,
  BarChart3,
  PiggyBank,
  CreditCard,
  GraduationCap,
  Heart,
  Home,
  Car,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomTabBarProps {
  selectedCalculator: string;
  onCalculatorSelect: (calculator: string) => void;
}

interface Tab {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
}

interface AppMenuItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  category: string;
}

const primaryTabs: Tab[] = [
  {
    id: 'ai-chat',
    name: 'AI Chat',
    icon: <MessageCircle className="w-5 h-5" />,
    color: 'text-blue-600'
  },
  {
    id: 'sip',
    name: 'SIP',
    icon: <TrendingUp className="w-5 h-5" />,
    color: 'text-green-600'
  },
  {
    id: 'emi',
    name: 'EMI',
    icon: <Calculator className="w-5 h-5" />,
    color: 'text-purple-600'
  },
  {
    id: 'retirement',
    name: 'Retirement',
    icon: <Calendar className="w-5 h-5" />,
    color: 'text-orange-600'
  }
];

const allApps: AppMenuItem[] = [
  // Investment Category
  { id: 'sip', name: 'SIP Calculator', icon: <BarChart3 className="w-6 h-6" />, category: 'Investment' },
  { id: 'stepup-sip', name: 'Step-Up SIP', icon: <TrendingUp className="w-6 h-6" />, category: 'Investment' },
  { id: 'swp', name: 'SWP Calculator', icon: <PiggyBank className="w-6 h-6" />, category: 'Investment' },
  
  // Planning Category
  { id: 'retirement', name: 'Retirement', icon: <Calendar className="w-6 h-6" />, category: 'Planning' },
  
  // Loan Category
  { id: 'emi', name: 'EMI Calculator', icon: <CreditCard className="w-6 h-6" />, category: 'Loan' },
  
  // Goal Planning Category
  { id: 'child-education', name: 'Child Education', icon: <GraduationCap className="w-6 h-6" />, category: 'Goal Planning' },
  { id: 'marriage', name: 'Marriage Planning', icon: <Heart className="w-6 h-6" />, category: 'Goal Planning' },
  { id: 'home', name: 'Home Planning', icon: <Home className="w-6 h-6" />, category: 'Goal Planning' },
  { id: 'car', name: 'Car Planning', icon: <Car className="w-6 h-6" />, category: 'Goal Planning' },
  { id: 'wealth', name: 'Wealth Creation', icon: <Target className="w-6 h-6" />, category: 'Goal Planning' },
];

const BottomTabBar: React.FC<BottomTabBarProps> = ({
  selectedCalculator,
  onCalculatorSelect
}) => {
  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);

  const toggleAppsMenu = () => {
    setIsAppsMenuOpen(!isAppsMenuOpen);
  };

  const handleAppSelect = (appId: string) => {
    onCalculatorSelect(appId);
    setIsAppsMenuOpen(false);
  };

  const groupedApps = allApps.reduce((acc, app) => {
    if (!acc[app.category]) {
      acc[app.category] = [];
    }
    acc[app.category].push(app);
    return acc;
  }, {} as Record<string, AppMenuItem[]>);

  const isTabActive = (tabId: string) => selectedCalculator === tabId;

  return (
    <>
      {/* Apps Menu Overlay */}
      {isAppsMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={toggleAppsMenu}
          />
          
          {/* Menu Content */}
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl transform transition-transform duration-300 ease-out">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">All Calculators</h2>
              <button
                onClick={toggleAppsMenu}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            {/* AI Chat Option */}
            <div className="p-4 border-b border-gray-100">
              <button
                onClick={() => handleAppSelect('ai-chat')}
                className={cn(
                  "w-full flex items-center space-x-4 p-4 rounded-xl transition-all duration-200",
                  selectedCalculator === 'ai-chat'
                    ? 'bg-blue-50 border-2 border-blue-200'
                    : 'hover:bg-gray-50 border-2 border-transparent'
                )}
              >
                <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl">
                  <MessageCircle className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-medium text-gray-900">AI Chat</h3>
                  <p className="text-sm text-gray-500">Get personalized financial advice</p>
                </div>
              </button>
            </div>

            {/* Apps Grid by Category */}
            <div className="max-h-96 overflow-y-auto p-4">
              {Object.entries(groupedApps).map(([category, apps]) => (
                <div key={category} className="mb-6">
                  <h3 className="text-sm font-medium text-gray-500 mb-3 px-2">{category}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {apps.map((app) => (
                      <button
                        key={app.id}
                        onClick={() => handleAppSelect(app.id)}
                        className={cn(
                          "flex flex-col items-center p-4 rounded-xl transition-all duration-200 text-center",
                          selectedCalculator === app.id
                            ? 'bg-blue-50 border-2 border-blue-200'
                            : 'hover:bg-gray-50 border-2 border-transparent'
                        )}
                      >
                        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl mb-2">
                          {app.icon}
                        </div>
                        <span className="text-sm font-medium text-gray-700">{app.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Tab Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 z-40 lg:hidden">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {/* Primary Tabs */}
          {primaryTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onCalculatorSelect(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center px-3 py-2 rounded-xl min-w-0 flex-1 transition-all duration-200",
                isTabActive(tab.id)
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              )}
            >
              <div className={cn(
                "mb-1 transition-colors duration-200",
                isTabActive(tab.id) ? tab.color : ''
              )}>
                {tab.icon}
              </div>
              <span className="text-xs font-medium truncate w-full text-center">
                {tab.name}
              </span>
            </button>
          ))}

          {/* Apps Menu Button */}
          <button
            onClick={toggleAppsMenu}
            className={cn(
              "flex flex-col items-center justify-center px-3 py-2 rounded-xl min-w-0 flex-1 transition-all duration-200",
              isAppsMenuOpen
                ? 'bg-gray-100 text-gray-700'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            )}
          >
            <div className="mb-1">
              <div className="grid grid-cols-3 gap-0.5 w-5 h-5">
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 h-1 bg-current rounded-full"
                  />
                ))}
              </div>
            </div>
            <span className="text-xs font-medium">Menu</span>
          </button>
        </div>
      </div>


    </>
  );
};

export default BottomTabBar;