import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

interface GoalResult {
  futureGoalAmount: number;
  monthlySIP: number;
  totalInvestment: number;
  totalReturns: number;
}

interface GoalPlanningProps {
  goalType: 'child-education' | 'marriage' | 'home' | 'car' | 'wealth-creation';
}

export default function GoalPlanningCalculator({ goalType }: GoalPlanningProps) {
  const [goalAmount, setGoalAmount] = useState<string>('2000000');
  const [timeHorizon, setTimeHorizon] = useState<string>('10');
  const [inflationRate, setInflationRate] = useState<string>('6');
  const [expectedReturn, setExpectedReturn] = useState<string>('12');
  const [result, setResult] = useState<GoalResult | null>(null);

  const getGoalInfo = () => {
    const goalMap = {
      'child-education': { title: 'Child Education Planning', color: 'text-blue-600', bgColor: 'bg-blue-600' },
      'marriage': { title: 'Marriage Planning', color: 'text-pink-600', bgColor: 'bg-pink-600' },
      'home': { title: 'Home Purchase Planning', color: 'text-green-600', bgColor: 'bg-green-600' },
      'car': { title: 'Car Purchase Planning', color: 'text-orange-600', bgColor: 'bg-orange-600' },
      'wealth-creation': { title: 'Wealth Creation Goal', color: 'text-purple-600', bgColor: 'bg-purple-600' }
    };
    return goalMap[goalType] || goalMap['wealth-creation'];
  };

  const calculateGoal = () => {
    const goal = parseFloat(goalAmount);
    const years = parseFloat(timeHorizon);
    const inflation = parseFloat(inflationRate) / 100;
    const returns = parseFloat(expectedReturn) / 100;

    if (goal <= 0 || years <= 0 || inflation < 0 || returns <= 0) {
      alert('Please enter valid positive numbers');
      return;
    }

    // Future value of goal considering inflation
    const futureGoalAmount = goal * Math.pow(1 + inflation, years);
    
    // Monthly SIP required
    const monthlyReturn = returns / 12;
    const totalMonths = years * 12;
    const monthlySIP = futureGoalAmount / 
      (((Math.pow(1 + monthlyReturn, totalMonths) - 1) / monthlyReturn) * (1 + monthlyReturn));

    const totalInvestment = monthlySIP * totalMonths;
    const totalReturns = futureGoalAmount - totalInvestment;

    setResult({
      futureGoalAmount,
      monthlySIP,
      totalInvestment,
      totalReturns
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const chartData = result ? [
    { name: 'Total Investment', value: result.totalInvestment, color: '#3b82f6' },
    { name: 'Expected Returns', value: result.totalReturns, color: '#10b981' }
  ] : [];

  // Create year-wise projection data
  const projectionData = result ? Array.from({ length: parseInt(timeHorizon) + 1 }, (_, i) => {
    const year = i;
    const invested = result.monthlySIP * 12 * year;
    const value = year === 0 ? 0 : result.monthlySIP * 
      (((Math.pow(1 + parseFloat(expectedReturn) / 100 / 12, year * 12) - 1) / 
      (parseFloat(expectedReturn) / 100 / 12)) * (1 + parseFloat(expectedReturn) / 100 / 12));
    return { year, invested, value };
  }) : [];

  const COLORS = ['#3b82f6', '#10b981'];
  const goalInfo = getGoalInfo();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className={`text-2xl font-bold ${goalInfo.color}`}>
            {goalInfo.title}
          </CardTitle>
          <p className="text-gray-600">Plan your financial goal with inflation-adjusted calculations</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <Label htmlFor="goal-amount">Goal Amount (Today's Value) (₹)</Label>
              <Input
                id="goal-amount"
                type="number"
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
                placeholder="2000000"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time-horizon">Time Horizon (Years)</Label>
              <Input
                id="time-horizon"
                type="number"
                value={timeHorizon}
                onChange={(e) => setTimeHorizon(e.target.value)}
                placeholder="10"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inflation-rate">Inflation Rate (% p.a.)</Label>
              <Input
                id="inflation-rate"
                type="number"
                value={inflationRate}
                onChange={(e) => setInflationRate(e.target.value)}
                placeholder="6"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expected-return">Expected Return (% p.a.)</Label>
              <Input
                id="expected-return"
                type="number"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(e.target.value)}
                placeholder="12"
                className="text-lg"
              />
            </div>
          </div>
          
          <Button 
            onClick={calculateGoal}
            className={`w-full mt-6 ${goalInfo.bgColor} hover:opacity-90 text-white py-3 text-lg`}
          >
            Calculate Goal Planning
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-green-600">Goal Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="font-medium text-blue-700">Current Goal Value</span>
                  <span className="font-bold text-blue-700 text-lg">{formatCurrency(parseFloat(goalAmount))}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="font-medium text-red-700">Future Goal Value</span>
                  <span className="font-bold text-red-700 text-lg">{formatCurrency(result.futureGoalAmount)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="font-medium text-green-700">Monthly SIP Required</span>
                  <span className="font-bold text-green-700 text-xl">{formatCurrency(result.monthlySIP)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="font-medium text-purple-700">Total Investment</span>
                  <span className="font-bold text-purple-700 text-lg">{formatCurrency(result.totalInvestment)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-gray-700">Investment Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-xl text-gray-700">Goal Projection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={projectionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`} />
                    <Tooltip formatter={(value) => [formatCurrency(Number(value)), '']} />
                    <Legend />
                    <Line type="monotone" dataKey="invested" stroke="#3b82f6" name="Amount Invested" />
                    <Line type="monotone" dataKey="value" stroke="#10b981" name="Investment Value" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}