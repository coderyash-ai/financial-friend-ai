import { useState } from 'react';
import { TrendingUp, Target, GraduationCap, Heart, Home, Car, DollarSign, Clock, Calculator, ChevronDown, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CalculatorType = 
  | 'chat'
  | 'sip'
  | 'stepup-sip'
  | 'swp'
  | 'retirement'
  | 'emi'
  | 'wealth-creation'
  | 'child-education'
  | 'marriage'
  | 'home'
  | 'car';

interface CalculatorSidebarProps {
  selectedCalculator: CalculatorType | null;
  onCalculatorSelect: (calculator: CalculatorType) => void;
}

const calculators = [
  {
    id: 'sip' as CalculatorType,
    name: 'SIP Calculator',
    icon: TrendingUp,
    category: 'Investment'
  },
  {
    id: 'stepup-sip' as CalculatorType,
    name: 'Step-Up SIP Calculator',
    icon: TrendingUp,
    category: 'Investment'
  },
  {
    id: 'swp' as CalculatorType,
    name: 'SWP Calculator',
    icon: DollarSign,
    category: 'Investment'
  },
  {
    id: 'retirement' as CalculatorType,
    name: 'Retirement Calculator',
    icon: Clock,
    category: 'Planning'
  },
  {
    id: 'emi' as CalculatorType,
    name: 'EMI Calculator',
    icon: Calculator,
    category: 'Loan'
  },
  {
    id: 'child-education' as CalculatorType,
    name: 'Child Education',
    icon: GraduationCap,
    category: 'Goal Planning'
  },
  {
    id: 'marriage' as CalculatorType,
    name: 'Marriage',
    icon: Heart,
    category: 'Goal Planning'
  },
  {
    id: 'home' as CalculatorType,
    name: 'Home',
    icon: Home,
    category: 'Goal Planning'
  },
  {
    id: 'car' as CalculatorType,
    name: 'Car',
    icon: Car,
    category: 'Goal Planning'
  },
  {
    id: 'wealth-creation' as CalculatorType,
    name: 'Wealth Creation Goal',
    icon: Target,
    category: 'Goal Planning'
  }
];

const categories = ['Investment', 'Planning', 'Loan', 'Goal Planning'];

export default function CalculatorSidebar({ 
  selectedCalculator, 
  onCalculatorSelect
}: CalculatorSidebarProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>('Investment');

  const toggleCategory = (category: string) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };

  return (
    <div className="w-64 h-full bg-gray-50 border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-medium text-gray-900">Financial Calculators</h2>
      </div>
      
      {/* Chat Option */}
      <div className="bg-white border-b border-gray-200">
        <button
          onClick={() => onCalculatorSelect('chat')}
          className={cn(
            "w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors text-sm",
            selectedCalculator === 'chat' || selectedCalculator === null ? "bg-gray-100 text-gray-900 font-medium" : "text-gray-600"
          )}
        >
          <MessageCircle size={16} className="text-gray-400" />
          <span>AI Chat</span>
        </button>
      </div>
      
      {/* Categories */}
      <div className="flex-1 overflow-y-auto">
        {categories.map((category) => {
          const categoryCalculators = calculators.filter(calc => calc.category === category);
          const isExpanded = expandedCategory === category;
          
          return (
            <div key={category}>
              <button
                onClick={() => toggleCategory(category)}
                className="w-full px-4 py-3 text-left hover:bg-gray-100 flex items-center justify-between text-sm font-medium text-gray-700 border-b border-gray-200"
              >
                <span>{category}</span>
                <ChevronDown 
                  size={16} 
                  className={cn(
                    "transform transition-transform duration-200 text-gray-400",
                    isExpanded ? "rotate-180" : ""
                  )}
                />
              </button>
              
              {isExpanded && (
                <div className="bg-white">
                  {categoryCalculators.map((calculator) => {
                    const Icon = calculator.icon;
                    const isSelected = selectedCalculator === calculator.id;
                    
                    return (
                      <button
                        key={calculator.id}
                        onClick={() => onCalculatorSelect(calculator.id)}
                        className={cn(
                          "w-full px-6 py-2.5 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors text-sm",
                          isSelected ? "bg-gray-100 text-gray-900 font-medium" : "text-gray-600"
                        )}
                      >
                        <Icon size={16} className="text-gray-400" />
                        <span>{calculator.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}