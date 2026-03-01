import { Outlet, NavLink } from 'react-router';
import { motion } from 'motion/react';
import { Calendar, BookOpen, PenTool, Target, Settings as SettingsIcon, Leaf } from 'lucide-react';
import FluidBall from './FluidBall';
import { useEffect, useState } from 'react';

export default function Layout() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-[#e8f5e9] text-[#2e7d32] overflow-hidden relative selection:bg-[#a5d6a7]/50">
      {/* Aurora Glow Background */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 opacity-40 mix-blend-multiply"
        animate={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(165, 214, 167, 0.4), transparent 40%)`,
        }}
        transition={{ type: 'tween', ease: 'backOut', duration: 0.5 }}
      />

      <div className="flex h-screen relative z-10">
        {/* Sidebar */}
        <aside className="w-64 border-r border-[#a5d6a7]/40 bg-white/40 backdrop-blur-xl flex flex-col">
          <div className="p-6 flex items-center gap-2">
            <Leaf className="text-[#4caf50]" size={24} />
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-[#1b5e20] font-serif">
                AuraMind
              </h1>
              <p className="text-xs text-[#43a047] mt-1">Digital Twin System</p>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-2 mt-4">
            <NavItem to="/" icon={<Calendar size={18} />} label="Workspace" />
            <NavItem to="/memos" icon={<PenTool size={18} />} label="Memos" />
            <NavItem to="/diary" icon={<BookOpen size={18} />} label="Deep Diary" />
            <NavItem to="/learning" icon={<Target size={18} />} label="Learning" />
          </nav>

          <div className="p-4 border-t border-[#a5d6a7]/40">
            <NavItem to="/settings" icon={<SettingsIcon size={18} />} label="Settings" />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-8 h-full">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Fluid Ball AI Assistant */}
      <FluidBall />
    </div>
  );
}

function NavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-[24px] text-sm font-medium transition-all duration-300 ${
          isActive
            ? 'bg-white/80 text-[#1b5e20] shadow-sm border border-[#a5d6a7]/50'
            : 'text-[#388e3c] hover:bg-white/50 hover:text-[#1b5e20]'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}
