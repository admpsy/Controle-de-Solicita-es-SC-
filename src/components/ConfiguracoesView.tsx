/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { 
  Settings, 
  History, 
  Database, 
  Eye, 
  Download, 
  Upload, 
  RotateCcw, 
  Building, 
  Clock, 
  ShieldAlert, 
  Search,
  CheckCircle,
  FileText,
  Briefcase,
  MapPin,
  Plus,
  X,
  Edit,
  ToggleLeft,
  ToggleRight
} from "lucide-react";
import { SystemConfig, SystemLog, PurchaseRequest, CostCenter, DeliveryLocation } from "../types";

interface ConfiguracoesViewProps {
  config: SystemConfig;
  onUpdateConfig: (conf: SystemConfig) => void;
  logs: SystemLog[];
  requests: PurchaseRequest[];
  onResetDatabase: () => void;
  onNotify: (msg: string, type: "sucesso" | "alerta" | "atraso" | "info") => void;
  // Support Tables Props
  costCenters: CostCenter[];
  locations: DeliveryLocation[];
  onAddCostCenter: (cc: CostCenter) => void;
  onUpdateCostCenter: (cc: CostCenter) => void;
  onAddLocation: (loc: DeliveryLocation) => void;
  onUpdateLocation: (loc: DeliveryLocation) => void;
}

