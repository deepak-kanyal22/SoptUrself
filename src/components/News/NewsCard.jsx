import { ExternalLink, Calendar, User } from 'lucide-react';

const CATEGORY_COLORS = {
  technology: '#00d4ff',
  science: '#7c3aed',
  health: '#10b981',
  business: '#f59e0b',
  sports: '#ef4444',
};

export default function NewsCard({ article, category }) {
  const accentColor = CATEGORY_COLORS[category] || '#00d4ff';

  return (
    <div
      className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden 
                 hover:border-cyan-400/40 hover:-translate-y-1 
                 transition-all duration-300 group flex flex-col"
      style={{ '--accent': accentColor }}
    >
      {/* Image */}
      {article.urlToImage && (
        <div className="relative overflow-hidden h-44">
          <img
            src={article.urlToImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={e => {
              e.target.parentElement.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
        </div>
      )}

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Meta row */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span
            className="text-xs font-mono px-2 py-0.5 rounded-full border"
            style={{
              color: accentColor,
              background: `${accentColor}18`,
              borderColor: `${accentColor}40`,
            }}
          >
            {article.source?.name || 'Unknown'}
          </span>
          <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
            <Calendar size={10} />
            {new Date(article.publishedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>

        {/* Title */}
        <h4 className="font-semibold text-slate-100 text-sm leading-snug mb-2 line-clamp-2 flex-1">
          {article.title}
        </h4>

        {/* Description */}
        {article.description && (
          <p className="text-xs text-slate-400 line-clamp-3 mb-3 leading-relaxed">
            {article.description}
          </p>
        )}

        {/* Author */}
        {article.author && (
          <p className="text-xs text-slate-500 font-mono mb-3 flex items-center gap-1 truncate">
            <User size={10} />
            {article.author.split(',')[0]}
          </p>
        )}

        {/* Read more */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg 
                     border transition-all duration-200 mt-auto w-fit"
          style={{
            color: accentColor,
            background: `${accentColor}12`,
            borderColor: `${accentColor}30`,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = accentColor;
            e.currentTarget.style.color = '#0a0e1a';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = `${accentColor}12`;
            e.currentTarget.style.color = accentColor;
          }}
        >
          Read More <ExternalLink size={11} />
        </a>
      </div>
    </div>
  );
}
