import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface StepUpSIPResult {
  totalInvested: number;
  estimatedReturns: number;
  finalValue: number;
}

export default function StepUpSIPCalculator() {
  const [monthlyInvestment, setMonthlyInvestment] = useState<string>('5000');
  const [returnRate, setReturnRate] = useState<string>('12');
  const [period, setPeriod] = useState<string>('10');
  const [stepUpRate, setStepUpRate] = useState<string>('10');
  const [result, setResult] = useState<StepUpSIPResult | null>(null);

  const calculateStepUpSIP = () => {
    const P = parseFloat(monthlyInvestment);
    const r = parseFloat(returnRate) / 100 / 12; // Monthly return rate
    const n = parseFloat(period) * 12; // Total months
    const stepUp = parseFloat(stepUpRate) / 100; // Annual step-up rate

    if (P <= 0 || r <= 0 || n <= 0 || stepUp < 0) {
      alert('Please enter valid positive numbers');
      return;
    }

    let totalInvested = 0;
    let finalValue = 0;
    let currentSIP = P;

    for (let year = 1; year <= parseFloat(period); year++) {
      const yearlyInvestment = currentSIP * 12;
      totalInvested += yearlyInvestment;
      
      // Calculate future value for this year's SIP
      const remainingYears = parseFloat(period) - year + 1;
      const yearFV = currentSIP * (((Math.pow(1 + r, remainingYears * 12) - 1) / r) * (1 + r));
      finalValue += yearFV;
      
      // Step up SIP for next year
      currentSIP = currentSIP * (1 + stepUp);
    }

    const estimatedReturns = finalValue - totalInvested;

    setResult({
      totalInvested,
      estimatedReturns,
      finalValue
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
    { name: 'Total Invested', value: result.totalInvested, color: '#3b82f6' },
    { name: 'Estimated Returns', value: result.estimatedReturns, color: '#10b981' }
  ] : [];

  const COLORS = ['#3b82f6', '#10b981'];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-purple-600">Step-Up SIP Calculator</CardTitle>
          <p className="text-gray-600">Calculate returns with annual SIP increases</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <Label htmlFor="monthly-investment">Initial Monthly Investment (₹)</Label>
              <Input
                id="monthly-investment"
                type="number"
                value={monthlyInvestment}
                onChange={(e) => setMonthlyInvestment(e.target.value)}
                placeholder="5000"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="return-rate">Expected Return Rate (% p.a.)</Label>
              <Input
                id="return-rate"
                type="number"
                value={returnRate}
                onChange={(e) => setReturnRate(e.target.value)}
                placeholder="12"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="period">Investment Period (Years)</Label>
              <Input
                id="period"
                type="number"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="10"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="step-up-rate">Annual Step-Up Rate (%)</Label>
              <Input
                id="step-up-rate"
                type="number"
                value={stepUpRate}
                onChange={(e) => setStepUpRate(e.target.value)}
                placeholder="10"
                className="text-lg"
              />
            </div>
          </div>
          
          <Button 
            onClick={calculateStepUpSIP}
            className="w-full mt-6 bg-purple-600 hover:bg-purple-700 text-white py-3 text-lg"
          >
            Calculate StepUp Corpus
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-green-600">Investment Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="font-medium text-blue-700">Total Invested</span>
                  <span className="font-bold text-blue-700 text-lg">{formatCurrency(result.totalInvested)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="font-medium text-green-700">Estimated Returns</span>
                  <span className="font-bold text-green-700 text-lg">{formatCurrency(result.estimatedReturns)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="font-medium text-purple-700">Final Value</span>
                  <span className="font-bold text-purple-700 text-xl">{formatCurrency(result.finalValue)}</span>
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
        </div>
      )}
    </div>
  );
}