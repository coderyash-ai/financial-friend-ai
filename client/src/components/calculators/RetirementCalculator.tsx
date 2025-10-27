import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

// Financial Functions (Excel-like FV, PV, PMT)
const FV = (rate: number, nper: number, pmt: number, pv: number, type: number = 0): number => {
  if (rate === 0) return -(pv + pmt * nper);
  const pvfv = Math.pow(1 + rate, nper);
  return -(pv * pvfv + pmt * (1 + rate * type) * (pvfv - 1) / rate);
};

const PV = (rate: number, nper: number, pmt: number, fv: number = 0, type: number = 0): number => {
  if (rate === 0) return -(fv + pmt * nper);
  const pvfv = Math.pow(1 + rate, nper);
  return -(fv + pmt * (1 + rate * type) * (pvfv - 1) / rate) / pvfv;
};

const PMT = (rate: number, nper: number, pv: number, fv: number = 0, type: number = 0): number => {
  if (rate === 0) return -(pv + fv) / nper;
  const pvfv = Math.pow(1 + rate, nper);
  return -(fv + pv * pvfv) / ((1 + rate * type) * (pvfv - 1) / rate);
};

interface RetirementInput {
  currentAge: string;
  desiredRetirementAge: string;
  lifeExpectancy: string;
  currentMonthlyExpense: string;
  preRetirementROI: string;
  postRetirementROI: string;
  incrementalRate: string;
  currentSavings: string;
  currentMonthlySIP: string;
}

interface RetirementResult {
  expectedInflationRate: number;
  realRateOfReturn: number;
  yearsToRetirement: number;
  yearsInRetirement: number;
  inflatedMonthlyExpenseAtRetirement: number;
  annualExpenseAtRetirement: number;
  requiredRetirementCorpus: number;
  monthlyInvestmentNeededToReachCorpus: number;
  incrementalMonthlyInvestmentRequired: number;
}

