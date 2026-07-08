/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Bell, 
  Sun, 
  Moon, 
  Shield, 
  ChevronDown, 
  User as UserIcon,
  CheckCircle2,
  AlertTriangle,
  Clock,
  LogOut,
  Sliders,
  Settings
} from "lucide-react";
import { User, UserRole, Notification } from "../types";

interface HeaderProps {
  currentUser: User;
  onLogout: () => void;
  notifications: Notification[];
  onMarkNotificationAsRead: (id: string) => void;
  onClearNotifications: () => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  activeTab: string;
}

export default function Header({
  currentUser,
  onLogout,
  notifications,
  onMarkNotificationAsRead,
  onClearNotifications,
  darkMode,
  setDarkMode,
  activeTab
}: HeaderProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadNotifications = notifications.filter(n => !n.lida);

  const getBreadcrumb = () => {
    switch (activeTab) {
      case "dashboard": return "Dashboard Geral";
      case "solicitacoes": return "Controle de Solicitações (SC)";
      case "cadastros_produtos": return "Cadastro de Produtos";
      case "cadastros_cc": return "Centros de Custo";
      case "cadastros_locais": return "Locais de Entrega";
      case "usuarios": return "Controle de Acesso & Perfis";
      case "configuracoes": return "Configurações do Sistema";
      default: return "Dashboard";
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white/90 px-6 backdrop-blur-md transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/90 no-print">
      
      {/* Breadcrumb / Section Name */}
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-400 dark:text-slate-500">Tiger Rentank</span>
        <span className="text-gray-300 dark:text-slate-700">/</span>
        <h1 className="text-sm font-semibold text-gray-800 dark:text-slate-200 font-display">
          {getBreadcrumb()}
        </h1>
      </div>

      {/* Right Action Items */}
      <div className="flex items-center space-x-4">
        
        {/* LIGHT / DARK TOGGLE */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all cursor-pointer"
          title="Alternar Tema"
          id="theme-toggle-btn"
        >
          {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* NOTIFICATIONS */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserDropdown(false);
            }}
            className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all cursor-pointer"
            id="notifications-toggle-btn"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse">
                {unreadNotifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-100 bg-white shadow-lg ring-1 ring-black/5 dark:border-slate-800 dark:bg-slate-900 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-slate-800">
                <span className="font-semibold text-gray-900 dark:text-slate-100 text-xs font-display">Notificações</span>
                {unreadNotifications.length > 0 && (
                  <button
                    onClick={onClearNotifications}
                    className="text-[10px] font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
                  >
                    Marcar todas como lidas
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-400 dark:text-slate-500">
                    Nenhuma notificação por enquanto.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => onMarkNotificationAsRead(notif.id)}
                      className={`flex items-start gap-3 border-b border-gray-50/50 px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50 dark:border-slate-800/30 ${
                        !notif.lida ? "bg-blue-50/30 dark:bg-blue-950/20" : ""
                      }`}
                    >
                      <div className="mt-0.5">
                        {notif.tipo === "sucesso" && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        {notif.tipo === "alerta" && <Bell className="h-4 w-4 text-amber-500" />}
                        {notif.tipo === "atraso" && <AlertTriangle className="h-4 w-4 text-red-500" />}
                        {notif.tipo === "info" && <Clock className="h-4 w-4 text-blue-500" />}
                      </div>
                      <div className="flex-1">
                        <p className={`text-xs text-gray-700 dark:text-slate-300 ${!notif.lida ? "font-medium" : ""}`}>
                          {notif.mensagem}
                        </p>
                        <span className="text-[10px] text-gray-400 dark:text-slate-500 mt-1 block">
                          {notif.data} às {notif.hora}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* PROFILE / ROLE SWITCHER */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserDropdown(!showUserDropdown);
              setShowNotifications(false);
            }}
            className="flex items-center space-x-3 rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
            id="user-dropdown-btn"
          >
            {currentUser.foto ? (
              <img
                src={currentUser.foto}
                alt={currentUser.nome}
                className="h-8 w-8 rounded-lg object-cover ring-2 ring-blue-500/10"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-slate-300">
                <UserIcon className="h-4 w-4" />
              </div>
            )}
            <div className="hidden text-left md:block">
              <p className="text-xs font-semibold text-gray-800 dark:text-slate-200">{currentUser.nome}</p>
              <div className="flex items-center space-x-1">
                <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400">{currentUser.role}</span>
                <ChevronDown className="h-3 w-3 text-gray-400" />
              </div>
            </div>
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl border border-gray-100 bg-white p-3 shadow-lg ring-1 ring-black/5 dark:border-slate-800 dark:bg-slate-900 animate-in fade-in slide-in-from-top-2 duration-150 space-y-3">
              <div className="flex items-center space-x-3 pb-2 border-b border-gray-150 dark:border-slate-800">
                {currentUser.foto ? (
                  <img
                    src={currentUser.foto}
                    alt={currentUser.nome}
                    className="h-10 w-10 rounded-lg object-cover ring-2 ring-blue-500/10"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-slate-300">
                    <UserIcon className="h-5 w-5" />
                  </div>
                )}
                <div className="truncate">
                  <p className="text-xs font-bold text-gray-850 dark:text-slate-250 truncate">{currentUser.nome}</p>
                  <p className="text-[10px] text-gray-500 truncate">{currentUser.email}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-650 dark:text-slate-350">
                <div className="flex justify-between">
                  <span className="text-gray-400">Cargo:</span>
                  <span className="font-medium text-gray-700 dark:text-slate-300 truncate text-right max-w-[150px]">{currentUser.cargo || "Não Informado"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Setor:</span>
                  <span className="font-medium text-gray-700 dark:text-slate-300 truncate text-right max-w-[150px]">{currentUser.departamento || "Não Informado"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Perfil ERP:</span>
                  <span className="font-bold text-blue-650 dark:text-blue-400">{currentUser.role}</span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-2 dark:border-slate-800">
                <button
                  onClick={() => {
                    setShowUserDropdown(false);
                    onLogout();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 p-2.5 text-xs font-semibold text-red-650 dark:text-red-400 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sair do Sistema</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
