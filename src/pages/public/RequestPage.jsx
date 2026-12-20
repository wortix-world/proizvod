import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import { validateRequest } from '../../utils/validators';

export default function RequestPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [productsError, setProductsError] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    productId: searchParams.get('productId') || '',
    quantity: 1,
    comment: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    apiRequest('/products')
      .then(setProducts)
      .catch((e) => setProductsError(e.message))
      .finally(() => setLoadingProducts(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateRequest(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSending(true);
    setMessage('');
    try {
      await apiRequest('/requests', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          productId: Number(form.productId),
          quantity: Number(form.quantity),
          createdAt: new Date().toISOString().slice(0, 10),
          status: 'new',
        }),
      });
      setMessage('Заявка отправлена. Спасибо! Мы свяжемся с вами для уточнения деталей.');
      setForm({ customerName: '', phone: '', productId: '', quantity: 1, comment: '' });
    } catch (err) {
      setMessage(`Ошибка отправки: ${err.message}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="surface mx-auto max-w-2xl space-y-5 p-5 sm:p-8">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Заказ полиграфической продукции</p>
        <h1 className="page-heading">Оформление заявки</h1>
        <p className="page-subtitle">Заполните контактные данные и выберите нужную продукцию. Поля со звёздочкой обязательны.</p>
      </div>

      {productsError && <p className="notice notice-error" role="alert">Не удалось загрузить список продукции: {productsError}. Попробуйте обновить страницу.</p>}

      <div>
        <label htmlFor="customerName" className="mb-1.5 block text-sm font-semibold text-slate-700">ФИО заказчика <span className="text-red-600">*</span></label>
        <input id="customerName" name="customerName" autoComplete="name" value={form.customerName} onChange={handleChange} aria-invalid={Boolean(errors.customerName)} aria-describedby={errors.customerName ? 'customerName-error' : undefined} className="form-control" placeholder="Например, Иванов Иван Иванович" />
        {errors.customerName && <p id="customerName-error" className="field-error" role="alert">{errors.customerName}</p>}
      </div>

      <div>
        <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-slate-700">Телефон для связи <span className="text-red-600">*</span></label>
        <input id="phone" type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={handleChange} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'phone-error' : undefined} className="form-control" placeholder="+373 777 00 000" />
        {errors.phone && <p id="phone-error" className="field-error" role="alert">{errors.phone}</p>}
      </div>

      <div>
        <label htmlFor="productId" className="mb-1.5 block text-sm font-semibold text-slate-700">Продукция <span className="text-red-600">*</span></label>
        <select id="productId" name="productId" value={form.productId} onChange={handleChange} aria-invalid={Boolean(errors.productId)} aria-describedby={errors.productId ? 'productId-error' : undefined} disabled={loadingProducts || Boolean(productsError)} className="form-control disabled:bg-slate-100">
          <option value="">Выберите продукцию</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.title}{p.available ? '' : ' — под заказ'}</option>
          ))}
        </select>
        {loadingProducts && <p className="mt-1 text-xs text-slate-500">Загружаем список...</p>}
        {!loadingProducts && !productsError && products.length === 0 && <p className="mt-1 text-xs text-slate-500">В каталоге пока нет продукции.</p>}
        {errors.productId && <p id="productId-error" className="field-error" role="alert">{errors.productId}</p>}
      </div>

      <div>
        <label htmlFor="quantity" className="mb-1.5 block text-sm font-semibold text-slate-700">Количество <span className="text-red-600">*</span></label>
        <input id="quantity" type="number" min="1" step="1" name="quantity" value={form.quantity} onChange={handleChange} aria-invalid={Boolean(errors.quantity)} aria-describedby={errors.quantity ? 'quantity-error' : undefined} className="form-control" />
        {errors.quantity && <p id="quantity-error" className="field-error" role="alert">{errors.quantity}</p>}
      </div>

      <div>
        <label htmlFor="comment" className="mb-1.5 block text-sm font-semibold text-slate-700">Комментарий <span className="font-normal text-slate-400">(необязательно)</span></label>
        <textarea id="comment" name="comment" value={form.comment} onChange={handleChange} className="form-control min-h-28 resize-y" rows="3" placeholder="Укажите пожелания по доставке или другие детали" />
      </div>

      <button type="submit" disabled={sending || loadingProducts || Boolean(productsError)} className="btn-primary w-full sm:w-auto">
        {sending ? 'Отправляем заявку...' : 'Отправить заявку'}
      </button>
      {message && <p role="status" className={`notice ${message.startsWith('Ошибка') ? 'notice-error' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{message}</p>}
    </form>
  );
}