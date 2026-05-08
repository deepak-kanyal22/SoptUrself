import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#00d4ff', '#7c3aed', '#f59e0b', '#10b981', '#ef4444'];
const CATEGORIES = ['technology', 'science', 'health', 'business', 'sports'];

export default function NewsChart({ articles, onCategoryClick }) {
  const counts = CATEGORIES.map(cat => (articles[cat] || []).length);
  const hasData = counts.some(c => c > 0);

  if (!hasData) {
    return (
      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex flex-col items-center justify-center h-64">
        <div className="text-3xl mb-3">📰</div>
        <p className="text-slate-500 font-mono text-sm">Loading news data...</p>
      </div>
    );
  }

  const data = {
    labels: CATEGORIES.map(c => c.charAt(0).toUpperCase() + c.slice(1)),
    datasets: [
      {
        data: counts,
        backgroundColor: COLORS.map(c => c + 'cc'),
        borderColor: COLORS,
        borderWidth: 2,
        hoverOffset: 10,
        hoverBorderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    cutout: '65%',
    onClick: (_, elements) => {
      if (elements.length > 0) {
        onCategoryClick(CATEGORIES[elements[0].index]);
      }
    },
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#94a3b8',
          font: { family: 'IBM Plex Mono', size: 11 },
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: '#1e293b',
        borderColor: '#334155',
        borderWidth: 1,
        titleColor: '#00d4ff',
        bodyColor: '#e2e8f0',
        titleFont: { family: 'IBM Plex Mono' },
        bodyFont: { family: 'IBM Plex Mono', size: 11 },
        callbacks: {
          label: ctx => `  ${ctx.parsed} articles`,
        },
      },
    },
  };

  return (
    <div className="bg-slate-900 rounded-xl p-5 border border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-cyan-400 text-xs tracking-widest uppercase">
          News by Category
        </h3>
        <span className="text-xs font-mono text-slate-500">
          {counts.reduce((a, b) => a + b, 0)} total
        </span>
      </div>
      <Doughnut data={data} options={options} />
      <p className="text-xs text-slate-500 font-mono mt-3 text-center">
        Click a slice to jump to that category →
      </p>
    </div>
  );
}
