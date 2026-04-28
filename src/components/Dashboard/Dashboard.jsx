import { useEffect, useState, useRef } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement, CategoryScale, LinearScale, BarElement,
  Tooltip, Legend
} from 'chart.js';
import {
  BarChart3, Package, AlertTriangle, TrendingUp, Clock, Shield, IndianRupee
} from 'lucide-react';
import './Dashboard.css';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: '#94a3b8',
        font: { size: 10, family: 'Inter' },
        padding: 12,
        usePointStyle: true,
        pointStyleWidth: 8,
      }
    },
    tooltip: {
      backgroundColor: 'rgba(12, 18, 35, 0.95)',
      titleColor: '#e2e8f0',
      bodyColor: '#94a3b8',
      borderColor: 'rgba(56, 78, 134, 0.3)',
      borderWidth: 1,
      cornerRadius: 8,
      titleFont: { family: 'Inter', weight: '600' },
      bodyFont: { family: 'Inter' },
      padding: 10,
    }
  }
};

function AnimatedNumber({ value, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const num = parseFloat(value) || 0;
    const duration = 800;
    const start = performance.now();
    const from = 0;

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (num - from) * eased));
      if (progress < 1) ref.current = requestAnimationFrame(tick);
    }

    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [value]);

  return <span>{prefix}{display.toLocaleString('en-IN')}{suffix}</span>;
}

export default function Dashboard({ metrics }) {
  if (!metrics) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-loading">
          <div className="skeleton" style={{ height: 70, flex: 1 }} />
          <div className="skeleton" style={{ height: 70, flex: 1 }} />
          <div className="skeleton" style={{ height: 70, flex: 1 }} />
          <div className="skeleton" style={{ height: 70, flex: 1 }} />
        </div>
      </div>
    );
  }

  const { kpi, charts } = metrics;

  const statusChartData = {
    labels: charts.statusDist.map(d => d.label),
    datasets: [{
      data: charts.statusDist.map(d => d.value),
      backgroundColor: charts.statusDist.map(d => d.color),
      borderColor: charts.statusDist.map(d => d.color + '40'),
      borderWidth: 2,
      hoverOffset: 6,
    }]
  };

  const riskChartData = {
    labels: charts.riskDist.map(d => d.label),
    datasets: [{
      data: charts.riskDist.map(d => d.value),
      backgroundColor: charts.riskDist.map(d => d.color),
      borderColor: charts.riskDist.map(d => d.color + '40'),
      borderWidth: 2,
      hoverOffset: 6,
    }]
  };

  const routeRiskLabels = charts.routeRisk.map(r => {
    const parts = r.name.split(' ');
    return parts.length > 3 ? parts.slice(0, 3).join(' ') : r.name;
  });

  const riskLevelToNum = { LOW: 1, MEDIUM: 2, HIGH: 3 };
  const routeBarData = {
    labels: routeRiskLabels,
    datasets: [{
      label: 'Risk Level',
      data: charts.routeRisk.map(r => riskLevelToNum[r.risk_level] || 1),
      backgroundColor: charts.routeRisk.map(r =>
        r.risk_level === 'HIGH' ? '#ef4444' : r.risk_level === 'MEDIUM' ? '#f59e0b' : '#10b981'
      ),
      borderRadius: 4,
      barThickness: 14,
    }]
  };

  const barOptions = {
    ...chartOptions,
    indexAxis: 'y',
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: '#64748b',
          font: { size: 10 },
          callback: (v) => ['', 'Low', 'Med', 'High'][v] || ''
        },
        max: 3.5,
      },
      y: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 9, family: 'Inter' } }
      }
    },
    plugins: {
      ...chartOptions.plugins,
      legend: { display: false }
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-kpis">
        <div className="metric-card glass-card">
          <div className="metric-label"><Package size={12} /> Total Shipments</div>
          <div className="metric-value"><AnimatedNumber value={kpi.total_shipments} /></div>
          <div className="metric-sub">{kpi.in_transit} in transit</div>
        </div>
        <div className="metric-card glass-card">
          <div className="metric-label"><Clock size={12} /> Delayed</div>
          <div className="metric-value" style={{ color: 'var(--status-red)' }}><AnimatedNumber value={kpi.delayed_shipments} /></div>
          <div className="metric-sub">{kpi.on_time_percent}% on time</div>
        </div>
        <div className="metric-card glass-card">
          <div className="metric-label"><AlertTriangle size={12} /> Active Alerts</div>
          <div className="metric-value" style={{ color: 'var(--status-yellow)' }}><AnimatedNumber value={kpi.active_alerts} /></div>
          <div className="metric-sub">{kpi.high_risk_count} high risk</div>
        </div>
        <div className="metric-card glass-card">
          <div className="metric-label"><TrendingUp size={12} /> Optimization</div>
          <div className="metric-value" style={{ color: 'var(--status-green)' }}><AnimatedNumber value={kpi.avg_optimization_improvement} suffix="%" /></div>
          <div className="metric-sub">avg. improvement</div>
        </div>
        <div className="metric-card glass-card">
          <div className="metric-label"><Shield size={12} /> Delivered</div>
          <div className="metric-value" style={{ color: 'var(--status-green)' }}><AnimatedNumber value={kpi.delivered} /></div>
          <div className="metric-sub">completed</div>
        </div>
        <div className="metric-card glass-card">
          <div className="metric-label"><IndianRupee size={12} /> Cargo Value</div>
          <div className="metric-value" style={{ fontSize: 20 }}><AnimatedNumber value={Math.round(kpi.total_cargo_value / 100000)} prefix="INR " suffix="L" /></div>
          <div className="metric-sub">total in transit</div>
        </div>
      </div>

      <div className="dashboard-charts">
        <div className="chart-card glass-card">
          <div className="chart-title">Shipment Status</div>
          <div className="chart-container">
            <Doughnut data={statusChartData} options={{
              ...chartOptions,
              cutout: '65%',
            }} />
          </div>
        </div>
        <div className="chart-card glass-card">
          <div className="chart-title">Risk Distribution</div>
          <div className="chart-container">
            <Doughnut data={riskChartData} options={{
              ...chartOptions,
              cutout: '65%',
            }} />
          </div>
        </div>
        <div className="chart-card glass-card wide">
          <div className="chart-title">Route Risk Analysis</div>
          <div className="chart-container" style={{ height: 200 }}>
            <Bar data={routeBarData} options={barOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
