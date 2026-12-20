import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../../api/client';

const emptyProduct = { title: '', categoryId: '', price: '', description: '', imageUrl: '', available: true };

export default function ProductsAdminPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [catName, setCatName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);
  const productFormRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [cats, prods] = await Promise.all([apiRequest('/categories'), apiRequest('/products')]);
      setCategories(cats);
      setProducts(prods);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setActionError('');
    try {
      await apiRequest(editingCategoryId ? `/categories/${editingCategoryId}` : '/categories', {
        method: editingCategoryId ? 'PATCH' : 'POST',
        body: JSON.stringify({ name: catName.trim() }),
      });
      setCatName('');
      setEditingCategoryId(null);
      await load();
    } catch (e) {
      setActionError(`Не удалось ${editingCategoryId ? 'сохранить' : 'добавить'} категорию: ${e.message}`);
    }
  };

  const editCategory = (category) => {
    setCatName(category.name);
    setEditingCategoryId(category.id);
    setActionError('');
  };

  const cancelCategoryEdit = () => {
    setCatName('');
    setEditingCategoryId(null);
    setActionError('');
  };

  const deleteCategory = async (id) => {
    if (products.some((product) => String(product.categoryId) === String(id))) {
      setActionError('Нельзя удалить категорию, пока в ней есть продукция. Сначала удалите или переместите товары.');
      return;
    }
    setActionError('');
    try {
      await apiRequest(`/categories/${id}`, { method: 'DELETE' });
      if (editingCategoryId === id) {
        setEditingCategoryId(null);
        setCatName('');
      }
      await load();
    } catch (e) {
      setActionError(`Не удалось удалить категорию: ${e.message}`);
    }
  };

  const addProduct = async (e) => {
    e.preventDefault();
    if (!productForm.title.trim() || !productForm.categoryId || productForm.price === '' || !Number.isFinite(Number(productForm.price)) || Number(productForm.price) < 0) {
      setActionError('Укажите название, категорию и корректную цену продукции.');
      return;
    }
    setActionError('');
    try {
      await apiRequest(editingProductId ? `/products/${editingProductId}` : '/products', {
        method: editingProductId ? 'PATCH' : 'POST',
        body: JSON.stringify({
          ...productForm,
          title: productForm.title.trim(),
          categoryId: Number(productForm.categoryId),
          price: Number(productForm.price),
          imageUrl: productForm.imageUrl.trim(),
        }),
      });
      setProductForm(emptyProduct);
      setEditingProductId(null);
      await load();
    } catch (e) {
      setActionError(`Не удалось ${editingProductId ? 'сохранить' : 'добавить'} продукцию: ${e.message}`);
    }
  };

  const editProduct = (product) => {
    setProductForm({
      title: product.title,
      categoryId: String(product.categoryId),
      price: String(product.price),
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      available: Boolean(product.available),
    });
    setEditingProductId(product.id);
    setActionError('');
    productFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const cancelProductEdit = () => {
    setEditingProductId(null);
    setProductForm(emptyProduct);
    setActionError('');
  };

  const toggleAvailable = async (product) => {
    setActionError('');
    try {
      const updatedProduct = await apiRequest(`/products/${product.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ available: !product.available }),
      });
      setProducts((current) =>
        current.map((item) => (item.id === updatedProduct.id ? updatedProduct : item))
      );
    } catch (e) {
      setActionError(`Не удалось изменить доступность продукции: ${e.message}`);
    }
  };

  const deleteProduct = async (id) => {
    setActionError('');
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      if (editingProductId === id) {
        setEditingProductId(null);
        setProductForm(emptyProduct);
      }
      await load();
    } catch (e) {
      setActionError(`Не удалось удалить продукцию: ${e.message}`);
    }
  };

  if (loading) return <div className="notice" role="status">Загружаем данные каталога...</div>;
  if (error) return <div className="notice notice-error" role="alert">Не удалось загрузить данные каталога: {error}</div>;

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Содержание каталога</p>
        <h1 className="page-heading">Продукция и категории</h1>
        <p className="page-subtitle">Добавляйте позиции и управляйте тем, что отображается в публичном каталоге.</p>
      </div>
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}

      <section ref={productFormRef} className="surface space-y-4 p-5">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Категории</h2>
          <p className="mt-1 text-sm text-slate-500">Сначала создайте категорию, чтобы добавить в неё продукцию.</p>
        </div>
        <form onSubmit={addCategory} className="flex gap-2">
          <input required placeholder="Название категории" value={catName} onChange={(e) => setCatName(e.target.value)} className="form-control flex-1" />
          <button className="btn-primary">{editingCategoryId ? 'Сохранить' : 'Добавить'}</button>
          {editingCategoryId && <button type="button" onClick={cancelCategoryEdit} className="btn-secondary">Отменить</button>}
        </form>
        <ul className="divide-y divide-slate-100">
          {categories.map((category) => (
            <li key={category.id} className="flex items-center justify-between py-2">
              <span>{category.name}</span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => editCategory(category)} className="text-sm font-semibold text-sky-800 hover:text-sky-950">Изменить</button>
                <button type="button" onClick={() => deleteCategory(category.id)} className="text-sm font-semibold text-red-600 hover:text-red-800">Удалить</button>
              </div>
            </li>
          ))}
          {categories.length === 0 && <li className="py-3 text-sm text-slate-500">Категорий пока нет.</li>}
        </ul>
      </section>

      <section className="surface space-y-4 p-5">
        <div>
          <h2 id="product-form-title" className="text-lg font-bold text-slate-800">{editingProductId ? 'Редактировать продукцию' : 'Добавить продукцию'}</h2>
          <p className="mt-1 text-sm text-slate-500">Название, категория и цена обязательны. Изображение можно добавить ссылкой.</p>
        </div>
        <form onSubmit={addProduct} className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input required placeholder="Название *" value={productForm.title} onChange={(e) => setProductForm({ ...productForm, title: e.target.value })} className="form-control" />
          <select required value={productForm.categoryId} onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })} className="form-control">
            <option value="">Категория</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <input required type="number" min="0" step="0.01" placeholder="Цена, руб. *" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} className="form-control" />
          <input type="url" placeholder="Ссылка на изображение (необязательно)" value={productForm.imageUrl} onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })} className="form-control" />
          <textarea placeholder="Описание продукции" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} className="form-control md:col-span-2" rows="3" />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={productForm.available} onChange={(e) => setProductForm({ ...productForm, available: e.target.checked })} />
            В наличии
          </label>
          <div className="flex flex-wrap gap-2">
            <button disabled={categories.length === 0} className="btn-primary disabled:opacity-50">{editingProductId ? 'Сохранить изменения' : 'Добавить продукцию'}</button>
            {editingProductId && <button type="button" onClick={cancelProductEdit} className="btn-secondary">Отменить</button>}
          </div>
          {categories.length === 0 && <p className="text-sm text-amber-800 md:col-span-2">Чтобы добавить позицию, сначала создайте категорию.</p>}
        </form>

        <div className="table-wrap">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="p-3">Название</th>
                <th className="p-3">Цена</th>
                <th className="p-3">Наличие</th>
                <th className="p-3">Действия</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t">
                  <td className="p-3">{product.title}</td>
                  <td className="p-3">{Number(product.price).toLocaleString('ru-RU')} руб.</td>
                  <td className="p-3">
                    <button type="button" onClick={() => toggleAvailable(product)} className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-800 hover:bg-sky-100">
                      {product.available ? 'В наличии' : 'Под заказ'}
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => editProduct(product)} className="text-sm font-semibold text-sky-800 hover:text-sky-950">Изменить</button>
                      <button type="button" onClick={() => deleteProduct(product.id)} className="text-sm font-semibold text-red-600 hover:text-red-800">Удалить</button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan="4" className="p-6 text-center text-slate-500">В каталоге пока нет продукции.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
