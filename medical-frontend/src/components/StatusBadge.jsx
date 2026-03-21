const config = {
  Available: { dot: 'bg-teal-400',   bg: 'bg-teal-400/10',   text: 'text-teal-400'   },
  Booked:    { dot: 'bg-indigo-400', bg: 'bg-indigo-400/10', text: 'text-indigo-400' },
  Completed: { dot: 'bg-slate-400',  bg: 'bg-slate-400/10',  text: 'text-slate-400'  },
  Cancelled: { dot: 'bg-rose-400',   bg: 'bg-rose-400/10',   text: 'text-rose-400'   },
};

export default function StatusBadge({ status }) {
  const c = config[status] || config.Available;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status}
    </span>
  );
}