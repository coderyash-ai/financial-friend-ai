import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  TrendingUp, 
  Calendar, 
  CreditCard, 
  Target,
  Menu,
  X,
  MessageCircle,
  Calculator,
  BarChart3,
  PiggyBank
} from 'lucide-react';

interface ResponsiveSidebarProps {
  selectedCalculator: string;
  onCalculatorSelect: (calculator: string) => void;
  isSidebarVisible: boolean;
  onToggleSidebar: () => void;
}

interface CalculatorGroup {
  id: string;
  title: string;
  icon: React.ReactNode;
  items: {
    id: string;
    name: string;
    icon: React.ReactNode;
  }[];
}

const calculatorGroups: CalculatorGroup[] = [
  {
    id: 'investment',
    title: 'Investment',
    icon: <TrendingUp className="w-4 h-4" />,
    items: [
      { id: 'sip', name: 'SIP Calculator', icon: <BarChart3 className="w-4 h-4" /> },
      { id: 'stepup-sip', name: 'Step-Up SIP Calculator', icon: <TrendingUp className="w-4 h-4" /> },
      { id: 'swp', name: 'SWP Calculator', icon: <PiggyBank className="w-4 h-4" /> },
    ]
  },
  {
    id: 'planning',
    title: 'Planning',
    icon: <Calendar className="w-4 h-4" />,
    items: [
      { id: 'retirement', name: 'Retirement Calculator', icon: <Calendar className="w-4 h-4" /> },
    ]
  },
  {
    id: 'loan',
    title: 'Loan',
    icon: <CreditCard className="w-4 h-4" />,
    items: [
      { id: 'emi', name: 'EMI Calculator', icon: <CreditCard className="w-4 h-4" /> },
    ]
  },
  {
    id: 'goal-planning',
    title: 'Goal Planning',
    icon: <Target className="w-4 h-4" />,
    items: [
      { id: 'child-education', name: 'Child Education', icon: <Target className="w-4 h-4" /> },
      { id: 'marriage', name: 'Marriage Planning', icon: <Target className="w-4 h-4" /> },
      { id: 'home', name: 'Home Planning', icon: <Target className="w-4 h-4" /> },
      { id: 'car', name: 'Car Planning', icon: <Target className="w-4 h-4" /> },
      { id: 'wealth', name: 'Wealth Creation', icon: <Target className="w-4 h-4" /> },
    ]
  }
];

const ResponsiveSidebar: React.FC<ResponsiveSidebarProps> = ({
  selectedCalculator,
  onCalculatorSelect,
  isSidebarVisible,
  onToggleSidebar
}) => {
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['investment', 'planning', 'loan', 'goal-planning']);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleCalculatorSelect = (calculatorId: string) => {
    onCalculatorSelect(calculatorId);
    // Close mobile sidebar when item is selected
    setIsMobileSidebarOpen(false);
  };

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Calculator className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">Financial Calculators</h2>
          </div>
          {/* Close button for mobile */}
          <button
            onClick={toggleMobileSidebar}
            className="lg:hidden p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* AI Chat Item */}
      <div className="p-4 border-b border-gray-200">
        <button
          onClick={() => handleCalculatorSelect('ai-chat')}
          className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors duration-200 min-h-[48px] ${
            selectedCalculator === 'ai-chat'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'text-gray-700 hover:bg-gray-50'
          }`}
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">AI Chat</span>
        </button>
      </div>

      {/* Calculator Groups */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {calculatorGroups.map((group) => (
          <div key={group.id} className="space-y-1">
            {/* Group Header */}
            <button
              onClick={() => toggleGroup(group.id)}
              className="w-full flex items-center justify-between p-3 rounded-lg text-left hover:bg-gray-50 transition-colors duration-200 min-h-[48px] focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-expanded={expandedGroups.includes(group.id)}
            >
              <div className="flex items-center space-x-3">
                {group.icon}
                <span className="text-sm font-medium text-gray-700">{group.title}</span>
              </div>
              {expandedGroups.includes(group.id) ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </button>

            {/* Group Items */}
            {expandedGroups.includes(group.id) && (
              <div className="ml-4 space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleCalculatorSelect(item.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors duration-200 min-h-[48px] focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      selectedCalculator === item.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                    }`}
                  >
                    {item.icon}
                    <span className="text-sm">{item.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Hamburger Menu Button */}
      <button
        onClick={toggleMobileSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md border border-gray-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        aria-label="Open sidebar menu"
      >
        <Menu className="w-6 h-6 text-gray-700" />
      </button>

      {/* Desktop Sidebar */}
      <div className={`hidden lg:block fixed left-0 top-0 h-full w-72 transition-transform duration-300 ease-in-out z-30 ${
        isSidebarVisible ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <SidebarContent />
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
            onClick={toggleMobileSidebar}
            aria-hidden="true"
          />
          
          {/* Sidebar */}
          <div className="relative flex flex-col w-80 max-w-xs bg-white shadow-xl transform transition-transform duration-300 ease-in-out">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Spacer for desktop layout */}
      <div className={`hidden lg:block transition-all duration-300 ease-in-out ${
        isSidebarVisible ? 'w-72' : 'w-0'
      }`} />
    </>
  );
};

export default ResponsiveSidebar;