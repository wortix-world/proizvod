import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';

export default function RequestsAdminPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/requests?_expand=product');
      setRequests(data);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    setActionError('');
    try {
      await apiRequest(`/requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setRequests((current) =>
        current.map((request) => (request.id === id ? { ...request, status } : request))
      );
    } catch (e) {
      setActionError(`Не удалось изменить статус заявки: ${e.message}`);
    }
  };

  const remove = async (id) => {
    setActionError('');
    try {
      await apiRequest(`/requests/${id}`, { method: 'DELETE' });
      await load();
    } catch (e) {
      setActionError(`Не удалось удалить заявку: ${e.message}`);
    }
  };

  if (loading) return <div className="notice" role="status">Загружаем заявки...</div>;
  if (error) return <div className="notice notice-error" role="alert">Не удалось загрузить заявки: {error}</div>;

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Обработка заказов</p>
        <h1 className="page-heading">Заявки</h1>
        <p className="page-subtitle">Просматривайте контактные данные заказчика и обновляйте ход обработки.</p>
      </div>
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}
      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">Дата</th>
              <th className="p-3">Заказчик</th>
              <th className="p-3">Телефон</th>
              <th className="p-3">Продукт</th>
              <th className="p-3">Кол-во</th>
              <th className="p-3">Статус</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3">{r.createdAt}</td>
                <td className="p-3">{r.customerName}</td>
                <td className="p-3">{r.phone}</td>
                <td className="p-3">{r.product?.title || `#${r.productId}`}</td>
                <td className="p-3">{r.quantity}</td>
                <td className="p-3">
                  <select aria-label={`Статус заявки от ${r.customerName}`} value={r.status} onChange={(e) => changeStatus(r.id, e.target.value)} className="form-control min-h-9 min-w-36 py-1">
                    <option value="new">Новая</option>
                    <option value="processing">В обработке</option>
                    <option value="completed">Выполнена</option>
                    <option value="rejected">Отклонена</option>
                  </select>
                </td>
                <td className="p-3"><button type="button" onClick={() => remove(r.id)} className="text-sm font-semibold text-red-600 hover:text-red-800">Удалить</button></td>
              </tr>
            ))}
            {requests.length === 0 && <tr><td colSpan="7" className="p-6 text-center text-slate-500">Заявок пока нет.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}