import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import { calculateStats } from '../../utils/stats';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      apiRequest('/equipment'),
      apiRequest('/works'),
      apiRequest('/requests'),
      apiRequest('/products'),
    ])
      .then(([equipment, works, requests, products]) => {
        setStats(calculateStats({ equipment, works, requests, products }));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Загрузка статистики...</p>;
  if (error) return <p className="text-red-600">Ошибка: {error}</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Обзор системы</p>
        <h1 className="page-heading">Панель управления</h1>
        <p className="page-subtitle">Контролируйте оборудование, плановые работы и заявки в одном месте.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="surface border-l-4 border-l-sky-700 p-5">
          <p className="text-sm font-medium text-slate-500">Единиц оборудования</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats.equipmentTotal}</p>
        </div>
        <div className="surface border-l-4 border-l-red-500 p-5">
          <p className="text-sm font-medium text-slate-500">Просрочено работ</p>
          <p className="mt-2 text-3xl font-bold text-red-600">{stats.worksOverdue}</p>
        </div>
        <div className="surface border-l-4 border-l-emerald-500 p-5">
          <p className="text-sm font-medium text-slate-500">Выполнено работ</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{stats.worksDone}</p>
        </div>
        <div className="surface border-l-4 border-l-amber-400 p-5">
          <p className="text-sm font-medium text-slate-500">Новые заявки</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats.requestsNew}</p>
        </div>
        <div className="surface border-l-4 border-l-indigo-400 p-5">
          <p className="text-sm font-medium text-slate-500">Позиций в каталоге</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats.productsTotal}</p>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-slate-800">Управление</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link to="/admin/equipment" className="surface group p-5 transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-lg text-sky-800" aria-hidden="true">01</span>
            <span className="block font-bold text-slate-900">Оборудование и ТО</span>
            <span className="mt-1 block text-sm leading-5 text-slate-500">Реестр, исполнители, график и статусы работ</span>
            <span className="mt-4 block text-sm font-semibold text-sky-800">Открыть раздел →</span>
          </Link>
          <Link to="/admin/products" className="surface group p-5 transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-800" aria-hidden="true">02</span>
            <span className="block font-bold text-slate-900">Продукция и категории</span>
            <span className="mt-1 block text-sm leading-5 text-slate-500">Каталог и доступность печатных материалов</span>
            <span className="mt-4 block text-sm font-semibold text-sky-800">Открыть раздел →</span>
          </Link>
          <Link to="/admin/requests" className="surface group p-5 transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-800" aria-hidden="true">03</span>
            <span className="block font-bold text-slate-900">Заявки</span>
            <span className="mt-1 block text-sm leading-5 text-slate-500">Свяжитесь с заказчиком и обновляйте статусы</span>
            <span className="mt-4 block text-sm font-semibold text-sky-800">Открыть раздел →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}