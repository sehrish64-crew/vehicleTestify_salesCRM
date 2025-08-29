import React from 'react';
import { useCRM } from '../context/CRMContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, Users, AlertTriangle, TrendingUp } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { employees, sales, disputes, getTotalSales, getTotalDisputes } = useCRM();

  const totalSales = getTotalSales();
  const totalDisputes = getTotalDisputes();
  const netSales = totalSales - totalDisputes;

  // Monthly sales data for the current year
  const currentYear = new Date().getFullYear();
  const monthlyData = Array.from({ length: 12 }, (_, index) => {
    const month = index;
    const monthName = new Date(currentYear, month).toLocaleString('default', { month: 'short' });
    const salesForMonth = sales
      .filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate.getMonth() === month && saleDate.getFullYear() === currentYear;
      })
      .reduce((total, sale) => total + sale.amount - sale.disputedAmount, 0);

    return { month: monthName, sales: salesForMonth };
  });

  // Employee performance data
  const employeeData = employees.map(employee => ({
    name: employee.name,
    sales: getTotalSales(employee.id),
    disputes: getTotalDisputes(employee.id),
  })).slice(0, 5); // Top 5 employees

  const COLORS = ['#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#EDE9FE'];

  const pieData = [
    { name: 'Net Sales', value: netSales },
    { name: 'Disputed Amount', value: totalDisputes },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <div className="text-sm text-gray-300">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6 hover:border-purple-400/40 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Total Employees</p>
              <p className="text-2xl font-bold text-white">{employees.length}</p>
            </div>
            <Users className="h-8 w-8 text-purple-400" />
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6 hover:border-purple-400/40 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Total Sales</p>
              <p className="text-2xl font-bold text-green-400">${totalSales.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-400" />
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6 hover:border-purple-400/40 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Total Disputes</p>
              <p className="text-2xl font-bold text-red-400">${totalDisputes.toLocaleString()}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6 hover:border-purple-400/40 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Net Sales</p>
              <p className="text-2xl font-bold text-purple-400">${netSales.toLocaleString()}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Sales Chart */}
        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Monthly Sales ({currentYear})</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #8B5CF6',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Line type="monotone" dataKey="sales" stroke="#8B5CF6" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sales vs Disputes Pie Chart */}
        <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Sales vs Disputes</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ name, value }) => `${name}: $${value.toLocaleString()}`}
              >
                <Cell fill="#8B5CF6" />
                <Cell fill="#EF4444" />
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #8B5CF6',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Employee Performance Chart */}
      <div className="bg-black/40 backdrop-blur-md border border-purple-500/20 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-6">Top Employee Performance</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={employeeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: '1px solid #8B5CF6',
                borderRadius: '8px',
                color: '#fff'
              }} 
            />
            <Bar dataKey="sales" fill="#8B5CF6" />
            <Bar dataKey="disputes" fill="#EF4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};