export default function RetirementCalculator() {
  const [inputs, setInputs] = useState<RetirementInput>({
    currentAge: '30',
    desiredRetirementAge: '60',
    lifeExpectancy: '85',
    currentMonthlyExpense: '50000',
    preRetirementROI: '0.12',
    postRetirementROI: '0.08',
    incrementalRate: '0.10',
    currentSavings: '500000',
    currentMonthlySIP: '10000'
  });

  const [result, setResult] = useState<RetirementResult | null>(null);

  const updateInput = (field: keyof RetirementInput, value: string) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const calculateRetirement = () => {
    const currentAge = parseFloat(inputs.currentAge);
    const desiredRetirementAge = parseFloat(inputs.desiredRetirementAge);
    const lifeExpectancy = parseFloat(inputs.lifeExpectancy);
    const currentMonthlyExpense = parseFloat(inputs.currentMonthlyExpense);
    const preRetirementROI = parseFloat(inputs.preRetirementROI);
    const postRetirementROI = parseFloat(inputs.postRetirementROI);
    const incrementalRate = parseFloat(inputs.incrementalRate);
    const currentSavings = parseFloat(inputs.currentSavings);
    const currentMonthlySIP = parseFloat(inputs.currentMonthlySIP);

    // Validation
    if (!currentAge || !desiredRetirementAge || !lifeExpectancy || !currentMonthlyExpense ||
        !preRetirementROI || !postRetirementROI || !incrementalRate || 
        currentAge <= 0 || desiredRetirementAge <= currentAge || lifeExpectancy <= desiredRetirementAge ||
        currentMonthlyExpense <= 0 || preRetirementROI <= 0 || postRetirementROI <= 0) {
      alert('Please enter valid values. All amounts should be positive and ages should be logical.');
      return;
    }

    // Calculations using the provided formulas
    const expectedInflationRate = 0.06; // 6% default
    
    const realRateOfReturn = ((1 + postRetirementROI) / (1 + expectedInflationRate)) - 1;
    
    const yearsToRetirement = desiredRetirementAge - currentAge;
    const yearsInRetirement = lifeExpectancy - desiredRetirementAge;
    
    // FV(Expected_Inflation_Rate, Years_to_Retirement, 0, -Current_Monthly_Expense, 0)
    const inflatedMonthlyExpenseAtRetirement = FV(expectedInflationRate, yearsToRetirement, 0, -currentMonthlyExpense, 0);
    
    const annualExpenseAtRetirement = inflatedMonthlyExpenseAtRetirement * 12;
    
    // PV(Real_Rate_of_Return, Years_in_Retirement, -Annual_Expense_at_Retirement, 0, 0) - 
    // FV(Expected_Return_on_Investment_Pre_Retirement, Years_to_Retirement, -Current_Monthly_SIP * 12, -Current_Savings_for_Retirement, 0)
    const futureValueCurrentSavings = FV(preRetirementROI, yearsToRetirement, -currentMonthlySIP * 12, -currentSavings, 0);
    const presentValueRetirementCorpus = PV(realRateOfReturn, yearsInRetirement, -annualExpenseAtRetirement, 0, 0);
    const requiredRetirementCorpus = presentValueRetirementCorpus - futureValueCurrentSavings;
    
    // PMT(Expected_Return_on_Investment_Pre_Retirement / 12, Years_to_Retirement * 12, 0, -Required_Retirement_Corpus, 0)
    const monthlyInvestmentNeededToReachCorpus = PMT(preRetirementROI / 12, yearsToRetirement * 12, 0, -requiredRetirementCorpus, 0);
    
    // ((Required_Retirement_Corpus * (Expected_Return_on_Investment_Pre_Retirement - Incremental_Monthly_Investment_Required_Rate)) / 
    // ((1 + Expected_Return_on_Investment_Pre_Retirement)^Years_to_Retirement - (1 + Incremental_Monthly_Investment_Required_Rate)^Years_to_Retirement)) / 12
    const numerator = requiredRetirementCorpus * (preRetirementROI - incrementalRate);
    const denominator = (Math.pow(1 + preRetirementROI, yearsToRetirement) - Math.pow(1 + incrementalRate, yearsToRetirement));
    const incrementalMonthlyInvestmentRequired = (numerator / denominator) / 12;

    setResult({
      expectedInflationRate,
      realRateOfReturn,
      yearsToRetirement,
      yearsInRetirement,
      inflatedMonthlyExpenseAtRetirement,
      annualExpenseAtRetirement,
      requiredRetirementCorpus,
      monthlyInvestmentNeededToReachCorpus,
      incrementalMonthlyInvestmentRequired
    });
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.abs(amount));
  };

  const formatPercentage = (value: number): string => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0', '#ffb347', '#87ceeb', '#dda0dd'];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-orange-600">Comprehensive Retirement Calculator</CardTitle>
          <p className="text-gray-600">Plan your retirement with detailed calculations using 9 input parameters</p>
        </CardHeader>
        <CardContent>
          {/* Input Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div className="space-y-2">
              <Label>Current Age (Years)</Label>
              <Input
                type="number"
                value={inputs.currentAge}
                onChange={(e) => updateInput('currentAge', e.target.value)}
                placeholder="30"
                className="text-lg"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Desired Retirement Age (Years)</Label>
              <Input
                type="number"
                value={inputs.desiredRetirementAge}
                onChange={(e) => updateInput('desiredRetirementAge', e.target.value)}
                placeholder="60"
                className="text-lg"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Life Expectancy (Years)</Label>
              <Input
                type="number"
                value={inputs.lifeExpectancy}
                onChange={(e) => updateInput('lifeExpectancy', e.target.value)}
                placeholder="85"
                className="text-lg"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Current Monthly Expense (₹)</Label>
              <Input
                type="number"
                value={inputs.currentMonthlyExpense}
                onChange={(e) => updateInput('currentMonthlyExpense', e.target.value)}
                placeholder="50000"
                className="text-lg"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Expected ROI (Pre-Retirement)</Label>
              <Input
                type="number"
                step="0.01"
                value={inputs.preRetirementROI}
                onChange={(e) => updateInput('preRetirementROI', e.target.value)}
                placeholder="0.12"
                className="text-lg"
              />
              <p className="text-xs text-gray-500">Enter as decimal (e.g., 0.12 for 12%)</p>
            </div>
            
            <div className="space-y-2">
              <Label>Expected ROI (Post-Retirement)</Label>
              <Input
                type="number"
                step="0.01"
                value={inputs.postRetirementROI}
                onChange={(e) => updateInput('postRetirementROI', e.target.value)}
                placeholder="0.08"
                className="text-lg"
              />
              <p className="text-xs text-gray-500">Enter as decimal (e.g., 0.08 for 8%)</p>
            </div>
            
            <div className="space-y-2">
              <Label>Incremental Rate (Yearly)</Label>
              <Input
                type="number"
                step="0.01"
                value={inputs.incrementalRate}
                onChange={(e) => updateInput('incrementalRate', e.target.value)}
                placeholder="0.10"
                className="text-lg"
              />
              <p className="text-xs text-gray-500">Enter as decimal (e.g., 0.10 for 10%)</p>
            </div>
            
            <div className="space-y-2">
              <Label>Current Savings for Retirement (₹)</Label>
              <Input
                type="number"
                value={inputs.currentSavings}
                onChange={(e) => updateInput('currentSavings', e.target.value)}
                placeholder="500000"
                className="text-lg"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Current Monthly SIP (₹)</Label>
              <Input
                type="number"
                value={inputs.currentMonthlySIP}
                onChange={(e) => updateInput('currentMonthlySIP', e.target.value)}
                placeholder="10000"
                className="text-lg"
              />
            </div>
          </div>

          <Button 
            onClick={calculateRetirement} 
            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 text-lg"
          >
            Calculate Retirement Plan
          </Button>

          {/* Results Section */}
          {result && (
            <div className="mt-8 space-y-6">
              <h3 className="text-2xl font-bold text-gray-800">Retirement Calculation Results</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-l-blue-500">
                  <p className="text-sm text-gray-600">Expected Inflation Rate</p>
                  <p className="text-lg font-bold text-blue-600">{formatPercentage(result.expectedInflationRate)}</p>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg border-l-4 border-l-green-500">
                  <p className="text-sm text-gray-600">Real Rate of Return</p>
                  <p className="text-lg font-bold text-green-600">{formatPercentage(result.realRateOfReturn)}</p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-l-yellow-500">
                  <p className="text-sm text-gray-600">Years to Retirement</p>
                  <p className="text-lg font-bold text-yellow-600">{result.yearsToRetirement} years</p>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-600">Years in Retirement</p>
                  <p className="text-lg font-bold text-purple-600">{result.yearsInRetirement} years</p>
                </div>
                
                <div className="bg-indigo-50 p-4 rounded-lg border-l-4 border-l-indigo-500">
                  <p className="text-sm text-gray-600">Inflated Monthly Expense at Retirement</p>
                  <p className="text-lg font-bold text-indigo-600">{formatCurrency(result.inflatedMonthlyExpenseAtRetirement)}</p>
                </div>
                
                <div className="bg-cyan-50 p-4 rounded-lg border-l-4 border-l-cyan-500">
                  <p className="text-sm text-gray-600">Annual Expense at Retirement</p>
                  <p className="text-lg font-bold text-cyan-600">{formatCurrency(result.annualExpenseAtRetirement)}</p>
                </div>
                
                <div className="bg-red-50 p-4 rounded-lg border-l-4 border-l-red-500 md:col-span-2 lg:col-span-3">
                  <p className="text-sm text-gray-600">Required Retirement Corpus</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(result.requiredRetirementCorpus)}</p>
                </div>
                
                <div className="bg-orange-50 p-4 rounded-lg border-l-4 border-l-orange-500">
                  <p className="text-sm text-gray-600">Monthly Investment Needed to Reach Corpus</p>
                  <p className="text-lg font-bold text-orange-600">{formatCurrency(result.monthlyInvestmentNeededToReachCorpus)}</p>
                </div>
                
                <div className="bg-pink-50 p-4 rounded-lg border-l-4 border-l-pink-500">
                  <p className="text-sm text-gray-600">Incremental Monthly Investment Required</p>
                  <p className="text-lg font-bold text-pink-600">{formatCurrency(result.incrementalMonthlyInvestmentRequired)}</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Retirement Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={[
                        { name: 'Years to Retirement', value: result.yearsToRetirement },
                        { name: 'Years in Retirement', value: result.yearsInRetirement }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Expense Growth</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Current Monthly Expense', value: parseFloat(inputs.currentMonthlyExpense) },
                            { name: 'Future Monthly Expense', value: result.inflatedMonthlyExpenseAtRetirement }
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {COLORS.map((color, index) => (
                            <Cell key={`cell-${index}`} fill={color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}