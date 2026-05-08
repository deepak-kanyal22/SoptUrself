import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function ISSSpeedChart({ speedHistory }) {
  if (!speedHistory || speedHistory.length === 0) {
    return (
      <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 flex items-center justify-center h-48">
        <p className="text-slate-500 font-mono text-sm">Collecting speed data...</p>
      </div>
    );
  }

  const data = {
    labels: speedHistory.map(d => d.time),
    datasets: [
      {
        label: 'ISS Speed (km/h)',
        data: speedHistory.map(d => d.speed),
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0,212,255,0.08)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#00d4ff',
        pointBorderColor: '#0a0e1a',
        pointBorderWidth: 2,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8',
          font: { family: 'IBM Plex Mono', size: 11 },
          boxWidth: 12,
        },
      },
      tooltip: {
        backgroundColor: '#1e293b',
        borderColor: '#00d4ff33',
        borderWidth: 1,
        titleColor: '#00d4ff',
        bodyColor: '#e2e8f0',
        titleFont: { family: 'IBM Plex Mono' },
        bodyFont: { family: 'IBM Plex Mono', size: 11 },
        callbacks: {
          label: ctx => ` ${ctx.parsed.y.toLocaleString()} km/h`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#64748b',
          maxTicksLimit: 8,
          font: { family: 'IBM Plex Mono', size: 10 },
        },
        grid: { color: '#1e293b' },
      },
      y: {
        ticks: {
          color: '#64748b',
          font: { family: 'IBM Plex Mono', size: 10 },
          callback: val => val.toLocaleString(),
        },
        grid: { color: '#1e293b' },
        min: 20000,
        max: 35000,
      },
    },
  };

  return (
    <div className="bg-slate-900 rounded-xl p-5 border border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-cyan-400 text-xs tracking-widest uppercase">
          ISS Speed Over Time
        </h3>
        <span className="text-xs font-mono text-slate-500">
          {speedHistory.length} data points
        </span>
      </div>
      <Line data={data} options={options} />
    </div>
  );
}
