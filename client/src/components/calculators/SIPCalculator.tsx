import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface SIPResult {
  totalInvested: number;
  estimatedReturns: number;
  finalValue: number;
}

export default function SIPCalculator() {
  const [monthlyInvestment, setMonthlyInvestment] = useState<string>('5000');
  const [returnRate, setReturnRate] = useState<string>('12');
  const [period, setPeriod] = useState<string>('10');
  const [result, setResult] = useState<SIPResult | null>(null);

  const calculateSIP = () => {
    const P = parseFloat(monthlyInvestment);
    const r = parseFloat(returnRate) / 100 / 12; // Monthly return rate
    const n = parseFloat(period) * 12; // Total months

    if (P <= 0 || r <= 0 || n <= 0) {
      alert('Please enter valid positive numbers');
      return;
    }

    // SIP formula: M = P × ({[1 + r]^n - 1} / r) × (1 + r)
    const finalValue = P * (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
    const totalInvested = P * n;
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
          <CardTitle className="text-2xl font-bold text-blue-600">SIP Calculator</CardTitle>
          <p className="text-gray-600">Calculate your Systematic Investment Plan returns</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="monthly-investment">Monthly Investment (₹)</Label>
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
          </div>
          
          <Button 
            onClick={calculateSIP}
            className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
          >
            Calculate SIP Corpus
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