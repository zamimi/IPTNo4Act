import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={() => removeToast(t.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(onRemove, 3500);
    return () => clearTimeout(timer);
  }, []);

  const isSuccess = toast.type === 'success';
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium animate-[fadeUp_0.3s_ease_forwards] min-w-[260px] ${
      isSuccess
        ? 'bg-teal-950 border-teal-500/30 text-teal-300'
        : 'bg-rose-950 border-rose-500/30 text-rose-300'
    }`}>
      {isSuccess ? <CheckCircle size={16} /> : <XCircle size={16} />}
      <span className="flex-1">{toast.message}</span>
      <button onClick={onRemove} className="opacity-60 hover:opacity-100 transition-opacity">
        <X size={13} />
      </button>
    </div>
  );
}