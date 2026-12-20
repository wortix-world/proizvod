import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';

export default function CatalogPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([apiRequest('/categories'), apiRequest('/products')])
      .then(([cats, prods]) => {
        setCategories(cats);
        setProducts(prods);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = categoryId
    ? products.filter((p) => String(p.categoryId) === String(categoryId))
    : products;
  const visibleProducts = filtered.filter((product) =>
    product.title.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru'))
  );

  if (loading) return <div className="notice" role="status">Загружаем каталог продукции...</div>;
  if (error) return <div className="notice notice-error" role="alert">Не удалось загрузить каталог: {error}</div>;

  return (
    <div className="space-y-6">
      <section className="surface overflow-hidden bg-gradient-to-r from-[#e7f0f7] to-white p-6 sm:p-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Для подразделений и филиалов</p>
        <h1 className="page-heading">Полиграфическая продукция</h1>
        <p className="page-subtitle max-w-2xl">Выберите нужные бланки и технические материалы, чтобы оформить заявку на заказ.</p>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Каталог</h2>
          <p className="mt-1 text-sm text-slate-500">{visibleProducts.length} позиций</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(210px,1fr)_220px]">
          <label className="sr-only" htmlFor="catalog-search">Поиск продукции</label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Найти продукцию"
            className="form-control"
          />
          <label className="sr-only" htmlFor="catalog-category">Категория продукции</label>
        <select
          id="catalog-category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="form-control"
        >
          <option value="">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleProducts.map((p) => (
          <article key={p.id} className="product-card surface flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
            <img
              src={p.imageUrl || '/product-placeholder.svg'}
              alt={p.title}
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/product-placeholder.svg'; }}
              className="product-image h-48"
            />
            <div className="flex flex-1 flex-col p-5">
              <span className={`mb-3 w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${p.available ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                {p.available ? 'В наличии' : 'Под заказ'}
              </span>
              <h3 className="font-semibold leading-snug text-slate-900">{p.title}</h3>
              <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-slate-600">{p.description}</p>
              <p className="mt-4 text-xl font-bold text-[#183b5b]">{Number(p.price).toLocaleString('ru-RU')} руб.</p>
              <div className="mt-4 flex gap-2">
                <Link
                  to={`/product/${p.id}`}
                  className="btn-secondary flex-1 text-sm"
                >
                  Подробнее
                </Link>
                <Link
                  to={`/request?productId=${p.id}`}
                  className="btn-primary flex-1 text-sm"
                >
                  Заказать
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      {visibleProducts.length === 0 && (
        <div className="notice text-center">
          {products.length === 0 ? 'Пока нет опубликованной продукции.' : 'Ничего не найдено. Измените поисковый запрос или категорию.'}
        </div>
      )}
    </div>
  );
}