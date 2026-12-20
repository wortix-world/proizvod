import { Link, NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  const navClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 transition-colors ${isActive ? 'bg-white/15 text-white' : 'text-slate-200 hover:bg-white/10 hover:text-white'}`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="app-header text-white">
        <div className="mx-auto flex w-[min(100%-2rem,1200px)] flex-wrap items-center justify-between gap-4 py-4">
          <Link to="/" className="flex items-center gap-3 font-bold">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-lg text-slate-900" aria-hidden="true">Т</span>
            <span className="leading-tight">
              <span className="block text-base sm:text-lg">Тираспольтрансгаз</span>
              <span className="mt-1 block text-xs font-medium text-slate-300">Оборудование и полиграфическая продукция</span>
            </span>
          </Link>
          <nav aria-label="Основная навигация" className="flex flex-wrap items-center gap-1 text-sm font-medium">
            <NavLink to="/" end className={navClass}>Каталог</NavLink>
            <NavLink to="/request" className={navClass}>Оставить заявку</NavLink>
            <NavLink to="/admin" className={navClass}>Панель управления</NavLink>
          </nav>
        </div>
      </header>
      <main className="app-main flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-[min(100%-2rem,1200px)] flex-wrap justify-between gap-2 py-4 text-xs text-slate-500">
          <span>Система учета оборудования и заявок</span>
          <span>Тираспольтрансгаз-Приднестровье</span>
        </div>
      </footer>
    </div>
  );
}