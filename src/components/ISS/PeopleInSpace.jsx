export default function PeopleInSpace({ people }) {
  const crafts = people.astronauts.reduce((acc, a) => {
    if (!acc[a.craft]) acc[a.craft] = [];
    acc[a.craft].push(a.name);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {/* Count banner */}
      <div className="flex items-center gap-3">
        <span className="text-3xl">👨‍🚀</span>
        <div>
          <p className="text-xs text-slate-500 font-mono tracking-widest uppercase">
            People in Space Right Now
          </p>
          <p className="font-display text-4xl font-bold text-cyan-400 text-glow-cyan">
            {people.number}
          </p>
        </div>
      </div>

      {/* Craft groups */}
      {Object.entries(crafts).map(([craft, names]) => (
        <div key={craft}>
          <p className="text-xs font-mono text-violet-400 mb-2 tracking-wider uppercase flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-violet-400 rounded-full inline-block" />
            {craft}
          </p>
          <div className="flex flex-wrap gap-2">
            {names.map(name => (
              <span
                key={name}
                className="text-xs font-mono bg-violet-400/10 text-violet-300 border border-violet-400/20 px-3 py-1 rounded-full hover:bg-violet-400/20 hover:border-violet-400/40 transition-all duration-200"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      ))}

      {people.number === 0 && (
        <p className="text-slate-500 text-sm font-mono">Loading crew data...</p>
      )}
    </div>
  );
}
