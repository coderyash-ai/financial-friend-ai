import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  TrendingUp, 
  Calendar, 
  CreditCard, 
  Target,
  MessageCircle,
  Calculator,
  BarChart3,
  PiggyBank
} from 'lucide-react';

interface DesktopSidebarProps {
  selectedCalculator: string;
  onCalculatorSelect: (calculator: string) => void;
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

const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  selectedCalculator,
  onCalculatorSelect
}) => {
  const [expandedGroups, setExpandedGroups] = useState<string[]>(['investment', 'planning', 'loan', 'goal-planning']);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  return (
    <div className="w-72 h-full bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <Calculator className="w-6 h-6 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-800">Financial Calculators</h2>
        </div>
      </div>

      {/* AI Chat Item */}
      <div className="p-4 border-b border-gray-200">
        <button
          onClick={() => onCalculatorSelect('ai-chat')}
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
                    onClick={() => onCalculatorSelect(item.id)}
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
};

export default DesktopSidebar;