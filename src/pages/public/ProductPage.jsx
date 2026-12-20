import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../api/client';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiRequest(`/products/${id}`)
      .then(setProduct)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="notice" role="status">Загружаем информацию о продукции...</div>;
  if (error) return <div className="notice notice-error" role="alert">Не удалось загрузить продукцию: {error}</div>;
  if (!product) return <div className="notice">Такая позиция не найдена. <Link to="/" className="font-semibold text-sky-800 underline">Вернуться в каталог</Link></div>;

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-800 hover:text-sky-950">← Вернуться в каталог</Link>
      <article className="surface grid overflow-hidden md:grid-cols-2">
        <div className="product-image-frame min-h-64 md:min-h-[420px]">
          <img
            src={product.imageUrl || '/product-placeholder.svg'}
            alt={product.title}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/product-placeholder.svg'; }}
            className="product-image absolute inset-0"
          />
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <span className={`mb-4 w-fit rounded-full px-3 py-1 text-xs font-semibold ${product.available ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
            {product.available ? 'В наличии' : 'Под заказ'}
          </span>
          <h1 className="page-heading text-2xl">{product.title}</h1>
          <p className="mt-4 leading-7 text-slate-600">{product.description}</p>
          <p className="mt-auto pt-8 text-2xl font-bold text-[#183b5b]">{Number(product.price).toLocaleString('ru-RU')} руб.</p>
          <Link to={`/request?productId=${product.id}`} className="btn-primary mt-5 w-full">
            Оформить заявку
          </Link>
        </div>
      </article>
    </div>
  );
}