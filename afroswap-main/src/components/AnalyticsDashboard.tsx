import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Package, 
  AlertTriangle,
  BarChart3,
  PieChart,
  Calendar,
  Download,
  Filter
} from 'lucide-react';

interface MetricCard {
  title: string;
  value: string;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: React.ReactNode;
  color: string;
}

interface ChartData {
  label: string;
  value: number;
  color?: string;
}

interface AnalyticsDashboardProps {
  userRole: 'admin' | 'seller' | 'buyer';
  timeRange?: '24h' | '7d' | '30d' | '90d' | '1y';
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  userRole,
  timeRange = '30d'
}) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  // Mock data - in production, fetch from analytics API
  const adminMetrics: MetricCard[] = [
    {
      title: 'Total Revenue',
      value: '$47,832',
      change: 12.5,
      changeType: 'increase',
      icon: <DollarSign size={24} />,
      color: 'text-green-400'
    },
    {
      title: 'Active Users',
      value: '2,847',
      change: 8.3,
      changeType: 'increase',
      icon: <Users size={24} />,
      color: 'text-blue-400'
    },
    {
      title: 'Total Trades',
      value: '1,293',
      change: -2.1,
      changeType: 'decrease',
      icon: <Package size={24} />,
      color: 'text-purple-400'
    },
    {
      title: 'Active Disputes',
      value: '23',
      change: -15.7,
      changeType: 'decrease',
      icon: <AlertTriangle size={24} />,
      color: 'text-red-400'
    }
  ];

  const sellerMetrics: MetricCard[] = [
    {
      title: 'Sales Revenue',
      value: '$3,247',
      change: 23.1,
      changeType: 'increase',
      icon: <DollarSign size={24} />,
      color: 'text-green-400'
    },
    {
      title: 'Products Sold',
      value: '47',
      change: 15.2,
      changeType: 'increase',
      icon: <Package size={24} />,
      color: 'text-blue-400'
    },
    {
      title: 'Profile Views',
      value: '892',
      change: 5.8,
      changeType: 'increase',
      icon: <Users size={24} />,
      color: 'text-purple-400'
    },
    {
      title: 'Avg. Rating',
      value: '4.8',
      change: 0.2,
      changeType: 'increase',
      icon: <TrendingUp size={24} />,
      color: 'text-amber-400'
    }
  ];

  const buyerMetrics: MetricCard[] = [
    {
      title: 'Total Spent',
      value: '$1,892',
      change: 8.4,
      changeType: 'increase',
      icon: <DollarSign size={24} />,
      color: 'text-green-400'
    },
    {
      title: 'Items Purchased',
      value: '23',
      change: 12.0,
      changeType: 'increase',
      icon: <Package size={24} />,
      color: 'text-blue-400'
    },
    {
      title: 'Saved on Deals',
      value: '$347',
      change: 25.3,
      changeType: 'increase',
      icon: <TrendingDown size={24} />,
      color: 'text-purple-400'
    },
    {
      title: 'Transactions',
      value: '156',
      change: 3.7,
      changeType: 'increase',
      icon: <BarChart3 size={24} />,
      color: 'text-amber-400'
    }
  ];

  const getCurrentMetrics = (): MetricCard[] => {
    switch (userRole) {
      case 'admin': return adminMetrics;
      case 'seller': return sellerMetrics;
      case 'buyer': return buyerMetrics;
      default: return [];
    }
  };

  // Chart data
  const revenueChartData: ChartData[] = [
    { label: 'Jan', value: 4200 },
    { label: 'Feb', value: 3800 },
    { label: 'Mar', value: 4600 },
    { label: 'Apr', value: 5100 },
    { label: 'May', value: 4800 },
    { label: 'Jun', value: 5400 },
  ];

  const categoryData: ChartData[] = [
    { label: 'Electronics', value: 45, color: 'bg-blue-500' },
    { label: 'Fashion', value: 25, color: 'bg-green-500' },
    { label: 'Furniture', value: 15, color: 'bg-purple-500' },
    { label: 'Other', value: 15, color: 'bg-amber-500' },
  ];

  const topProducts = [
    { name: 'iPhone 13 Pro Max', sales: 23, revenue: '$18,400' },
    { name: 'MacBook Air M2', sales: 15, revenue: '$14,850' },
    { name: 'Sony WH-1000XM4', sales: 31, revenue: '$8,990' },
    { name: 'iPad Pro 11"', sales: 18, revenue: '$12,600' },
    { name: 'Samsung Galaxy S23', sales: 27, revenue: '$16,200' },
  ];

  const SimpleBarChart: React.FC<{ data: ChartData[] }> = ({ data }) => {
    const maxValue = Math.max(...data.map(d => d.value));
    
    return (
      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-300">{item.label}</span>
              <span className="font-bold">${item.value.toLocaleString()}</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const PieChartComponent: React.FC<{ data: ChartData[] }> = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    return (
      <div className="space-y-4">
        <div className="relative w-48 h-48 mx-auto">
          {/* This would be replaced with an actual pie chart library in production */}
          <div className="w-full h-full rounded-full bg-gradient-conic from-blue-500 via-green-500 via-purple-500 to-amber-500"></div>
          <div className="absolute inset-4 bg-slate-900 rounded-full flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold">{total}%</div>
              <div className="text-xs text-gray-400">Total</div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded ${item.color}`} />
              <div className="text-sm">
                <div className="font-medium">{item.label}</div>
                <div className="text-gray-400">{item.value}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {userRole === 'admin' ? 'Platform Analytics' : 
             userRole === 'seller' ? 'Seller Dashboard' : 'Purchase Analytics'}
          </h1>
          <p className="text-gray-400">
            Track performance and insights over the last {selectedTimeRange}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value as any)}
            className="px-4 py-2 bg-slate-800 border border-white/10 rounded-xl font-medium"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 3 Months</option>
            <option value="1y">Last Year</option>
          </select>
          
          <button className="flex items-center gap-2 px-4 py-2 glass-button rounded-xl font-medium hover:bg-white/10">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {getCurrentMetrics().map((metric, index) => (
          <div key={index} className="glass-card p-6 rounded-3xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-white/5 ${metric.color}`}>
                {metric.icon}
              </div>
              <div className={`flex items-center gap-1 text-sm font-bold ${
                metric.changeType === 'increase' ? 'text-green-400' :
                metric.changeType === 'decrease' ? 'text-red-400' : 'text-gray-400'
              }`}>
                {metric.changeType === 'increase' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {Math.abs(metric.change)}%
              </div>
            </div>
            
            <div>
              <h3 className="text-2xl font-bold mb-1">{metric.value}</h3>
              <p className="text-sm text-gray-400">{metric.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 glass-card p-8 rounded-3xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Revenue Trends</h3>
            <div className="flex items-center gap-2">
              <BarChart3 size={20} className="text-blue-400" />
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="px-3 py-1 bg-slate-800 border border-white/10 rounded-lg text-sm"
              >
                <option value="revenue">Revenue</option>
                <option value="orders">Orders</option>
                <option value="users">Users</option>
              </select>
            </div>
          </div>
          <SimpleBarChart data={revenueChartData} />
        </div>

        {/* Category Distribution */}
        <div className="glass-card p-8 rounded-3xl border border-white/10">
          <div className="flex items-center gap-2 mb-6">
            <PieChart size={20} className="text-purple-400" />
            <h3 className="text-xl font-bold">Categories</h3>
          </div>
          <PieChartComponent data={categoryData} />
        </div>
      </div>

      {/* Top Products/Performance Table */}
      {userRole !== 'buyer' && (
        <div className="glass-card p-8 rounded-3xl border border-white/10">
          <h3 className="text-xl font-bold mb-6">
            {userRole === 'admin' ? 'Top Products' : 'Best Performers'}
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-2 text-gray-400 font-bold text-sm">Product</th>
                  <th className="text-right py-4 px-2 text-gray-400 font-bold text-sm">Sales</th>
                  <th className="text-right py-4 px-2 text-gray-400 font-bold text-sm">Revenue</th>
                  <th className="text-right py-4 px-2 text-gray-400 font-bold text-sm">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {topProducts.map((product, index) => (
                  <tr key={index} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-8 bg-gradient-to-b from-green-500 to-blue-500 rounded-full" />
                        <span className="font-medium">{product.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-2 text-right font-bold">{product.sales}</td>
                    <td className="py-4 px-2 text-right font-bold text-green-400">{product.revenue}</td>
                    <td className="py-4 px-2 text-right">
                      <div className="flex items-center justify-end">
                        <TrendingUp size={16} className="text-green-400" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="glass-card p-8 rounded-3xl border border-white/10">
        <h3 className="text-xl font-bold mb-6">Recent Activity</h3>
        
        <div className="space-y-4">
          {[
            { time: '2 hours ago', action: 'New order received', details: 'iPhone 13 Pro Max - $899', type: 'order' },
            { time: '4 hours ago', action: 'Payment confirmed', details: 'Order #AS-001234', type: 'payment' },
            { time: '6 hours ago', action: 'Product listed', details: 'MacBook Air M2', type: 'product' },
            { time: '1 day ago', action: 'Dispute resolved', details: 'Order #AS-001230', type: 'dispute' },
          ].map((activity, index) => (
            <div key={index} className="flex items-center gap-4 p-4 bg-white/5 rounded-xl">
              <div className={`w-2 h-2 rounded-full ${
                activity.type === 'order' ? 'bg-blue-400' :
                activity.type === 'payment' ? 'bg-green-400' :
                activity.type === 'product' ? 'bg-purple-400' : 'bg-red-400'
              }`} />
              <div className="flex-1">
                <p className="font-medium">{activity.action}</p>
                <p className="text-sm text-gray-400">{activity.details}</p>
              </div>
              <span className="text-xs text-gray-500">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;