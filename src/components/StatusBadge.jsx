const colors = {
  planned: 'bg-slate-200 text-slate-800',
  in_progress: 'bg-amber-200 text-amber-900',
  done: 'bg-green-200 text-green-900',
  overdue: 'bg-red-200 text-red-900',
  new: 'bg-blue-200 text-blue-900',
  processing: 'bg-amber-200 text-amber-900',
  completed: 'bg-green-200 text-green-900',
  rejected: 'bg-red-200 text-red-900',
};

const labels = {
  planned: 'Запланировано',
  in_progress: 'В работе',
  done: 'Выполнено',
  overdue: 'Просрочено',
  new: 'Новая',
  processing: 'В обработке',
  completed: 'Выполнена',
  rejected: 'Отклонена',
  active: 'Работает',
  maintenance: 'На обслуживании',
};

export default function StatusBadge({ status, label }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status] || 'bg-slate-200 text-slate-800'}`}>
      {label || labels[status] || status}
    </span>
  );
}