export default function ConfiguracoesView({
  config,
  onUpdateConfig,
  logs,
  requests,
  onResetDatabase,
  onNotify,
  costCenters,
  locations,
  onAddCostCenter,
  onUpdateCostCenter,
  onAddLocation,
  onUpdateLocation
}: ConfiguracoesViewProps) {
  const [activeTab, setActiveTab] = useState<"parametros" | "cc" | "locais" | "logs" >("parametros");
  const [logSearch, setLogSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Config Form Local State
  const [empresaNome, setEmpresaNome] = useState(config.empresaNome);
  const [prazoPadraoDias, setPrazoPadraoDias] = useState(config.prazoPadraoDias);
  const [diasUteis, setDiasUteis] = useState(config.diasUteis);
  const [notificacoesEnabled, setNotificacoesEnabled] = useState(config.notificacoesEnabled);
  const [corPrimaria, setCorPrimaria] = useState(config.corPrimaria);

  // Modals state for CC and Locais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Form Fields State - Cost Center
  const [ccCodigo, setCcCodigo] = useState("");
  const [ccDescricao, setCcDescricao] = useState("");
  const [ccGestor, setCcGestor] = useState("");
  const [ccStatus, setCcStatus] = useState<"Ativo" | "Inativo">("Ativo");

  // Form Fields State - Delivery Location
  const [locCodigo, setLocCodigo] = useState("");
  const [locDescricao, setLocDescricao] = useState("");
  const [locCidade, setLocCidade] = useState("");
  const [locEstado, setLocEstado] = useState("SP");
  const [locResponsavel, setLocResponsavel] = useState("");
  const [locStatus, setLocStatus] = useState<"Ativo" | "Inativo">("Ativo");

  // LOGS FILTERING
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const term = logSearch.toLowerCase();
      return log.usuario.toLowerCase().includes(term) ||
             log.acao.toLowerCase().includes(term) ||
             log.ip.toLowerCase().includes(term) ||
             log.role.toLowerCase().includes(term);
    });
  }, [logs, logSearch]);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      empresaNome,
      prazoPadraoDias,
      diasUteis,
      notificacoesEnabled,
      corPrimaria
    });
    onNotify("Configurações do sistema gravadas com sucesso!", "sucesso");
  };

  // Simulates JSON database Backup Download
  const downloadBackup = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      config,
      requests,
      logs,
      costCenters,
      locations
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `Tiger_Rentank_DB_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify("Cópia de segurança (Backup) baixada com sucesso!", "sucesso");
  };

  const simulateRestore = () => {
    onNotify("Por razões de segurança em ambiente Sandbox, envie o arquivo de restauração via central de TI.", "alerta");
  };

  // Flattened historical records for purchase requests logs
  const scHistoryAuditList = useMemo(() => {
    const audit: any[] = [];
    requests.forEach(req => {
      req.historico.forEach(hist => {
        audit.push({
          scNo: req.numeroSC,
          produto: req.produtoDescricao,
          ...hist
        });
      });
    });
    // Sort chronological descending
    audit.sort((a, b) => {
      const d1 = `${a.data}T${a.hora}`;
      const d2 = `${b.data}T${b.hora}`;
      return d2.localeCompare(d1);
    });
    return audit;
  }, [requests]);

  // Open Creation modal
  const openCreateModal = () => {
    setEditingItem(null);
    if (activeTab === "cc") {
      setCcCodigo(String(Math.floor(100000 + Math.random() * 900000)));
      setCcDescricao("");
      setCcGestor("");
      setCcStatus("Ativo");
    } else {
      setLocCodigo(`LOC-${Math.floor(10 + Math.random() * 90)}`);
      setLocDescricao("");
      setLocCidade("");
      setLocEstado("SP");
      setLocResponsavel("");
      setLocStatus("Ativo");
    }
    setIsModalOpen(true);
  };

  // Open Editing modal
  const openEditModal = (item: any) => {
    setEditingItem(item);
    if (activeTab === "cc") {
      setCcCodigo(item.codigo);
      setCcDescricao(item.descricao);
      setCcGestor(item.gestor);
      setCcStatus(item.status);
    } else {
      setLocCodigo(item.codigo);
      setLocDescricao(item.descricao);
      setLocCidade(item.cidade);
      setLocEstado(item.estado);
      setLocResponsavel(item.responsavel);
      setLocStatus(item.status);
    }
    setIsModalOpen(true);
  };

  // Handle save of CC or Locations
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === "cc") {
      const cc: CostCenter = {
        id: editingItem?.id || `CC-${Date.now()}`,
        codigo: ccCodigo,
        descricao: ccDescricao,
        gestor: ccGestor,
        status: ccStatus
      };
      if (editingItem) {
        onUpdateCostCenter(cc);
        onNotify(`Centro de Custo ${ccCodigo} atualizado com sucesso!`, "sucesso");
      } else {
        onAddCostCenter(cc);
        onNotify(`Centro de Custo ${ccCodigo} cadastrado com sucesso!`, "sucesso");
      }
    } else {
      const loc: DeliveryLocation = {
        id: editingItem?.id || `LOC-${Date.now()}`,
        codigo: locCodigo,
        descricao: locDescricao,
        cidade: locCidade,
        estado: locEstado,
        responsavel: locResponsavel,
        status: locStatus
      };
      if (editingItem) {
        onUpdateLocation(loc);
        onNotify(`Local de entrega ${locCodigo} atualizado com sucesso!`, "sucesso");
      } else {
        onAddLocation(loc);
        onNotify(`Local de entrega ${locCodigo} cadastrado com sucesso!`, "sucesso");
      }
    }
    setIsModalOpen(false);
  };

  // Toggle Status for CC or Location
  const toggleStatus = (item: any) => {
    const updatedStatus = item.status === "Ativo" ? "Inativo" : "Ativo";
    if (activeTab === "cc") {
      onUpdateCostCenter({ ...item, status: updatedStatus });
    } else {
      onUpdateLocation({ ...item, status: updatedStatus });
    }
    onNotify(`Item alterado para ${updatedStatus}`, "info");
  };

  // Filter lists based on search term
  const filteredCostCenters = costCenters.filter(cc => 
    cc.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cc.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cc.gestor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLocations = locations.filter(l => 
    l.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.responsavel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.cidade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* TABS HEADER */}
      <div className="flex flex-wrap gap-1 bg-gray-100 p-1 rounded-lg dark:bg-slate-800/60 w-max max-w-full">
        <button
          onClick={() => { setActiveTab("parametros"); setSearchTerm(""); }}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-all ${
            activeTab === "parametros"
              ? "bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-slate-200"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Parâmetros de Negócio</span>
        </button>

        <button
          onClick={() => { setActiveTab("cc"); setSearchTerm(""); }}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-all ${
            activeTab === "cc"
              ? "bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-slate-200"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Briefcase className="h-4 w-4" />
          <span>Centros de Custo</span>
        </button>

        <button
          onClick={() => { setActiveTab("locais"); setSearchTerm(""); }}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-all ${
            activeTab === "locais"
              ? "bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-slate-200"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <MapPin className="h-4 w-4" />
          <span>Locais de Entrega</span>
        </button>
        
        <button
          onClick={() => { setActiveTab("logs"); setSearchTerm(""); }}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-all ${
            activeTab === "logs"
              ? "bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-slate-200"
              : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <History className="h-4 w-4" />
          <span>Audit Trail (Trilha de Auditoria)</span>
        </button>
      </div>

      {/* RENDER PARAMETERS */}
      {activeTab === "parametros" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main settings form */}
          <div className="md:col-span-2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6">
            <h3 className="text-sm font-bold text-gray-800 dark:text-white font-display uppercase tracking-wide">
              Configurações Organizacionais
            </h3>

            <form onSubmit={handleSaveConfig} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Nome Empresa */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Razão Social / Identidade Corporativa</label>
                  <input
                    type="text"
                    required
                    value={empresaNome}
                    onChange={(e) => setEmpresaNome(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>

                {/* Prazo Padrão */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Prazo SLA Padrão (Dias)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prazoPadraoDias}
                    onChange={(e) => setPrazoPadraoDias(parseInt(e.target.value) || 15)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                  />
                </div>

                {/* Dias úteis toggle */}
                <div className="flex items-center justify-between border border-gray-100 dark:border-slate-800 rounded-lg p-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold">Considerar apenas Dias Úteis</p>
                    <p className="text-[10px] text-gray-400">Ignora sábados e domingos no cálculo de SLA.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={diasUteis}
                    onChange={(e) => setDiasUteis(e.target.checked)}
                    className="h-4 w-4 text-blue-600 border-gray-200 rounded focus:ring-blue-500"
                  />
                </div>

                {/* Notifications toggle */}
                <div className="flex items-center justify-between border border-gray-100 dark:border-slate-800 rounded-lg p-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold">Notificações Toast em Tempo Real</p>
                    <p className="text-[10px] text-gray-400">Habilita os banners suspensos operacionais.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificacoesEnabled}
                    onChange={(e) => setNotificacoesEnabled(e.target.checked)}
                    className="h-4 w-4 text-blue-600 border-gray-200 rounded focus:ring-blue-500"
                  />
                </div>

                {/* Branding colors simulation */}
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Cores do Tema Corporativo</label>
                  <div className="flex gap-2 mt-1 font-sans">
                    {[
                      { hex: "#0f172a", label: "Azul Petróleo / Slate" },
                      { hex: "#1e3a8a", label: "Azul Escuro / Royal" },
                      { hex: "#065f46", label: "Verde Corporativo" },
                      { hex: "#111827", label: "Grafite Escuro" }
                    ].map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        onClick={() => setCorPrimaria(col.hex)}
                        className={`flex items-center gap-1 text-[10px] rounded px-3 py-1.5 border font-semibold ${
                          corPrimaria === col.hex 
                            ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900" 
                            : "bg-white border-gray-200 text-gray-600 dark:bg-slate-950 dark:border-slate-800"
                        }`}
                      >
                        <span className="h-3 w-3 rounded-full border border-gray-200" style={{ backgroundColor: col.hex }}></span>
                        <span>{col.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  Salvar Parâmetros
                </button>
              </div>

            </form>
          </div>

          {/* Database maintenance panel */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h4 className="text-xs font-bold text-gray-800 dark:text-white font-display uppercase tracking-wider flex items-center gap-1.5">
              <Database className="h-4.5 w-4.5 text-blue-500" />
              <span>Manutenção do Banco</span>
            </h4>
            <p className="text-xs text-gray-500 dark:text-slate-400 leading-normal">
              Opções de manutenção e governança dos dados armazenados no navegador (LocalStorage).
            </p>

            <div className="border-t border-gray-50 pt-3 dark:border-slate-800 space-y-2">
              {/* Backup */}
              <button
                onClick={downloadBackup}
                className="flex w-full items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-2.5 text-xs font-semibold hover:bg-gray-100 dark:border-slate-800 dark:bg-slate-950/20 dark:hover:bg-slate-850 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-gray-500" />
                  <span>Baixar Backup JSON</span>
                </span>
                <span className="text-[10px] text-gray-400">Exportar</span>
              </button>

              {/* Restore */}
              <button
                onClick={simulateRestore}
                className="flex w-full items-center justify-between rounded-lg border border-gray-100 bg-gray-50/50 p-2.5 text-xs font-semibold hover:bg-gray-100 dark:border-slate-800 dark:bg-slate-950/20 dark:hover:bg-slate-850 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-gray-500" />
                  <span>Restaurar de arquivo</span>
                </span>
                <span className="text-[10px] text-gray-400">Upload</span>
              </button>

              {/* Reset database */}
              <button
                onClick={() => {
                  if (confirm("ATENÇÃO: Isso redefinirá todas as solicitações, produtos e usuários de volta ao estado padrão inicial de fábrica. Deseja prosseguir?")) {
                    onResetDatabase();
                    onNotify("Banco de dados redefinido com sucesso!", "sucesso");
                  }
                }}
                className="flex w-full items-center justify-between rounded-lg border border-red-100 bg-red-50/20 p-2.5 text-xs font-semibold hover:bg-red-50/50 dark:border-red-950/30 dark:bg-red-950/10 dark:hover:bg-red-950/20 cursor-pointer text-red-700 dark:text-red-400"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-red-500" />
                  <span>Restaurar Fábrica (Seed)</span>
                </span>
                <span className="text-[10px] text-red-400">RESET</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* RENDER CENTROS DE CUSTO */}
      {activeTab === "cc" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-gray-850 dark:text-white font-display uppercase tracking-wide">
                Controle de Centros de Custo (CC)
              </h3>
              <p className="text-xs text-gray-400 dark:text-slate-500">
                Gerencie as áreas, divisões, e respectivos gestores autorizadores de orçamento.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-48 sm:w-64">
                <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Pesquisar Centro de Custo..."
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
                <span>Novo Registro</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-100 dark:border-slate-800">
                    <th className="px-5 py-3">Código CC</th>
                    <th className="px-5 py-3">Descrição Centro Custo</th>
                    <th className="px-5 py-3">Gestor Responsável</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {filteredCostCenters.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-xs text-gray-400">Nenhum centro de custo cadastrado.</td>
                    </tr>
                  ) : (
                    filteredCostCenters.map((cc) => (
                      <tr key={cc.id} className="text-xs text-gray-700 dark:text-slate-300 hover:bg-gray-50/30 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3 font-mono font-bold text-gray-900 dark:text-white">{cc.codigo}</td>
                        <td className="px-5 py-3 font-semibold">{cc.descricao}</td>
                        <td className="px-5 py-3">{cc.gestor}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ${
                            cc.status === "Ativo" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40" : "bg-red-100 text-red-800 dark:bg-red-950/40"
                          }`}>
                            {cc.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex justify-end items-center space-x-1">
                            <button
                              onClick={() => toggleStatus(cc)}
                              className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
                              title="Alternar Status"
                            >
                              {cc.status === "Ativo" ? <ToggleRight className="h-5 w-5 text-emerald-500" /> : <ToggleLeft className="h-5 w-5 text-gray-400" />}
                            </button>
                            <button
                              onClick={() => openEditModal(cc)}
                              className="rounded p-1 text-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                              title="Editar"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RENDER LOCAIS DE ENTREGA */}
      {activeTab === "locais" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-gray-850 dark:text-white font-display uppercase tracking-wide">
                Controle de Locais de Entrega (Filiais)
              </h3>
              <p className="text-xs text-gray-400 dark:text-slate-500">
                Configure os pontos físicos de destino e recebimento das mercadorias supridas.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-48 sm:w-64">
                <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Pesquisar Local..."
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
                <span>Novo Registro</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-100 dark:border-slate-800">
                    <th className="px-5 py-3">ID Local</th>
                    <th className="px-5 py-3">Descrição Local</th>
                    <th className="px-5 py-3">Cidade / UF</th>
                    <th className="px-5 py-3">Responsável</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {filteredLocations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-xs text-gray-400">Nenhum local de entrega cadastrado.</td>
                    </tr>
                  ) : (
                    filteredLocations.map((l) => (
                      <tr key={l.id} className="text-xs text-gray-700 dark:text-slate-300 hover:bg-gray-50/30 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3 font-mono font-bold text-gray-900 dark:text-white">{l.codigo}</td>
                        <td className="px-5 py-3 font-semibold">{l.descricao}</td>
                        <td className="px-5 py-3 font-medium text-gray-500">{l.cidade} / {l.estado}</td>
                        <td className="px-5 py-3">{l.responsavel}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ${
                            l.status === "Ativo" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40" : "bg-red-100 text-red-800 dark:bg-red-950/40"
                          }`}>
                            {l.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex justify-end items-center space-x-1">
                            <button
                              onClick={() => toggleStatus(l)}
                              className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
                              title="Alternar Status"
                            >
                              {l.status === "Ativo" ? <ToggleRight className="h-5 w-5 text-emerald-500" /> : <ToggleLeft className="h-5 w-5 text-gray-400" />}
                            </button>
                            <button
                              onClick={() => openEditModal(l)}
                              className="rounded p-1 text-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                              title="Editar"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RENDER LOGS AUDITING */}
      {activeTab === "logs" && (
        <div className="space-y-4">
          
          {/* Subheader and search */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-white font-display flex items-center gap-1.5">
                <ShieldAlert className="h-5 w-5 text-red-500" />
                <span>Trilha de Auditoria (Security Audit Trail)</span>
              </h3>
              <p className="text-xs text-gray-400 dark:text-slate-500">
                Todas as ações, logins e modificações de registros efetuados na plataforma são registradas por IP.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Filtrar auditoria por usuário, IP ou ação..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-xs shadow-sm focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* System logs table */}
            <div className="md:col-span-2 rounded-xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
              <div className="p-4 border-b border-gray-50 bg-gray-50/50 dark:border-slate-800 dark:bg-slate-900">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                  Logs Gerais do Sistema
                </span>
              </div>

              <div className="overflow-y-auto max-h-96">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 text-[9px] font-bold uppercase tracking-wider text-gray-400 dark:bg-slate-850 dark:text-slate-500 border-b border-gray-100 dark:border-slate-800">
                      <th className="px-5 py-2.5">Data / Hora</th>
                      <th className="px-5 py-2.5">Colaborador</th>
                      <th className="px-5 py-2.5">Perfil</th>
                      <th className="px-5 py-2.5">Ação Efetuada</th>
                      <th className="px-5 py-2.5 font-mono">Endereço IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="text-xs text-gray-600 dark:text-slate-400 hover:bg-gray-50/30 dark:hover:bg-slate-850/10">
                        <td className="px-5 py-2.5 font-mono whitespace-nowrap text-[11px] text-gray-400">
                          {log.data} {log.hora}
                        </td>
                        <td className="px-5 py-2.5 font-semibold text-gray-800 dark:text-slate-200">
                          {log.usuario}
                        </td>
                        <td className="px-5 py-2.5">
                          <span className="text-[10px] px-1.5 py-0.5 font-bold bg-slate-100 text-slate-800 rounded dark:bg-slate-800 dark:text-slate-300">
                            {log.role}
                          </span>
                        </td>
                        <td className="px-5 py-2.5">
                          {log.acao}
                        </td>
                        <td className="px-5 py-2.5 font-mono text-[11px] text-gray-400">
                          {log.ip}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SC Detailed Phase Modifications logs */}
            <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
              <div className="p-4 border-b border-gray-50 bg-gray-50/50 dark:border-slate-800 dark:bg-slate-900 flex justify-between items-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                  Transições de Status SC
                </span>
                <span className="text-[9px] font-bold text-blue-600">Histórico Completo</span>
              </div>

              <div className="p-4 space-y-4 max-h-[360px] overflow-y-auto font-sans">
                {scHistoryAuditList.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-10">Nenhuma modificação gravada ainda.</p>
                ) : (
                  scHistoryAuditList.map((hist, idx) => (
                    <div key={idx} className="border-b border-gray-100 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start text-xs">
                        <span className="font-bold text-blue-600 dark:text-blue-400 font-mono">{hist.scNo}</span>
                        <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono">{hist.data} {hist.hora}</span>
                      </div>
                      <p className="text-[11px] text-gray-800 dark:text-slate-200 font-medium mt-1">
                        Modificado por: {hist.usuario}
                      </p>
                      <p className="text-[10px] text-gray-500 dark:text-slate-400 mt-0.5 italic">
                        "{hist.alteracao}"
                      </p>
                      {hist.antes !== "-" && (
                        <div className="flex items-center gap-1.5 text-[9px] mt-1.5 bg-gray-50 dark:bg-slate-950 px-2 py-0.5 rounded w-max">
                          <span className="text-gray-400 line-through">{hist.antes}</span>
                          <span>→</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">{hist.depois}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* DIALOG MODAL FOR CC OR LOCAIS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs no-print font-sans">
          <div className="relative w-full max-w-md rounded-xl border border-gray-100 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white font-display">
                {editingItem 
                  ? `Editar Cadastro - ${activeTab === "cc" ? "Centro de Custo" : "Local de Entrega"}` 
                  : `Novo Cadastro - ${activeTab === "cc" ? "Centro de Custo" : "Local de Entrega"}`
                }
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveModal} className="p-6 space-y-4">
              
              {/* IF COST CENTER */}
              {activeTab === "cc" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Código do Centro de Custo *</label>
                    <input
                      type="text"
                      required
                      value={ccCodigo}
                      onChange={(e) => setCcCodigo(e.target.value)}
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Descrição / Setor *</label>
                    <input
                      type="text"
                      required
                      value={ccDescricao}
                      onChange={(e) => setCcDescricao(e.target.value)}
                      placeholder="Ex: Manutenção de Containers (MAN)"
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Gestor do Centro de Custo *</label>
                    <input
                      type="text"
                      required
                      value={ccGestor}
                      onChange={(e) => setCcGestor(e.target.value)}
                      placeholder="Ex: Mariana Costa"
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    />
                  </div>
                </>
              )}

              {/* IF LOCAL DE ENTREGA */}
              {activeTab === "locais" && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Código Filial *</label>
                      <input
                        type="text"
                        required
                        value={locCodigo}
                        onChange={(e) => setLocCodigo(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">UF *</label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        value={locEstado}
                        onChange={(e) => setLocEstado(e.target.value.toUpperCase())}
                        className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Descrição Local *</label>
                    <input
                      type="text"
                      required
                      value={locDescricao}
                      onChange={(e) => setLocDescricao(e.target.value)}
                      placeholder="Ex: Terminal Portuário de Santos / SP"
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Cidade Sede *</label>
                    <input
                      type="text"
                      required
                      value={locCidade}
                      onChange={(e) => setLocCidade(e.target.value)}
                      placeholder="Ex: Santos"
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Responsável Local *</label>
                    <input
                      type="text"
                      required
                      value={locResponsavel}
                      onChange={(e) => setLocResponsavel(e.target.value)}
                      placeholder="Ex: Marcos Goulart"
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    />
                  </div>
                </>
              )}

              {/* Status input toggle */}
              <div>
                <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Status Ativação</label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (activeTab === "cc") setCcStatus(ccStatus === "Ativo" ? "Inativo" : "Ativo");
                      else setLocStatus(locStatus === "Ativo" ? "Inativo" : "Ativo");
                    }}
                    className="cursor-pointer"
                  >
                    {activeTab === "cc" ? (
                      ccStatus === "Ativo" ? <ToggleRight className="h-7 w-7 text-emerald-500" /> : <ToggleLeft className="h-7 w-7 text-gray-350" />
                    ) : (
                      locStatus === "Ativo" ? <ToggleRight className="h-7 w-7 text-emerald-500" /> : <ToggleLeft className="h-7 w-7 text-gray-350" />
                    )}
                  </button>
                  <span className="text-xs text-gray-650 dark:text-slate-400">
                    {activeTab === "cc" ? ccStatus : locStatus}
                  </span>
                </div>
              </div>

              {/* Modal Footer Actions */}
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
                  Salvar Registro
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
