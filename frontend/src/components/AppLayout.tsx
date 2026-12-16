import {
  ArrowLeftRight,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Tags,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useOnboardingTour } from '../hooks/useOnboardingTour';
import { OnboardingTour } from './OnboardingTour';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, tour: 'nav-dashboard' },
  { to: '/transactions', label: 'Transações', icon: ArrowLeftRight, tour: 'nav-transactions' },
  { to: '/categories', label: 'Categorias', icon: Tags, tour: 'nav-categories' },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const tour = useOnboardingTour();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <span className="text-base font-bold text-slate-900">
              Gestão Financeira
            </span>
            <nav className="flex items-center gap-1 sm:gap-2">
              {navItems.map(({ to, label, icon: Icon, tour: tourId }) => (
                <NavLink
                  key={to}
                  to={to}
                  data-tour={tourId}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={tour.startTour}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Tutorial</span>
            </button>
            <span className="hidden text-sm text-slate-600 md:inline">
              {user?.name}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
      <OnboardingTour
        isOpen={tour.isOpen}
        stepIndex={tour.stepIndex}
        totalSteps={tour.totalSteps}
        step={tour.currentStep}
        targetRect={tour.targetRect}
        onNext={tour.nextStep}
        onPrev={tour.prevStep}
        onClose={tour.closeTour}
      />
    </div>
  );
}
