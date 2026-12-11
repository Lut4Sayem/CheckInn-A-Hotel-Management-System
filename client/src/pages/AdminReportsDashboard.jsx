/**
 * @fileoverview Admin reports dashboard with revenue, occupancy, and service analytics
 * @module pages/AdminReportsDashboard
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PageShell, { FormField } from '../components/PageShell';
import Loader from '../components/Loader';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import formatCurrency from '../utils/formatCurrency';

const AdminReportsDashboard = () => {
  const { user } = useAuth();
  const [revenueData, setRevenueData] = useState(null);
  const [occupancyData, setOccupancyData] = useState(null);
  const [topServices, setTopServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('monthly');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });


  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAllReports();
    }
  }, [user, period]);

  const fetchAllReports = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch revenue summary
      const revenueResponse = await api.get(
        `/admin/reports/revenue?period=${period}`
      );
      setRevenueData(revenueResponse.data.data);

      // Fetch occupancy stats (last 30 days)
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      const occupancyResponse = await api.get(
        `/admin/reports/occupancy?startDate=${startDate.toISOString().split('T')[0]}&endDate=${endDate.toISOString().split('T')[0]}`
      );
      setOccupancyData(occupancyResponse.data.data);

      // Fetch top services
      const servicesResponse = await api.get('/admin/reports/top-services?limit=5');
      setTopServices(servicesResponse.data.data.topServices || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (e) => {
    setPeriod(e.target.value);
  };

  const handleCustomDateRange = async () => {
    if (!dateRange.startDate || !dateRange.endDate) {
      setError('Please provide both start and end dates');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const revenueResponse = await api.get(
        `/admin/reports/revenue?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`
      );
      setRevenueData(revenueResponse.data.data);

      const occupancyResponse = await api.get(
        `/admin/reports/occupancy?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`
      );
      setOccupancyData(occupancyResponse.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'admin') {
    return <PageShell title="Reports"><div className="ci-error">Admin access required</div></PageShell>;
  }


  const axis = { stroke: '#666666', fontSize: 12, tickLine: false };
  const grid = <CartesianGrid stroke="#E5E5E5" vertical={false} />;
  const tooltipStyle = { contentStyle: { borderRadius: 4, border: '1px solid #E5E5E5', fontFamily: 'Roboto' } };

  const ChartCard = ({ title, children, className = '' }) => (
    <section className={`ci-card shadow-md p-6 ${className}`}>
      <h2 className="font-headline text-title-sm uppercase mb-4">{title}</h2>
      {children}
    </section>
  );

  const kpis = revenueData
    ? [
        ['Total Revenue', formatCurrency(revenueData.totalRevenue), `${revenueData.transactionCount} transactions`, 'payments'],
        ['Occupancy Rate', occupancyData ? `${occupancyData.occupancyPercentage.toFixed(1)}%` : 'N/A', occupancyData ? `${occupancyData.bookedRoomNights} / ${occupancyData.totalRoomNights} room nights` : '', 'hotel'],
        ['Top Services Revenue', formatCurrency(topServices.reduce((sum, s) => sum + s.totalRevenue, 0)), `${topServices.length} top services`, 'room_service'],
      ]
    : [];

  return (
    <PageShell title="Reports & Analytics" image="/images/hero-dusk-resort.jpg">
      <section className="ci-card shadow-md p-5 flex flex-wrap items-end gap-4">
        <FormField label="Period" className="w-44">
          <select value={period} onChange={handlePeriodChange} className="ci-input">
            <option value="daily">Today</option>
            <option value="weekly">Last 7 Days</option>
            <option value="monthly">This Month</option>
          </select>
        </FormField>
        <button className="ci-btn-ghost py-3" onClick={fetchAllReports}>
          <span className="material-symbols-outlined">refresh</span>Refresh
        </button>
        <div className="flex flex-wrap items-end gap-3 ml-auto">
          <FormField label="Custom range: from">
            <input type="date" value={dateRange.startDate} onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })} className="ci-input" />
          </FormField>
          <FormField label="To">
            <input type="date" value={dateRange.endDate} onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })} className="ci-input" />
          </FormField>
          <button className="ci-btn-sm py-3" onClick={handleCustomDateRange}>Apply</button>
        </div>
      </section>

      {error && <div className="ci-error">{error}</div>}
      {loading && !revenueData && <Loader />}

      {revenueData && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {kpis.map(([label, value, sub, icon], i) => (
            <div key={label} className={`rounded shadow-sm p-6 flex items-start justify-between ${i === 0 ? 'bg-primary text-on-primary' : 'ci-card'}`}>
              <div>
                <p className={`ci-label ${i === 0 ? 'text-on-primary/80' : 'text-on-surface-muted'}`}>{label}</p>
                <p className="font-headline text-section-title tabular-nums mt-1">{value}</p>
                <p className={`text-body-sm mt-1 ${i === 0 ? 'text-on-primary/80' : 'text-on-surface-muted'}`}>{sub}</p>
              </div>
              <span className={`w-12 h-12 rounded flex items-center justify-center ${i === 0 ? 'bg-on-primary/15' : 'bg-surface-subtle text-primary'}`}>
                <span className="material-symbols-outlined">{icon}</span>
              </span>
            </div>
          ))}
        </section>
      )}

      {revenueData?.dailyBreakdown && (
        <ChartCard title="Revenue Trend">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData.dailyBreakdown}>
              {grid}
              <XAxis dataKey="date" {...axis} />
              <YAxis {...axis} tickFormatter={(v) => `৳${v.toLocaleString()}`} width={80} />
              <Tooltip {...tooltipStyle} formatter={(value) => formatCurrency(value)} labelFormatter={(label) => `Date: ${label}`} />
              <Line type="monotone" dataKey="revenue" stroke="#BD0830" strokeWidth={2.5} dot={{ r: 3, fill: '#BD0830' }} name="Revenue" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {revenueData?.revenueByMethod && (
          <ChartCard title="Revenue by Payment Method">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={Object.entries(revenueData.revenueByMethod).map(([method, amount]) => ({ method: method.toUpperCase(), revenue: amount }))}>
                {grid}
                <XAxis dataKey="method" {...axis} />
                <YAxis {...axis} tickFormatter={(v) => `৳${v.toLocaleString()}`} width={80} />
                <Tooltip {...tooltipStyle} cursor={{ fill: '#F7F7F7' }} formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="revenue" fill="#1E1E1E" radius={[4, 4, 0, 0]} maxBarSize={56} name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
        {occupancyData?.dailyOccupancy && (
          <ChartCard title="Daily Occupancy Rate">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={occupancyData.dailyOccupancy}>
                {grid}
                <XAxis dataKey="date" {...axis} />
                <YAxis domain={[0, 100]} {...axis} tickFormatter={(v) => `${v}%`} />
                <Tooltip {...tooltipStyle} formatter={(value) => `${value.toFixed(1)}%`} labelFormatter={(label) => `Date: ${label}`} />
                <Line type="monotone" dataKey="occupancyPercentage" stroke="#E8334A" strokeWidth={2.5} dot={false} name="Occupancy %" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      {topServices.length > 0 && (
        <ChartCard title="Top Services by Revenue">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topServices.map((service) => ({ name: service.serviceName, revenue: service.totalRevenue }))} layout="vertical">
                <CartesianGrid stroke="#E5E5E5" horizontal={false} />
                <XAxis type="number" {...axis} tickFormatter={(v) => `৳${v.toLocaleString()}`} />
                <YAxis dataKey="name" type="category" width={150} {...axis} />
                <Tooltip {...tooltipStyle} cursor={{ fill: '#F7F7F7' }} formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="revenue" fill="#BD0830" radius={[0, 4, 4, 0]} maxBarSize={28} name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="ci-th">Service</th>
                  <th className="ci-th text-right">Unit Price</th>
                  <th className="ci-th text-right">Quantity</th>
                  <th className="ci-th text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topServices.map((service) => (
                  <tr key={service.serviceId}>
                    <td className="ci-td">{service.serviceName}</td>
                    <td className="ci-td text-right tabular-nums">{formatCurrency(service.unitPrice)}</td>
                    <td className="ci-td text-right tabular-nums">{service.totalQuantity}</td>
                    <td className="ci-td text-right tabular-nums font-medium text-primary">{formatCurrency(service.totalRevenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      )}
    </PageShell>
  );
};

export default AdminReportsDashboard;

