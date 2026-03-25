import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Search, 
  PlusCircle, 
  User, 
  Bell,
  ShoppingBag,
  Package,
  Settings,
  X,
  Menu
} from 'lucide-react';

interface MobileNavigationProps {
  currentUser: any;
  unreadNotifications?: number;
}

const MobileNavigation: React.FC<MobileNavigationProps> = ({
  currentUser,
  unreadNotifications = 0
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const navigationItems = [
    {
      label: 'Home',
      href: '/',
      icon: <Home size={20} />,
      active: location.pathname === '/'
    },
    {
      label: 'Marketplace',
      href: '/marketplace',
      icon: <Search size={20} />,
      active: location.pathname === '/marketplace'
    },
    {
      label: 'Sell',
      href: '/sell',
      icon: <PlusCircle size={20} />,
      active: location.pathname === '/sell'
    },
    {
      label: 'My Trades',
      href: '/dashboard',
      icon: <Package size={20} />,
      active: location.pathname === '/dashboard'
    },
    {
      label: 'Profile',
      href: '/profile',
      icon: <User size={20} />,
      active: location.pathname === '/profile'
    }
  ];

  const menuItems = [
    ...navigationItems,
    {
      label: 'Notifications',
      href: '/notifications',
      icon: <Bell size={20} />,
      active: location.pathname === '/notifications',
      badge: unreadNotifications
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: <Settings size={20} />,
      active: location.pathname === '/settings'
    }
  ];

  return (
    <>
      {/* Mobile Top Bar - visible on mobile only */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-xl border-b border-white/10 safe-area-top">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 cta-gradient rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg">
              AS
            </div>
            <span className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-emerald-400 heading-font">
              AfroSwap
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <Link
              to="/notifications"
              className="relative p-2 glass-button rounded-xl touch-target"
            >
              <Bell size={20} />
              {unreadNotifications > 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                </div>
              )}
            </Link>

            {/* Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 glass-button rounded-xl touch-target"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation - visible on mobile only */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-xl border-t border-white/10 safe-area-bottom">
        <div className="grid grid-cols-5 gap-1 p-2">
          {navigationItems.map((item, index) => (
            <Link
              key={index}
              to={item.href}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all touch-target ${
                item.active
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span className="text-xs font-medium mt-1 leading-tight">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Full Screen Menu Overlay */}
      {isMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl">
          <div className="flex flex-col h-full safe-area-top safe-area-bottom">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 cta-gradient rounded-xl flex items-center justify-center text-white font-bold shadow-lg">
                  {currentUser?.name?.[0] || 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{currentUser?.name || 'User'}</h3>
                  <p className="text-sm text-gray-400 capitalize">{currentUser?.role?.toLowerCase() || 'member'}</p>
                </div>
              </div>
              
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 glass-button rounded-xl touch-target"
              >
                <X size={24} />
              </button>
            </div>

            {/* Menu Items */}
            <div className="flex-1 overflow-y-auto mobile-scroll p-6">
              <nav className="space-y-2">
                {menuItems.map((item, index) => (
                  <Link
                    key={index}
                    to={item.href}
                    className={`flex items-center justify-between p-4 rounded-2xl transition-all touch-target ${
                      item.active
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {item.icon}
                      <span className="font-medium text-lg">{item.label}</span>
                    </div>
                    
                    {item.badge && item.badge > 0 && (
                      <div className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] text-center">
                        {item.badge > 99 ? '99+' : item.badge}
                      </div>
                    )}
                  </Link>
                ))}
              </nav>

              {/* User Actions */}
              <div className="mt-12 pt-6 border-t border-white/10 space-y-2">
                <Link
                  to="/verification"
                  className="flex items-center gap-4 p-4 rounded-2xl text-gray-300 hover:text-white hover:bg-white/5 transition-all touch-target"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500" />
                  <span className="font-medium">Verify Account</span>
                </Link>
                
                <Link
                  to="/help"
                  className="flex items-center gap-4 p-4 rounded-2xl text-gray-300 hover:text-white hover:bg-white/5 transition-all touch-target"
                >
                  <div className="w-5 h-5 rounded-full bg-blue-500" />
                  <span className="font-medium">Help & Support</span>
                </Link>
                
                <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-gray-300 hover:text-red-400 hover:bg-red-500/5 transition-all touch-target">
                  <div className="w-5 h-5 rounded-full bg-red-500" />
                  <span className="font-medium">Sign Out</span>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/10 text-center">
              <p className="text-xs text-gray-500">
                AfroSwap v1.0.0 • Made for Africa
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Hook for mobile detection
export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  return isMobile;
};

// Hook for safe area insets
export const useSafeAreaInsets = () => {
  const [insets, setInsets] = useState({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateInsets = () => {
      const style = getComputedStyle(document.documentElement);
      setInsets({
        top: parseInt(style.getPropertyValue('--safe-area-inset-top') || '0'),
        bottom: parseInt(style.getPropertyValue('--safe-area-inset-bottom') || '0'),
        left: parseInt(style.getPropertyValue('--safe-area-inset-left') || '0'),
        right: parseInt(style.getPropertyValue('--safe-area-inset-right') || '0'),
      });
    };

    updateInsets();
    
    // Update on orientation change
    window.addEventListener('orientationchange', updateInsets);
    
    return () => window.removeEventListener('orientationchange', updateInsets);
  }, []);

  return insets;
};

export default MobileNavigation;