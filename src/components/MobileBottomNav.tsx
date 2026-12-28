import { Bike, Building2, Cog, Home, Wrench } from 'lucide-react';
import type { NavRouteId } from './Navbar';

interface MobileBottomNavProps {
  activeRoute: NavRouteId;
}

const ITEMS: {
  id: NavRouteId;
  label: string;
  href: string;
  Icon: typeof Home;
}[] = [
  { id: 'home', label: 'Beranda', href: '#/', Icon: Home },
  { id: 'motor', label: 'Motor', href: '#/motor', Icon: Bike },
  { id: 'sparepart', label: 'Part', href: '#/sparepart', Icon: Cog },
  { id: 'servis', label: 'Servis', href: '#/servis', Icon: Wrench },
  { id: 'profil', label: 'Profil', href: '#/profil', Icon: Building2 },
];

export default function MobileBottomNav({ activeRoute }: MobileBottomNavProps) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Navigasi bawah mobile">
      {ITEMS.map(({ id, label, href, Icon }) => {
        const isActive = activeRoute === id;
        return (
          <a
            key={id}
            href={href}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={19} strokeWidth={isActive ? 2.25 : 1.8} />
            <span>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
