/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  getStoredData, 
  saveStoredData, 
  initializeLocalStorage,
  initialUsers,
  initialProducts,
  initialCostCenters,
  initialDeliveryLocations,
  initialRequests,
  initialLogs,
  initialNotifications,
  defaultConfig
} from "./data/mockData";
import { 
  loadAllCollectionsFromFirestore, 
  saveDocument, 
  deleteDocument 
} from "./lib/db";
import { 
  User, 
  UserRole, 
  Product, 
  CostCenter, 
  DeliveryLocation, 
  PurchaseRequest, 
  SystemLog, 
  Notification, 
  SystemConfig 
} from "./types";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import SolicitacoesView from "./components/SolicitacoesView";
import UsuariosView from "./components/UsuariosView";
import ConfiguracoesView from "./components/ConfiguracoesView";
import { 
  Building2, 
  Lock, 
  User as UserIcon, 
  AlertCircle, 
  CheckCircle, 
  X, 
  Key,
  Database,
  ArrowRight
} from "lucide-react";

export default function App() {
  const [loadingFirestore, setLoadingFirestore] = useState(true);

  // LOAD STATE
  const [data, setData] = useState(() => getStoredData());

  // BOOTSTRAP DATABASES
  useEffect(() => {
    initializeLocalStorage();
    async function initDb() {
      try {
        const firestoreData = await loadAllCollectionsFromFirestore();
        setData(firestoreData);
      } catch (error) {
        console.error("Erro ao carregar dados do Firestore:", error);
      } finally {
        setLoadingFirestore(false);
      }
    }
    initDb();
  }, []);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("tiger_current_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("tiger_dark_mode");
    return saved === "true";
  });

  // LOGIN & SIGNUP STATE
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState("");

  // New Signup & Verification States
  const [authMode, setAuthMode] = useState<"login" | "signup" | "confirm_email">("login");
  const [signupNome, setSignupNome] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupLogin, setSignupLogin] = useState("");
  const [signupCargo, setSignupCargo] = useState("");
  const [signupDepto, setSignupDepto] = useState("");
  const [signupPass, setSignupPass] = useState("");
  const [signupRole, setSignupRole] = useState<UserRole>(UserRole.USUARIO);
  const [generatedCode, setGeneratedCode] = useState("");
  const [userEnteredCode, setUserEnteredCode] = useState("");
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  // TOAST NOTIFICATIONS STATE
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: string }>>([]);

  // DYNAMIC THEME SYSTEM
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("tiger_dark_mode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("tiger_dark_mode", "false");
    }
  }, [darkMode]);

  // Synchronize current user in localStorage to prevent logout on page refresh
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("tiger_current_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("tiger_current_user");
    }
  }, [currentUser]);

  // RELOAD DYNAMIC COMPONENT LISTENER
  const syncState = (key: string, updatedData: any) => {
    saveStoredData(key, updatedData);
    setData(getStoredData());
  };

  // TOAST TRIGGER HELPER
  const triggerToast = (message: string, type: "sucesso" | "alerta" | "atraso" | "info" = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Automatically dismiss after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  // SYSTEM LOG REGISTER HELPER
  const registerAuditLog = (action: string, overrideUser?: User) => {
    const userToLog = overrideUser || currentUser;
    if (!userToLog) return;

    const newLog: SystemLog = {
      id: `L-${Date.now()}`,
      usuario: userToLog.nome,
      role: userToLog.role,
      data: "2026-07-08",
      hora: "08:16",
      acao: action,
      ip: "192.168.1.1"
    };

    const updatedLogs = [newLog, ...data.logs];
    syncState("tiger_logs", updatedLogs);
    saveDocument("logs", newLog.id, newLog).catch(console.error);
  };

  // SYSTEM NOTIFICATION REGISTER HELPER
  const registerNotification = (message: string, type: "sucesso" | "alerta" | "atraso" | "info", scNo?: string) => {
    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      mensagem: message,
      tipo: type,
      data: "2026-07-08",
      hora: "08:16",
      lida: false,
      scNumero: scNo
    };

    const updatedNotifications = [newNotif, ...data.notifications];
    syncState("tiger_notifications", updatedNotifications);
    saveDocument("notifications", newNotif.id, newNotif).catch(console.error);
    triggerToast(message, type);
  };

  // LOGIN ACTIONS
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    // Find user in database by login or email
    const foundUser = data.users.find(
      u => (u.login.toLowerCase() === loginUser.trim().toLowerCase() || u.email.toLowerCase() === loginUser.trim().toLowerCase()) && u.status === "Ativo"
    );

    if (foundUser) {
      setCurrentUser(foundUser);
      registerAuditLog("Autenticação efetuada com sucesso", foundUser);
      triggerToast(`Bem vindo de volta, ${foundUser.nome}!`, "sucesso");
    } else {
      setLoginError("Usuário não encontrado, inativo ou senha inválida.");
    }
  };

  // SIGNUP SUBMIT
  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!signupEmail.trim() || !signupPass) {
      setLoginError("E-mail e senha são obrigatórios.");
      return;
    }

    const derivedLogin = signupEmail.split("@")[0].toLowerCase().trim();

    // Check if user already exists
    const exists = data.users.some(
      u => u.login.toLowerCase() === derivedLogin || u.email.toLowerCase() === signupEmail.trim().toLowerCase()
    );
    if (exists) {
      setLoginError("Código de Usuário ou E-mail já cadastrado no sistema.");
      return;
    }

    // Generate random 6-digit confirmation code
    const randomCode = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedCode(randomCode);

    // Derive display name nicely from email prefix
    const rawName = signupEmail.split("@")[0].replace(/[._-]/g, " ");
    const defaultName = rawName.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

    // Create pending user
    const newPendingUser: User = {
      id: `U-${Date.now()}`,
      nome: defaultName,
      login: derivedLogin,
      email: signupEmail.trim(),
      telefone: "(11) 99999-9999",
      cargo: "Colaborador",
      departamento: "Suprimentos",
      status: "Ativo",
      role: UserRole.USUARIO,
      foto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"
    };

    setPendingUser(newPendingUser);
    setAuthMode("confirm_email");
    triggerToast("E-mail de confirmação enviado! Verifique o painel simulador.", "info");
  };

  // EMAIL CONFIRMATION SUBMIT
  const handleConfirmCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userEnteredCode === generatedCode) {
      if (pendingUser) {
        const updatedUsers = [...data.users, pendingUser];
        syncState("tiger_users", updatedUsers);
        saveDocument("users", pendingUser.id, pendingUser).catch(console.error);
        setCurrentUser(pendingUser);
        registerAuditLog("Cadastro de novo usuário com validação de e-mail efetuado com sucesso", pendingUser);
        triggerToast(`Sua conta foi ativada! Bem-vindo(a), ${pendingUser.nome}!`, "sucesso");
        
        // Reset state variables
        setAuthMode("login");
        setSignupNome("");
        setSignupEmail("");
        setSignupLogin("");
        setSignupCargo("");
        setSignupDepto("");
        setSignupPass("");
        setSignupRole(UserRole.USUARIO);
        setGeneratedCode("");
        setUserEnteredCode("");
        setPendingUser(null);
      }
    } else {
      triggerToast("Código de confirmação incorreto. Verifique o código no painel de simulação.", "atraso");
    }
  };

  // GOOGLE LOGIN HANDLER
  const handleGoogleLogin = (email: string, name: string) => {
    let foundUser = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!foundUser) {
      const isAdm = email === "admpsy46@gmail.com";
      const newGoogleUser: User = {
        id: `U-${Date.now()}`,
        nome: name,
        login: email.split("@")[0],
        email: email,
        telefone: "(11) 99999-0000",
        cargo: isAdm ? "Administrador de SC" : "Colaborador Suprimentos",
        departamento: isAdm ? "Tecnologia da Informação" : "Suprimentos",
        status: "Ativo",
        role: isAdm ? UserRole.ADMIN : UserRole.USUARIO
      };
      
      const updatedUsers = [...data.users, newGoogleUser];
      syncState("tiger_users", updatedUsers);
      saveDocument("users", newGoogleUser.id, newGoogleUser).catch(console.error);
      foundUser = newGoogleUser;
    }
    
    setCurrentUser(foundUser);
    registerAuditLog("Autenticação efetuada com sucesso via Google Account API", foundUser);
    triggerToast(`Conectado com o Google como ${foundUser.nome}`, "sucesso");
    setShowGoogleModal(false);
  };

  const handleLogout = () => {
    if (currentUser) {
      registerAuditLog("Sessão finalizada pelo usuário");
    }
    setCurrentUser(null);
    setLoginUser("");
    setLoginPass("");
    triggerToast("Sessão encerrada.", "info");
  };

  // NOTIFICATION ACTIONS
  const handleMarkNotificationRead = (id: string) => {
    const updated = data.notifications.map(n => {
      if (n.id === id) {
        const next = { ...n, lida: true };
        saveDocument("notifications", id, next).catch(console.error);
        return next;
      }
      return n;
    });
    syncState("tiger_notifications", updated);
  };

  const handleClearNotifications = () => {
    const updated = data.notifications.map(n => {
      if (!n.lida) {
        const next = { ...n, lida: true };
        saveDocument("notifications", n.id, next).catch(console.error);
        return next;
      }
      return n;
    });
    syncState("tiger_notifications", updated);
    triggerToast("Todas as notificações marcadas como lidas.", "sucesso");
  };

  // ACTIONS FOR DATABASES CRUD

  // Purchase Requests
  const handleAddRequest = (req: PurchaseRequest) => {
    const updated = [req, ...data.requests];
    syncState("tiger_requests", updated);
    saveDocument("requests", req.id, req).catch(console.error);
    registerAuditLog(`Abertura da Solicitação de Compras ${req.numeroSC}`);
    registerNotification(
      `Nova solicitação de compra ${req.numeroSC} criada por ${req.solicitanteNome}.`,
      "info",
      req.numeroSC
    );
  };

  const handleUpdateRequest = (req: PurchaseRequest) => {
    const updated = data.requests.map(r => r.id === req.id ? req : r);
    syncState("tiger_requests", updated);
    saveDocument("requests", req.id, req).catch(console.error);
    registerAuditLog(`Alteração de parâmetros na SC ${req.numeroSC}`);
  };

  const handleDeleteRequest = (id: string) => {
    const req = data.requests.find(r => r.id === id);
    const updated = data.requests.filter(r => r.id !== id);
    syncState("tiger_requests", updated);
    deleteDocument("requests", id).catch(console.error);
    if (req) {
      registerAuditLog(`Exclusão física permanente da SC ${req.numeroSC}`);
    }
  };

  // Products
  const handleAddProduct = (prod: Product) => {
    const updated = [prod, ...data.products];
    syncState("tiger_products", updated);
    saveDocument("products", prod.id, prod).catch(console.error);
    registerAuditLog(`Inclusão de produto catalogado SKU: ${prod.codigo}`);
  };

  const handleUpdateProduct = (prod: Product) => {
    const updated = data.products.map(p => p.id === prod.id ? prod : p);
    syncState("tiger_products", updated);
    saveDocument("products", prod.id, prod).catch(console.error);
    registerAuditLog(`Edição de dados no produto SKU: ${prod.codigo}`);
  };

  // Cost Centers
  const handleAddCostCenter = (cc: CostCenter) => {
    const updated = [cc, ...data.costCenters];
    syncState("tiger_cost_centers", updated);
    saveDocument("costCenters", cc.id, cc).catch(console.error);
    registerAuditLog(`Inclusão de Centro de Custos: ${cc.codigo}`);
  };

  const handleUpdateCostCenter = (cc: CostCenter) => {
    const updated = data.costCenters.map(c => c.id === cc.id ? cc : c);
    syncState("tiger_cost_centers", updated);
    saveDocument("costCenters", cc.id, cc).catch(console.error);
    registerAuditLog(`Edição de dados no Centro de Custos: ${cc.codigo}`);
  };

  // Delivery Locations
  const handleAddLocation = (loc: DeliveryLocation) => {
    const updated = [loc, ...data.locations];
    syncState("tiger_locations", updated);
    saveDocument("locations", loc.id, loc).catch(console.error);
    registerAuditLog(`Inclusão de Local de Entrega: ${loc.codigo}`);
  };

  const handleUpdateLocation = (loc: DeliveryLocation) => {
    const updated = data.locations.map(l => l.id === loc.id ? loc : l);
    syncState("tiger_locations", updated);
    saveDocument("locations", loc.id, loc).catch(console.error);
    registerAuditLog(`Edição de dados no Local de Entrega: ${loc.codigo}`);
  };

  // Users Management
  const handleAddUser = (user: User) => {
    const updated = [user, ...data.users];
    syncState("tiger_users", updated);
    saveDocument("users", user.id, user).catch(console.error);
    registerAuditLog(`Cadastro de novo usuário ERP: ${user.login}`);
  };

  const handleUpdateUser = (user: User) => {
    const updated = data.users.map(u => u.id === user.id ? user : u);
    syncState("tiger_users", updated);
    saveDocument("users", user.id, user).catch(console.error);
    registerAuditLog(`Edição cadastral no usuário ERP: ${user.login}`);
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = data.users.find(u => u.id === userId);
    if (userToDelete) {
      const updated = data.users.filter(u => u.id !== userId);
      syncState("tiger_users", updated);
      deleteDocument("users", userId).catch(console.error);
      registerAuditLog(`Remoção física permanente do usuário ERP: ${userToDelete.login}`);
      triggerToast(`Usuário ${userToDelete.nome} removido com sucesso!`, "sucesso");
    }
  };

  // Global Config
  const handleUpdateConfig = (conf: SystemConfig) => {
    syncState("tiger_config", conf);
    saveDocument("config", "system", conf).catch(console.error);
    registerAuditLog(`Alteração de parâmetros de negócio e SLA corporativos`);
  };

  // Hard Reset Seed
  const handleResetDatabase = async () => {
    if (confirm("Tem certeza que deseja redefinir toda a base de dados online para o padrão de fábrica?")) {
      setLoadingFirestore(true);
      try {
        localStorage.clear();
        initializeLocalStorage();

        const promises = [
          ...initialUsers.map(u => saveDocument("users", u.id, u)),
          ...initialProducts.map(p => saveDocument("products", p.id, p)),
          ...initialCostCenters.map(cc => saveDocument("costCenters", cc.id, cc)),
          ...initialDeliveryLocations.map(loc => saveDocument("locations", loc.id, loc)),
          saveDocument("config", "system", defaultConfig)
        ];
        await Promise.all(promises);

        const firestoreData = await loadAllCollectionsFromFirestore();
        setData(firestoreData);
        triggerToast("Base de dados online redefinida com sucesso!", "sucesso");
      } catch (error) {
        console.error("Erro ao redefinir base de dados online:", error);
        triggerToast("Falha ao redefinir base de dados online.", "alerta");
      } finally {
        setLoadingFirestore(false);
      }
    }
  };

  // LOADING SCREEN FOR FIRESTORE
  if (loadingFirestore) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-900/10 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-900/10 blur-3xl animate-pulse"></div>

        <div className="z-10 text-center space-y-5 bg-slate-900/80 border border-slate-800 p-8 rounded-2xl shadow-2xl backdrop-blur-md max-w-sm w-full mx-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 font-display font-extrabold text-white text-xl shadow-lg shadow-blue-500/20 mx-auto animate-bounce">
            TR
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-wider text-slate-200 uppercase">Sincronizando Banco de Dados</h2>
            <p className="text-xs text-slate-500 mt-1.5">Conectando ao sistema de suprimentos online...</p>
          </div>
          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  // LOGIN SCREEN RENDER
  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100 transition-colors relative overflow-hidden font-sans">
        
        {/* Dynamic ambient graphic backdrop */}
        <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-900/10 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-900/10 blur-3xl animate-pulse"></div>

        <div className="z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-slate-900/80 border border-slate-800 p-8 rounded-2xl shadow-2xl backdrop-blur-md">
          
          {/* Brand Presentation Side */}
          <div className="space-y-6 pr-0 md:pr-6">
            <div className="flex items-center space-x-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 font-display font-extrabold text-white text-xl shadow-lg shadow-blue-500/20 animate-bounce">
                TR
              </div>
              <div>
                <h1 className="text-lg font-bold font-display uppercase tracking-wider text-white">Tiger Rentank</h1>
                <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase">Portal de Suprimentos & SC</span>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-semibold tracking-tight text-white font-display leading-tight">
                Controle de Solicitações de Compras
              </h2>
              <p className="text-xs text-slate-400 leading-normal">
                Plataforma integrada de solicitação de insumos, acompanhamento físico de entrega, controle de faturamento, andamento operacional e cumprimento de SLAs.
              </p>
            </div>

            <div className="border-t border-slate-800 pt-5 space-y-3">
              <div className="flex items-center space-x-3 rounded-lg bg-blue-950/20 border border-blue-900/10 p-3.5">
                <CheckCircle className="h-5 w-5 text-blue-500 shrink-0" />
                <p className="text-[11px] text-slate-300 leading-normal">
                  Crie uma nova conta com <b>confirmação por e-mail simulada</b> de forma instantânea para começar ou conecte-se com a sua conta do <b>Google</b>.
                </p>
              </div>
            </div>
          </div>

          {/* Core Login/Register/Verification Side */}
          <div className="bg-slate-950 border border-slate-850 p-6 rounded-xl shadow-inner space-y-5">
            
            {/* Mode selection tabs */}
            {authMode !== "confirm_email" && (
              <div className="flex border-b border-slate-800 pb-1">
                <button
                  type="button"
                  onClick={() => { setAuthMode("login"); setLoginError(""); }}
                  className={`flex-1 text-center pb-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    authMode === "login" ? "text-blue-500 border-b-2 border-blue-500" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode("signup"); setLoginError(""); }}
                  className={`flex-1 text-center pb-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    authMode === "signup" ? "text-blue-500 border-b-2 border-blue-500" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Cadastrar-se
                </button>
              </div>
            )}

            {loginError && (
              <div className="flex items-center gap-2 rounded-lg bg-red-950/40 border border-red-900/30 p-3 text-xs text-red-400 animate-in shake duration-200">
                <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
                <p>{loginError}</p>
              </div>
            )}

            {/* MODE 1: LOGIN FORM */}
            {authMode === "login" && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Código de Usuário / Login</label>
                  <div className="relative">
                    <UserIcon className="absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={loginUser}
                      onChange={(e) => setLoginUser(e.target.value)}
                      placeholder="ex: carlos.silva ou admpsy46"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pl-9 pr-4 text-xs text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Senha Operacional</label>
                  <div className="relative">
                    <Lock className="absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pl-9 pr-4 text-xs text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center space-x-2 text-xs text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 border-slate-800 bg-slate-900 rounded text-blue-500 focus:ring-0 focus:ring-offset-0"
                    />
                    <span>Lembrar meu acesso</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 p-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/10 cursor-pointer transition-colors"
                >
                  <span>Entrar no Sistema</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                {/* Google Sign-in */}
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-slate-800"></div>
                  <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-500 uppercase">ou</span>
                  <div className="flex-grow border-t border-slate-800"></div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGoogleModal(true)}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 p-2 text-xs font-bold text-slate-900 cursor-pointer transition-all"
                >
                  {/* Google Custom colored G icon */}
                  <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                    <g transform="matrix(1, 0, 0, 1, 0, 0)">
                      <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48C21.68,11.75 21.56,11.4 21.35,11.1z" fill="#4285F4" />
                      <path d="M12,20.58c2.59,0 4.77,-0.86 6.36,-2.33l-3.3,-2.58c-0.91,0.61 -2.08,0.98 -3.06,0.98 -2.36,0 -4.36,-1.59 -5.07,-3.72H3.45v2.66C5.07,18.73 8.35,20.58 12,20.58z" fill="#34A853" />
                      <path d="M6.93,12.93c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7s0.1,-1.16 0.28,-1.7V6.87H3.45c-0.62,1.24 -0.97,2.64 -0.97,4.13c0,1.49 0.35,2.89 0.97,4.13L6.93,12.93z" fill="#FBBC05" />
                      <path d="M12,6.11c1.41,0 2.68,0.49 3.68,1.44l2.76,-2.76C16.76,3.22 14.58,2.42 12,2.42c-3.65,0 -6.93,1.85 -8.55,4.45l3.48,2.66C7.64,7.7 9.64,6.11 12,6.11z" fill="#EA4335" />
                    </g>
                  </svg>
                  <span>Entrar com a conta do Google</span>
                </button>
              </form>
            )}

            {/* MODE 2: SIGNUP FORM */}
            {authMode === "signup" && (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">E-mail Corporativo</label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="Ex: joao@empresa.com"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 px-3 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block">Senha Operacional</label>
                  <input
                    type="password"
                    required
                    value={signupPass}
                    onChange={(e) => setSignupPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 px-3 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 p-2.5 text-xs font-semibold text-white shadow-md cursor-pointer transition-colors animate-pulse"
                >
                  <span>Registrar e Enviar Confirmação</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {/* MODE 3: EMAIL CONFIRMATION CODE FORM */}
            {authMode === "confirm_email" && (
              <div className="space-y-4">
                <div className="rounded-lg bg-blue-950/40 border border-blue-900/30 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-ping"></span>
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Simulador de Servidor de E-mail Tiger</span>
                  </div>
                  <p className="text-[11px] text-slate-350 leading-normal">
                    Assunto: <b>Ativação de Conta ERP - Tiger Rentank</b>
                  </p>
                  <p className="text-xs text-white">
                    Código de confirmação de cadastro recebido:
                  </p>
                  <div className="flex justify-center bg-slate-950/80 rounded-lg p-2.5 font-mono text-lg font-bold tracking-widest text-emerald-400 border border-blue-900/10">
                    {generatedCode}
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white">Digite o código de verificação</h4>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Para garantir que seu e-mail corporativo <b>{signupEmail}</b> é válido, digite o código de 6 dígitos simulado acima.
                  </p>
                </div>

                <form onSubmit={handleConfirmCodeSubmit} className="space-y-3">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={userEnteredCode}
                    onChange={(e) => setUserEnteredCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="Ex: 123456"
                    className="w-full text-center tracking-widest font-mono text-lg rounded-lg border border-slate-800 bg-slate-900 py-2.5 text-slate-100 focus:border-blue-500 focus:outline-none"
                  />

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 p-2.5 text-xs font-semibold text-white cursor-pointer transition-colors"
                  >
                    <span>Validar Código & Ativar Conta</span>
                    <CheckCircle className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthMode("signup")}
                    className="w-full text-center text-[11px] text-slate-400 hover:underline pt-1 cursor-pointer"
                  >
                    Voltar para o formulário de cadastro
                  </button>
                </form>
              </div>
            )}

          </div>

        </div>

        {/* GOOGLE ACCOUNTS SIMULATOR POPUP WINDOW */}
        {showGoogleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-xl bg-white text-slate-800 shadow-2xl p-6 border border-slate-200 animate-in zoom-in-95 duration-150">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-1">
                  {/* Google colored logo mockup */}
                  <svg className="h-5 w-5" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                    <g>
                      <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48C21.68,11.75 21.56,11.4 21.35,11.1z" fill="#4285F4" />
                      <path d="M12,20.58c2.59,0 4.77,-0.86 6.36,-2.33l-3.3,-2.58c-0.91,0.61 -2.08,0.98 -3.06,0.98 -2.36,0 -4.36,-1.59 -5.07,-3.72H3.45v2.66C5.07,18.73 8.35,20.58 12,20.58z" fill="#34A853" />
                      <path d="M6.93,12.93c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7s0.1,-1.16 0.28,-1.7V6.87H3.45v2.66C2.83,8.11 2.48,9.51 2.48,11s0.35,2.89 0.97,4.13L6.93,12.93z" fill="#FBBC05" />
                      <path d="M12,6.11c1.41,0 2.68,0.49 3.68,1.44l2.76,-2.76C16.76,3.22 14.58,2.42 12,2.42c-3.65,0 -6.93,1.85 -8.55,4.45l3.48,2.66C7.64,7.7 9.64,6.11 12,6.11z" fill="#EA4335" />
                    </g>
                  </svg>
                  <span className="text-xs font-semibold text-slate-500 font-sans">Google Identity</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGoogleModal(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-1 text-center mb-5">
                <h3 className="text-base font-bold text-slate-900 font-display">Escolha uma conta</h3>
                <p className="text-xs text-slate-500 leading-normal">
                  para prosseguir e autorizar login no <b>Tiger Rentank</b>
                </p>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {/* 1. admpsy46@gmail.com */}
                <button
                  type="button"
                  onClick={() => handleGoogleLogin("admpsy46@gmail.com", "Administrador Tiger")}
                  className="flex w-full items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-150 p-2.5 rounded-lg text-left transition-all cursor-pointer group"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs font-bold font-sans">
                    AT
                  </div>
                  <div className="flex-1 truncate">
                    <p className="text-xs font-bold text-slate-800 group-hover:text-blue-600 truncate">Administrador Tiger</p>
                    <p className="text-[10px] text-slate-500 truncate">admpsy46@gmail.com</p>
                  </div>
                </button>

                {/* 2. carlos.silva */}
                <button
                  type="button"
                  onClick={() => handleGoogleLogin("carlos.silva@tigerrentank.com.br", "Carlos Silva")}
                  className="flex w-full items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-150 p-2.5 rounded-lg text-left transition-all cursor-pointer group"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs font-bold font-sans">
                    CS
                  </div>
                  <div className="flex-1 truncate">
                    <p className="text-xs font-bold text-slate-800 group-hover:text-blue-600 truncate">Carlos Silva</p>
                    <p className="text-[10px] text-slate-500 truncate">carlos.silva@tigerrentank.com.br</p>
                  </div>
                </button>

                {/* 3. Custom Google Account */}
                <div className="border-t border-slate-100 pt-3 mt-1">
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">USAR OUTRO ENDEREÇO DE E-MAIL</label>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const inputEmail = (form.elements.namedItem("customEmail") as HTMLInputElement).value;
                      const inputName = (form.elements.namedItem("customName") as HTMLInputElement).value || "Visitante Google";
                      if (inputEmail) {
                        handleGoogleLogin(inputEmail, inputName);
                      }
                    }}
                    className="space-y-2"
                  >
                    <input
                      type="text"
                      name="customName"
                      required
                      placeholder="Nome de Exibição"
                      className="w-full rounded border border-slate-200 bg-slate-50 py-1 px-2.5 text-xs focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="email"
                      name="customEmail"
                      required
                      placeholder="seu.email@gmail.com"
                      className="w-full rounded border border-slate-200 bg-slate-50 py-1 px-2.5 text-xs focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded p-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Autenticar Conta customizada
                    </button>
                  </form>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    );
  }

  // PLATFORM MAIN SHELL RENDER

  // PLATFORM MAIN SHELL RENDER
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-tiger-bg text-gray-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200 font-sans">
      
      {/* GLOBAL TOAST DRAWER */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start justify-between gap-3 border p-4 rounded-xl shadow-lg animate-in slide-in-from-bottom-5 duration-200 ${
              t.type === "sucesso" 
                ? "bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-900 dark:text-emerald-300"
                : t.type === "alerta"
                ? "bg-amber-50 border-amber-100 text-amber-800 dark:bg-amber-950 dark:border-amber-900 dark:text-amber-300"
                : t.type === "atraso"
                ? "bg-red-50 border-red-100 text-red-800 dark:bg-red-950 dark:border-red-900 dark:text-red-300"
                : "bg-blue-50 border-blue-100 text-blue-800 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-300"
            }`}
          >
            <div className="flex gap-2.5 items-start">
              {t.type === "sucesso" ? (
                <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
              )}
              <p className="text-xs font-medium leading-normal">{t.message}</p>
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(item => item.id !== t.id))}
              className="text-gray-400 hover:text-gray-650 cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* SIDEBAR NAVIGATION */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={currentUser.role} 
      />

      {/* CORE FRAME CONTAINER */}
      <div className="flex flex-1 flex-col overflow-hidden">
        
        {/* TOP BAR */}
        <Header 
          currentUser={currentUser}
          onLogout={handleLogout}
          notifications={data.notifications}
          onMarkNotificationAsRead={handleMarkNotificationRead}
          onClearNotifications={handleClearNotifications}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          activeTab={activeTab}
        />

        {/* WORKSPACE CANVAS SCROLL AREA */}
        <main className="flex-1 overflow-y-auto px-6 py-6">
          
          {/* TAB 1: DASHBOARD */}
          {activeTab === "dashboard" && (
            <DashboardView 
              requests={data.requests} 
              users={data.users} 
            />
          )}

          {/* TAB 2: SOLICITACOES SC */}
          {activeTab === "solicitacoes" && (
            <SolicitacoesView
              requests={data.requests}
              onAddRequest={handleAddRequest}
              onUpdateRequest={handleUpdateRequest}
              onDeleteRequest={handleDeleteRequest}
              currentUser={currentUser}
              allUsers={data.users}
              products={data.products}
              costCenters={data.costCenters}
              locations={data.locations}
              onNotify={registerNotification}
            />
          )}

          {/* TAB 4: USUARIOS */}
          {activeTab === "usuarios" && (
            <UsuariosView
              users={data.users}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onNotify={triggerToast}
              currentUser={currentUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {/* TAB 5: CONFIGURACOES */}
          {activeTab === "configuracoes" && (
            <ConfiguracoesView
              config={data.config}
              onUpdateConfig={handleUpdateConfig}
              logs={data.logs}
              requests={data.requests}
              onResetDatabase={handleResetDatabase}
              onNotify={triggerToast}
              costCenters={data.costCenters}
              locations={data.locations}
              onAddCostCenter={handleAddCostCenter}
              onUpdateCostCenter={handleUpdateCostCenter}
              onAddLocation={handleAddLocation}
              onUpdateLocation={handleUpdateLocation}
            />
          )}

        </main>

      </div>

    </div>
  );
}
