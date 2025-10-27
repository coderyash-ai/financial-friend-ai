import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

interface SWPResult {
  totalInvestment: number;
  monthlyWithdrawal: number;
  expectedReturnRate: number;
  period: number;
  monthlyReturnRate: number;
  totalMonths: number;
  finalBalance: number;
  totalWithdrawn: number;
  canSustain: boolean;
  balanceAfterPeriod: number;
}

export default function SWPCalculator() {
  const [totalInvestment, setTotalInvestment] = useState<string>('2000000');
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState<string>('15000');
  const [expectedReturnRate, setExpectedReturnRate] = useState<string>('8');
  const [period, setPeriod] = useState<string>('20');
  const [result, setResult] = useState<SWPResult | null>(null);

  const calculateSWP = () => {
    const investment = parseFloat(totalInvestment);
    const withdrawal = parseFloat(monthlyWithdrawal);
    const returnRate = parseFloat(expectedReturnRate);
    const periodYears = parseFloat(period);

    if (investment <= 0 || withdrawal <= 0 || returnRate < 0 || periodYears <= 0) {
      alert('Please enter valid positive numbers');
      return;
    }

    // Calculate monthly return rate
    const monthlyReturnRate = Math.pow(1 + returnRate / 100, 1 / 12) - 1;
    
    // Calculate total number of months
    const totalMonths = periodYears * 12;

    // Calculate future value using SWP formula
    const futureValueOfInvestment = investment * Math.pow(1 + monthlyReturnRate, totalMonths);
    const futureValueOfWithdrawals = withdrawal * 
      ((Math.pow(1 + monthlyReturnRate, totalMonths) - 1) / monthlyReturnRate);

    const finalBalance = futureValueOfInvestment - futureValueOfWithdrawals;
    const totalWithdrawn = withdrawal * totalMonths;
    const canSustain = finalBalance >= 0;
    const balanceAfterPeriod = Math.max(0, finalBalance);

    setResult({
      totalInvestment: investment,
      monthlyWithdrawal: withdrawal,
      expectedReturnRate: returnRate,
      period: periodYears,
      monthlyReturnRate,
      totalMonths,
      finalBalance,
      totalWithdrawn,
      canSustain,
      balanceAfterPeriod
    });
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Generate month-by-month balance data for chart
  const generateBalanceData = () => {
    if (!result) return [];
    
    const data = [];
    let balance = result.totalInvestment;
    
    for (let month = 0; month <= result.totalMonths; month++) {
      data.push({
        month,
        year: (month / 12).toFixed(1),
        balance: Math.max(0, balance)
      });
      
      if (month < result.totalMonths) {
        // Apply monthly return and subtract withdrawal
        balance = balance * (1 + result.monthlyReturnRate) - result.monthlyWithdrawal;
      }
    }
    return data;
  };

  const balanceData = generateBalanceData();

  const chartData = result ? [
    { name: 'Total Withdrawn', value: result.totalWithdrawn, color: '#ef4444' },
    { name: 'Remaining Balance', value: result.balanceAfterPeriod, color: '#22c55e' },
  ] : [];

  const COLORS = ['#ef4444', '#22c55e'];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-green-600">SWP Calculator</CardTitle>
          <p className="text-gray-600">Calculate Systematic Withdrawal Plan sustainability</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="space-y-2">
              <Label htmlFor="total-investment">Total Investment (₹)</Label>
              <Input
                id="total-investment"
                type="number"
                value={totalInvestment}
                onChange={(e) => setTotalInvestment(e.target.value)}
                placeholder="2000000"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="monthly-withdrawal">Monthly Withdrawal Amount (₹)</Label>
              <Input
                id="monthly-withdrawal"
                type="number"
                value={monthlyWithdrawal}
                onChange={(e) => setMonthlyWithdrawal(e.target.value)}
                placeholder="15000"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expected-return">Expected Return Rate (% per annum)</Label>
              <Input
                id="expected-return"
                type="number"
                value={expectedReturnRate}
                onChange={(e) => setExpectedReturnRate(e.target.value)}
                placeholder="8"
                className="text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="period">Period (in years)</Label>
              <Input
                id="period"
                type="number"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="20"
                className="text-lg"
              />
            </div>
          </div>

          <Button 
            onClick={calculateSWP} 
            className="w-full bg-green-600 hover:bg-green-700 text-white text-lg py-3 mb-6"
          >
            Calculate SWP
          </Button>

          {result && (
            <div className="space-y-6">
              {/* Key Results */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">SWP Analysis</h3>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Monthly Return Rate</p>
                    <p className="text-2xl font-bold text-blue-600">{(result.monthlyReturnRate * 100).toFixed(3)}%</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Months</p>
                    <p className="text-2xl font-bold text-purple-600">{result.totalMonths} months</p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Amount Withdrawn</p>
                    <p className="text-2xl font-bold text-yellow-600">{formatCurrency(result.totalWithdrawn)}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">Sustainability Check</h3>
                  <div className={`${result.canSustain ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border-2 p-6 rounded-lg`}>
                    <p className="text-sm text-gray-600 mb-2">Can Sustain Withdrawals?</p>
                    <p className={`text-3xl font-bold ${result.canSustain ? 'text-green-600' : 'text-red-600'}`}>
                      {result.canSustain ? 'YES' : 'NO'}
                    </p>
                    <p className={`text-sm mt-2 ${result.canSustain ? 'text-green-600' : 'text-red-600'}`}>
                      {result.canSustain 
                        ? 'Your investment can sustain the withdrawal plan' 
                        : 'Your investment will be depleted before the period ends'}
                    </p>
                  </div>
                  
                  <div className={`${result.balanceAfterPeriod > 0 ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'} border-2 p-6 rounded-lg`}>
                    <p className="text-sm text-gray-600 mb-2">Final Amount Remaining</p>
                    <p className={`text-3xl font-bold ${result.balanceAfterPeriod > 0 ? 'text-green-600' : 'text-orange-600'}`}>
                      {result.balanceAfterPeriod > 0 ? formatCurrency(result.balanceAfterPeriod) : '₹0'}
                    </p>
                    {result.balanceAfterPeriod > 0 && (
                      <p className="text-sm text-green-600 mt-2">
                        Surplus remaining after {result.period} years
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Withdrawal vs Remaining</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                          outerRadius={80}
                          fill="#8884d8"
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
                  </CardContent>
                </Card>

                {/* Line Chart - Balance Over Time */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Investment Balance Over Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={balanceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="year" 
                          label={{ value: 'Years', position: 'insideBottom', offset: -10 }}
                        />
                        <YAxis 
                          tickFormatter={(value) => `₹${value / 100000}L`}
                          label={{ value: 'Balance (₹)', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip 
                          formatter={(value) => [formatCurrency(Number(value)), 'Balance']}
                          labelFormatter={(value) => `Year ${value}`}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="balance" 
                          stroke="#22c55e" 
                          strokeWidth={3}
                          dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">SWP Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-lg font-semibold text-gray-800">Initial Investment</p>
                      <p className="text-2xl font-bold text-blue-600">{formatCurrency(result.totalInvestment)}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-lg font-semibold text-gray-800">Total Withdrawn</p>
                      <p className="text-2xl font-bold text-red-600">{formatCurrency(result.totalWithdrawn)}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-lg font-semibold text-gray-800">Final Balance</p>
                      <p className={`text-2xl font-bold ${result.balanceAfterPeriod > 0 ? 'text-green-600' : 'text-orange-600'}`}>
                        {formatCurrency(result.balanceAfterPeriod)}
                      </p>
                    </div>
                  </div>
                  
                  {!result.canSustain && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-700 font-semibold">⚠️ Warning:</p>
                      <p className="text-red-600">
                        Your current withdrawal plan will deplete your investment before {result.period} years. 
                        Consider reducing monthly withdrawals or increasing the initial investment.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}