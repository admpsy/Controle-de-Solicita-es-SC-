/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Users, 
  UserCheck, 
  ShieldAlert, 
  Key, 
  Lock, 
  Plus, 
  Search, 
  X, 
  Edit, 
  ToggleLeft, 
  ToggleRight, 
  Check, 
  Mail, 
  Phone, 
  Briefcase,
  Layers,
  Trash2
} from "lucide-react";
import { User, UserRole } from "../types";

interface UsuariosViewProps {
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onNotify: (msg: string, type: "sucesso" | "alerta" | "atraso" | "info") => void;
  currentUser: User | null;
  onDeleteUser: (userId: string) => void;
}

export default function UsuariosView({
  users,
  onAddUser,
  onUpdateUser,
  onNotify,
  currentUser,
  onDeleteUser
}: UsuariosViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"lista" | "matriz">("lista");

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [formNome, setFormNome] = useState("");
  const [formLogin, setFormLogin] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formTelefone, setFormTelefone] = useState("");
  const [formCargo, setFormCargo] = useState("");
  const [formDepto, setFormDepto] = useState("");
  const [formRole, setFormRole] = useState<UserRole>(UserRole.USUARIO);
  const [formStatus, setFormStatus] = useState<"Ativo" | "Inativo">("Ativo");
  const [formFoto, setFormFoto] = useState("");

  const openCreateModal = () => {
    setEditingUser(null);
    setFormNome("");
    setFormLogin("");
    setFormEmail("");
    setFormTelefone("");
    setFormCargo("");
    setFormDepto("");
    setFormRole(UserRole.USUARIO);
    setFormStatus("Ativo");
    setFormFoto("");
    setIsModalOpen(true);
  };

  const openEditModal = (u: User) => {
    setEditingUser(u);
    setFormNome(u.nome);
    setFormLogin(u.login);
    setFormEmail(u.email);
    setFormTelefone(u.telefone);
    setFormCargo(u.cargo);
    setFormDepto(u.departamento);
    setFormRole(u.role);
    setFormStatus(u.status);
    setFormFoto(u.foto || "");
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const u: User = {
      id: editingUser?.id || `U-${Date.now()}`,
      nome: formNome,
      login: formLogin,
      email: formEmail,
      telefone: formTelefone,
      cargo: formCargo,
      departamento: formDepto,
      role: formRole,
      status: formStatus,
      foto: formFoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"
    };

    if (editingUser) {
      onUpdateUser(u);
      onNotify(`Usuário ${formNome} atualizado com sucesso!`, "sucesso");
    } else {
      onAddUser(u);
      onNotify(`Usuário ${formNome} cadastrado com sucesso!`, "sucesso");
    }
    setIsModalOpen(false);
  };

  const toggleUserStatus = (u: User) => {
    const updatedStatus = u.status === "Ativo" ? "Inativo" : "Ativo";
    onUpdateUser({ ...u, status: updatedStatus });
    onNotify(`Usuário ${u.nome} inativado/ativado.`, "info");
  };

  const filteredUsers = users.filter(u => 
    u.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.login.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.departamento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.cargo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Profile-Permission details for Matrix View
  const permissionsList = [
    { key: "criar_sc", label: "Criar e emitir solicitações de compras", desc: "Abre o processo no sistema anexando especificações" },
    { key: "consultar_proprio", label: "Consultar solicitações próprias", desc: "Acompanha andamento apenas de suas emissões" },
    { key: "consultar_todos", label: "Consultar solicitações de toda a empresa", desc: "Acesso de leitura irrestrito a todos os departamentos" },
    { key: "aprovar_sc", label: "Aprovar ou reprovar SCs pendentes", desc: "Autorização orçamentária e técnica" },
    { key: "reabrir_sc", label: "Reabrir e auditar solicitações encerradas", desc: "Garante retroceder fases para correções" },
    { key: "comprar_cotar", label: "Realizar cotações e registrar faturamento", desc: "Interage com fornecedores cadastrando preços" },
    { key: "concluir_sc", label: "Finalizar e declarar SC como recebida", desc: "Encerramento formal após entrega de mercadoria" },
    { key: "config_sistema", label: "Alterar configurações globais da empresa", desc: "Controla tabelas de apoio, backups e auditorias" }
  ];

  const permissionMatrix: Record<string, Record<UserRole, boolean>> = {
    criar_sc: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: true,
      [UserRole.COMPRADOR]: true,
      [UserRole.ATENDENTE]: true,
      [UserRole.USUARIO]: true
    },
    consultar_proprio: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: true,
      [UserRole.COMPRADOR]: true,
      [UserRole.ATENDENTE]: true,
      [UserRole.USUARIO]: true
    },
    consultar_todos: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: true,
      [UserRole.COMPRADOR]: true,
      [UserRole.ATENDENTE]: true,
      [UserRole.USUARIO]: false
    },
    aprovar_sc: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: true,
      [UserRole.COMPRADOR]: false,
      [UserRole.ATENDENTE]: false,
      [UserRole.USUARIO]: false
    },
    reabrir_sc: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: true,
      [UserRole.COMPRADOR]: false,
      [UserRole.ATENDENTE]: false,
      [UserRole.USUARIO]: false
    },
    comprar_cotar: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: false,
      [UserRole.COMPRADOR]: true,
      [UserRole.ATENDENTE]: false,
      [UserRole.USUARIO]: false
    },
    concluir_sc: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: false,
      [UserRole.COMPRADOR]: false,
      [UserRole.ATENDENTE]: true,
      [UserRole.USUARIO]: false
    },
    config_sistema: {
      [UserRole.ADMIN]: true,
      [UserRole.GESTOR]: false,
      [UserRole.COMPRADOR]: false,
      [UserRole.ATENDENTE]: false,
      [UserRole.USUARIO]: false
    }
  };

  return (
    <div className="space-y-6">
      
      {/* SECTOR TOPPER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
        
        <div className="flex space-x-1.5 bg-gray-100 p-0.5 rounded-lg dark:bg-slate-800/60 w-max">
          <button
            onClick={() => setActiveTab("lista")}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-all ${
              activeTab === "lista"
                ? "bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-slate-200"
                : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Painel de Usuários</span>
          </button>
          
          <button
            onClick={() => setActiveTab("matriz")}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-all ${
              activeTab === "matriz"
                ? "bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-slate-200"
                : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Matriz de Permissões ERP</span>
          </button>
        </div>

        {activeTab === "lista" && (
          <div className="flex items-center gap-2">
            <div className="relative w-48 sm:w-64">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Pesquisar usuários..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-xs shadow-sm focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>
            
            <button
              onClick={openCreateModal}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shadow-md transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Novo Usuário</span>
            </button>
          </div>
        )}

      </div>

      {/* RENDER LIST TAB */}
      {activeTab === "lista" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* User Cards list */}
          <div className="md:col-span-2 rounded-xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-100 dark:border-slate-800">
                    <th className="px-5 py-3">Identificação</th>
                    <th className="px-5 py-3">Login ERP</th>
                    <th className="px-5 py-3">Contato</th>
                    <th className="px-5 py-3">Departamento / Cargo</th>
                    <th className="px-5 py-3">Perfil ERP</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="text-xs text-gray-700 dark:text-slate-300 hover:bg-gray-50/30 dark:hover:bg-slate-800/40">
                      
                      {/* Photo / Name */}
                      <td className="px-5 py-3">
                        <div className="flex items-center space-x-3">
                          {u.foto ? (
                            <img src={u.foto} alt={u.nome} className="h-8 w-8 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold shrink-0">
                              {u.nome.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{u.nome}</p>
                            <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono">ID: {u.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Login */}
                      <td className="px-5 py-3 font-mono font-bold text-gray-600 dark:text-slate-400">
                        {u.login}
                      </td>

                      {/* Contato */}
                      <td className="px-5 py-3 space-y-0.5">
                        <p className="flex items-center gap-1 text-[11px] text-gray-600 dark:text-slate-400">
                          <Mail className="h-3 w-3 text-gray-400" />
                          <span>{u.email}</span>
                        </p>
                        <p className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-slate-500">
                          <Phone className="h-3 w-3 text-gray-400" />
                          <span>{u.telefone}</span>
                        </p>
                      </td>

                      {/* Cargo */}
                      <td className="px-5 py-3">
                        <p className="font-medium">{u.departamento}</p>
                        <p className="text-[10px] text-gray-400 dark:text-slate-500">{u.cargo}</p>
                      </td>

                      {/* Perfil */}
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          u.role === UserRole.ADMIN ? "bg-red-50 text-red-700 dark:bg-red-950/40" :
                          u.role === UserRole.GESTOR ? "bg-purple-50 text-purple-700 dark:bg-purple-950/40" :
                          u.role === UserRole.COMPRADOR ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40" :
                          u.role === UserRole.ATENDENTE ? "bg-pink-50 text-pink-700 dark:bg-pink-950/40" :
                          "bg-slate-50 text-slate-700 dark:bg-slate-850"
                        }`}>
                          {u.role}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          u.status === "Ativo" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40" : "bg-red-100 text-red-800 dark:bg-red-950/40"
                        }`}>
                          {u.status}
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="px-5 py-3 text-right">
                        <div className="flex justify-end items-center space-x-1">
                          <button
                            onClick={() => toggleUserStatus(u)}
                            title="Ativar/Inativar Usuário"
                            className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {u.status === "Ativo" ? <ToggleRight className="h-5 w-5 text-emerald-500" /> : <ToggleLeft className="h-5 w-5 text-gray-400" />}
                          </button>
                          <button
                            onClick={() => openEditModal(u)}
                            title="Editar Usuário"
                            className="rounded p-1 text-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          {currentUser?.role === UserRole.ADMIN && u.id !== currentUser.id && (
                            <button
                              onClick={() => {
                                if (confirm(`Tem certeza que deseja excluir permanentemente o usuário ${u.nome}?`)) {
                                  onDeleteUser(u.id);
                                }
                              }}
                              title="Remover Usuário"
                              className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick instructions / Help */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h4 className="text-sm font-semibold text-gray-800 dark:text-white font-display flex items-center gap-2">
              <Key className="h-4.5 w-4.5 text-blue-500" />
              <span>Controle de Perfis ERP</span>
            </h4>
            <p className="text-xs text-gray-500 dark:text-slate-400 leading-normal">
              O sistema baseia-se em regras estritas de faturamento e governança. Para verificar as diferentes permissões e restrições de cada perfil, você pode trocar de usuário utilizando o menu localizado no topo superior direito da barra de navegação principal.
            </p>
            
            <div className="border-t border-gray-50 pt-3 dark:border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <span className="font-bold text-red-600 shrink-0 uppercase text-[10px] mt-0.5">Admin:</span>
                <p className="text-gray-600 dark:text-slate-400">Total direito de controle operacional, cadastros e logs.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-purple-600 shrink-0 uppercase text-[10px] mt-0.5">Gestor:</span>
                <p className="text-gray-600 dark:text-slate-400">Aprova solicitações abertas por colaboradores, reabre itens concluídos.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-blue-600 shrink-0 uppercase text-[10px] mt-0.5">Comprador:</span>
                <p className="text-gray-600 dark:text-slate-400">Interage unicamente com cotações, faturamentos e emissão de ordens.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-pink-600 shrink-0 uppercase text-[10px] mt-0.5">Atendente:</span>
                <p className="text-gray-600 dark:text-slate-400">Supervisiona a entrega física das cargas industriais no terminal.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-slate-600 shrink-0 uppercase text-[10px] mt-0.5">Usuário:</span>
                <p className="text-gray-600 dark:text-slate-400">Gera a solicitação básica de produto anexando documentos locais.</p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* RENDER MATRIX TAB */}
      {activeTab === "matriz" && (
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-gray-800 dark:text-white font-display">Matriz de Permissões de Compras (Governance Check)</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Configuração do controle de acesso baseado em papéis (RBAC) do sistema de SC.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100/50 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-200 dark:border-slate-800">
                  <th className="px-6 py-4 w-1/3">Direito de Ação</th>
                  {Object.values(UserRole).map((role) => (
                    <th key={role} className="px-6 py-4 text-center">{role}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150 dark:divide-slate-800">
                {permissionsList.map((perm) => (
                  <tr key={perm.key} className="text-xs hover:bg-gray-50/20 dark:hover:bg-slate-850/20">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800 dark:text-slate-200">{perm.label}</p>
                      <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-0.5 leading-normal">{perm.desc}</p>
                    </td>
                    {Object.values(UserRole).map((role) => {
                      const hasPerm = permissionMatrix[perm.key]?.[role] || false;
                      return (
                        <td key={role} className="px-6 py-4 text-center">
                          <div className="flex justify-center">
                            {hasPerm ? (
                              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                                <Check className="h-4.5 w-4.5 font-bold" />
                              </div>
                            ) : (
                              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                                <X className="h-3.5 w-3.5 font-bold" />
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FORM MODAL - CADASTRO USER */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-xl border border-gray-100 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white font-display">
                {editingUser ? `Editar Usuário - ${formNome}` : "Novo Cadastro de Usuário"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={formNome}
                    onChange={(e) => setFormNome(e.target.value)}
                    placeholder="Ex: João da Silva"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Login ERP *</label>
                  <input
                    type="text"
                    required
                    value={formLogin}
                    onChange={(e) => setFormLogin(e.target.value)}
                    placeholder="Ex: joao.silva"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">E-mail Corporativo *</label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="Ex: joao@tigerrentank.com.br"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Telefone Ramal *</label>
                  <input
                    type="text"
                    required
                    value={formTelefone}
                    onChange={(e) => setFormTelefone(e.target.value)}
                    placeholder="Ex: (11) 98888-8888"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Departamento *</label>
                  <input
                    type="text"
                    required
                    value={formDepto}
                    onChange={(e) => setFormDepto(e.target.value)}
                    placeholder="Ex: Suprimentos"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Cargo *</label>
                  <input
                    type="text"
                    required
                    value={formCargo}
                    onChange={(e) => setFormCargo(e.target.value)}
                    placeholder="Ex: Comprador Pleno"
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Perfil ERP *</label>
                  <select
                    required
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as UserRole)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  >
                    {Object.values(UserRole).map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Avatar Imagem URL</label>
                  <input
                    type="text"
                    value={formFoto}
                    onChange={(e) => setFormFoto(e.target.value)}
                    placeholder="https://images.unsplash.com..."
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Status Ativo</label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setFormStatus(formStatus === "Ativo" ? "Inativo" : "Ativo")}
                    className="cursor-pointer"
                  >
                    {formStatus === "Ativo" ? <ToggleRight className="h-7 w-7 text-emerald-500" /> : <ToggleLeft className="h-7 w-7 text-gray-300" />}
                  </button>
                  <span className="text-xs text-gray-600 dark:text-slate-400">{formStatus}</span>
                </div>
              </div>

              {/* Modal footer actions */}
              <div className="flex items-center justify-end space-x-2 border-t border-gray-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-gray-200 px-4 py-1.5 text-xs font-semibold text-gray-500 hover:bg-gray-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  Salvar Usuário
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
