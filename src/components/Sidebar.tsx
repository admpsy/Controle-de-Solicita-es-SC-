/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  LayoutDashboard, 
  ClipboardList, 
  Package, 
  MapPin, 
  TrendingUp, 
  Users, 
  Settings, 
  History, 
  Menu, 
  ChevronLeft, 
  ChevronRight,
  Database,
  Briefcase,
  Boxes,
  Compass
} from "lucide-react";
import { UserRole } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
}

export default function Sidebar({ activeTab, setActiveTab, userRole }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    {
      group: "Operacional",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.GESTOR, UserRole.COMPRADOR, UserRole.ATENDENTE, UserRole.USUARIO] },
        { id: "solicitacoes", label: "Solicitações (SC)", icon: ClipboardList, roles: [UserRole.ADMIN, UserRole.GESTOR, UserRole.COMPRADOR, UserRole.ATENDENTE, UserRole.USUARIO] },
      ]
    },
    {
      group: "Configuração & Perfis",
      items: [
        { id: "usuarios", label: "Usuários & Permissões", icon: Users, roles: [UserRole.ADMIN, UserRole.GESTOR] },
        { id: "configuracoes", label: "Configurações & Auditoria", icon: Settings, roles: [UserRole.ADMIN, UserRole.GESTOR] },
      ]
    }
  ];

  return (
    <aside 
      className={`relative flex h-screen flex-col border-r border-gray-200 bg-tiger-blue text-slate-300 transition-all duration-300 no-print ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Logo Container */}
      <div className="flex h-16 items-center justify-between px-4 py-6 border-b border-slate-800">
        {!isCollapsed ? (
          <div className="flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-display font-extrabold text-white text-lg tracking-wider shadow-md shadow-blue-500/20">
              TR
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide uppercase font-display leading-none">Tiger Rentank</h2>
              <span className="text-[10px] text-slate-500 font-medium tracking-widest uppercase">ERP Compras</span>
            </div>
          </div>
        ) : (
          <div className="flex h-9 w-9 mx-auto items-center justify-center rounded-lg bg-blue-600 font-display font-extrabold text-white text-lg tracking-wider">
            TR
          </div>
        )}

        {/* Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-5 hidden md:flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 cursor-pointer"
        >
          {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </div>

      {/* Nav Menu Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {menuItems.map((group, groupIdx) => {
          // Filter items based on currently logged in role
          const visibleItems = group.items.filter(item => item.roles.includes(userRole));
          if (visibleItems.length === 0) return null;

          return (
            <div key={groupIdx} className="space-y-1.5">
              {!isCollapsed && (
                <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {group.group}
                </span>
              )}
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id || (item.id === "cadastros_produtos" && activeTab.startsWith("cadastros"));
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex w-full items-center rounded-lg px-3 py-2.5 text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? "bg-blue-600 text-white font-semibold shadow-sm shadow-blue-500/10"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      } ${isCollapsed ? "justify-center" : "space-x-3"}`}
                      title={item.label}
                    >
                      <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer Meta */}
      <div className="border-t border-slate-800 p-4">
        {!isCollapsed ? (
          <div className="rounded-lg bg-slate-950 p-3 text-[11px] text-slate-500">
            <p className="font-semibold text-slate-400">Tiger Rentank SC</p>
            <p className="mt-0.5">Versão 1.4.0 (Vite/Node)</p>
            <div className="mt-2 flex items-center space-x-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              <span>Banco: LocalStorage (Dureza)</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center text-slate-600">
            <Compass className="h-5 w-5 animate-spin-slow" />
          </div>
        )}
      </div>
    </aside>
  );
}
