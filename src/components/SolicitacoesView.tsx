/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Printer, 
  ChevronRight, 
  History, 
  Paperclip, 
  AlertCircle,
  Clock, 
  CheckCircle, 
  XCircle,
  Eye, 
  Edit,
  Trash2,
  Calendar,
  X,
  Upload,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Info
} from "lucide-react";
import { 
  PurchaseRequest, 
  User, 
  UserRole, 
  Product, 
  CostCenter, 
  DeliveryLocation, 
  SCSituation, 
  SCPriority, 
  SCAttachment,
  SCHistory
} from "../types";

interface SolicitacoesViewProps {
  requests: PurchaseRequest[];
  onAddRequest: (req: PurchaseRequest) => void;
  onUpdateRequest: (req: PurchaseRequest) => void;
  onDeleteRequest: (id: string) => void;
  currentUser: User;
  allUsers: User[];
  products: Product[];
  costCenters: CostCenter[];
  locations: DeliveryLocation[];
  onNotify: (msg: string, type: "sucesso" | "alerta" | "atraso" | "info", scNo?: string) => void;
}

export default function SolicitacoesView({
  requests,
  onAddRequest,
  onUpdateRequest,
  onDeleteRequest,
  currentUser,
  allUsers,
  products,
  costCenters,
  locations,
  onNotify
}: SolicitacoesViewProps) {
  // TABLE STATE
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPrioridade, setFilterPrioridade] = useState("");
  const [filterSituacao, setFilterSituacao] = useState("");
  const [filterCentroCusto, setFilterCentroCusto] = useState("");
  const [filterSolicitante, setFilterSolicitante] = useState("");
  const [filterComprador, setFilterComprador] = useState("");
  const [filterLocal, setFilterLocal] = useState("");
  const [filterDateStart, setFilterDateStart] = useState("");
  const [filterDateEnd, setFilterDateEnd] = useState("");
  const [sortBy, setSortBy] = useState<keyof PurchaseRequest>("numeroSC");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // UI VIEWS STATE
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PurchaseRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  // FORM MODAL STATE
  const [formSCNumero, setFormSCNumero] = useState("");
  const [formDataSolicitacao, setFormDataSolicitacao] = useState("2026-07-08");
  const [formSolicitanteId, setFormSolicitanteId] = useState("");
  const [formAtendenteId, setFormAtendenteId] = useState("");
  const [formCompradorId, setFormCompradorId] = useState("");
  const [formCentroCustoId, setFormCentroCustoId] = useState("");
  const [formProdutoCodigo, setFormProdutoCodigo] = useState("");
  const [formProdutoDescricao, setFormProdutoDescricao] = useState("");
  const [formQuantidade, setFormQuantidade] = useState(1);
  const [formPrioridade, setFormPrioridade] = useState<SCPriority>("Normal");
  const [formSituacao, setFormSituacao] = useState<SCSituation>("Pendente");
  const [formPrazoEntrega, setFormPrazoEntrega] = useState("");
  const [formLocalEntregaId, setFormLocalEntregaId] = useState("");
  const [formObservacoes, setFormObservacoes] = useState("");
  const [formAnexos, setFormAnexos] = useState<SCAttachment[]>([]);
  
  // File upload state helper
  const [isDragging, setIsDragging] = useState(false);

  // Lists of users grouped by role
  const requestersList = useMemo(() => allUsers, [allUsers]);
  const buyersList = useMemo(() => allUsers.filter(u => u.role === UserRole.COMPRADOR || u.role === UserRole.ADMIN), [allUsers]);
  const attendantsList = useMemo(() => allUsers.filter(u => u.role === UserRole.ATENDENTE || u.role === UserRole.ADMIN), [allUsers]);

  // 1. INTELLIGENT FILTERING AND SEARCH
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      // Full-text intelligent search
      const matchSearch = searchTerm === "" || [
        req.numeroSC,
        req.produtoCodigo,
        req.produtoDescricao,
        req.solicitanteNome,
        req.compradorNome,
        req.atendenteNome,
        req.centroCustoDescricao,
        req.localEntregaDescricao,
        req.observacoes || ""
      ].some(val => val.toLowerCase().includes(searchTerm.toLowerCase()));

      // Field Filters
      const matchPrioridade = filterPrioridade === "" || req.prioridade === filterPrioridade;
      const matchSituacao = filterSituacao === "" || req.situacaoAtual === filterSituacao;
      const matchCentroCusto = filterCentroCusto === "" || req.centroCustoId === filterCentroCusto;
      const matchSolicitante = filterSolicitante === "" || req.solicitanteId === filterSolicitante;
      const matchComprador = filterComprador === "" || req.compradorId === filterComprador;
      const matchLocal = filterLocal === "" || req.localEntregaId === filterLocal;

      // Dates bounds
      const matchDateStart = filterDateStart === "" || req.dataSolicitacao >= filterDateStart;
      const matchDateEnd = filterDateEnd === "" || req.dataSolicitacao <= filterDateEnd;

      // Restrict read access based on role
      // Usuário can only see requests they created
      const matchUserRoleAccess = currentUser.role !== UserRole.USUARIO || req.solicitanteId === currentUser.id;

      return matchSearch && matchPrioridade && matchSituacao && matchCentroCusto && 
             matchSolicitante && matchComprador && matchLocal && matchDateStart && 
             matchDateEnd && matchUserRoleAccess;
    });
  }, [
    requests, searchTerm, filterPrioridade, filterSituacao, filterCentroCusto,
    filterSolicitante, filterComprador, filterLocal, filterDateStart, filterDateEnd, currentUser
  ]);

  // Sorting
  const sortedRequests = useMemo(() => {
    const sorted = [...filteredRequests];
    sorted.sort((a, b) => {
      const aVal = a[sortBy] || "";
      const bVal = b[sortBy] || "";
      
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      }
      
      return sortOrder === "asc" 
        ? String(aVal).localeCompare(String(bVal)) 
        : String(bVal).localeCompare(String(aVal));
    });
    return sorted;
  }, [filteredRequests, sortBy, sortOrder]);

  // Pagination bounds
  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedRequests.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedRequests, currentPage]);

  const totalPages = Math.ceil(sortedRequests.length / itemsPerPage);

  const handleSort = (field: keyof PurchaseRequest) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // 2. EXPORT FUNCTIONS
  const exportToCSV = () => {
    const headers = "Numero SC,Data Solicitacao,Solicitante,Atendente,Comprador,Centro de Custo,Produto Codigo,Produto Descricao,Quantidade,Prioridade,Situacao,Prazo Entrega,Local Entrega,Data Conclusao,Observacoes\n";
    const rows = filteredRequests.map(r => 
      `"${r.numeroSC}","${r.dataSolicitacao}","${r.solicitanteNome}","${r.atendenteNome}","${r.compradorNome}","${r.centroCustoCodigo} - ${r.centroCustoDescricao}","${r.produtoCodigo}","${r.produtoDescricao}",${r.quantidade},"${r.prioridade}","${r.situacaoAtual}","${r.prazoEntrega}","${r.localEntregaDescricao}","${r.dataConclusao || "-"}","${(r.observacoes || "").replace(/"/g, '""')}"`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `Tiger_Rentank_SC_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify("Relatório CSV exportado com sucesso!", "sucesso");
  };

  const exportToExcel = () => {
    // Simulating XLS via Tab-Delimited CSV that Excel reads natively
    const headers = "Número SC\tData Solicitação\tSolicitante\tAtendente\tComprador\tCentro de Custo\tCódigo Produto\tDescrição Produto\tQuantidade\tPrioridade\tSituação Atual\tPrazo de Entrega\tLocal de Entrega\tData Conclusão\tDias Processamento\tObservações\n";
    const rows = filteredRequests.map(r => 
      `${r.numeroSC}\t${r.dataSolicitacao}\t${r.solicitanteNome}\t${r.atendenteNome}\t${r.compradorNome}\t${r.centroCustoCodigo} - ${r.centroCustoDescricao}\t${r.produtoCodigo}\t${r.produtoDescricao}\t${r.quantidade}\t${r.prioridade}\t${r.situacaoAtual}\t${r.prazoEntrega}\t${r.localEntregaDescricao}\t${r.dataConclusao || "-"}\t${r.diasEntreSolicitacaoEConclusao || "-"}\t${(r.observacoes || "").replace(/\n/g, ' ')}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `Tiger_Rentank_SC_Export_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify("Relatório estruturado para Excel exportado com sucesso!", "sucesso");
  };

  const triggerPrint = () => {
    window.print();
  };

  // 3. PRODUCT AUTOFILL ACTION
  const handleProductSelect = (code: string) => {
    const selectedProd = products.find(p => p.codigo === code);
    if (selectedProd) {
      setFormProdutoCodigo(selectedProd.codigo);
      setFormProdutoDescricao(selectedProd.descricao);
    }
  };

  // 4. FORM MODAL OPEN TRIGGERS
  const openCreateModal = () => {
    setIsEditMode(false);
    // Generate randomized but progressive SC number
    const nextNum = Math.floor(100000 + Math.random() * 900000);
    setFormSCNumero(`SC-${nextNum}`);
    setFormDataSolicitacao("2026-07-08"); // Current date
    setFormSolicitanteId(currentUser.id);
    setFormAtendenteId(attendantsList[0]?.id || "");
    setFormCompradorId(buyersList[0]?.id || "");
    setFormCentroCustoId(costCenters[0]?.id || "");
    setFormProdutoCodigo(products[0]?.codigo || "");
    setFormProdutoDescricao(products[0]?.descricao || "");
    setFormQuantidade(1);
    setFormPrioridade("Normal");
    setFormSituacao("Pendente");
    
    // Automatically set deadline 15 days ahead
    const deadline = new Date("2026-07-08");
    deadline.setDate(deadline.getDate() + 15);
    setFormPrazoEntrega(deadline.toISOString().split('T')[0]);
    
    setFormLocalEntregaId(locations[0]?.id || "");
    setFormObservacoes("");
    setFormAnexos([]);
    setIsModalOpen(true);
  };

  const openEditModal = (req: PurchaseRequest) => {
    setIsEditMode(true);
    setSelectedRequest(req);
    
    setFormSCNumero(req.numeroSC);
    setFormDataSolicitacao(req.dataSolicitacao);
    setFormSolicitanteId(req.solicitanteId);
    setFormAtendenteId(req.atendenteId);
    setFormCompradorId(req.compradorId);
    setFormCentroCustoId(req.centroCustoId);
    setFormProdutoCodigo(req.produtoCodigo);
    setFormProdutoDescricao(req.produtoDescricao);
    setFormQuantidade(req.quantidade);
    setFormPrioridade(req.prioridade);
    setFormSituacao(req.situacaoAtual);
    setFormPrazoEntrega(req.prazoEntrega);
    setFormLocalEntregaId(req.localEntregaId);
    setFormObservacoes(req.observacoes || "");
    setFormAnexos(req.anexos);
    setIsModalOpen(true);
  };

  // 5. FILE UPLOAD SIMULATOR
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      simulateFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      simulateFileUpload(e.target.files[0]);
    }
  };

  const simulateFileUpload = (file: File) => {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    const newAttach: SCAttachment = {
      name: file.name,
      size: `${sizeMB} MB`,
      type: file.name.split('.').pop() || "unknown",
      url: "#",
      uploadedAt: "2026-07-08"
    };
    setFormAnexos([...formAnexos, newAttach]);
    onNotify(`Arquivo "${file.name}" anexado com sucesso!`, "info");
  };

  const removeAttachment = (index: number) => {
    const updated = [...formAnexos];
    updated.splice(index, 1);
    setFormAnexos(updated);
  };

  // 6. SAVE FORM ACTION (With audit log tracking)
  const handleSaveRequest = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedSolicitante = requestersList.find(u => u.id === formSolicitanteId);
    const selectedAtendente = attendantsList.find(u => u.id === formAtendenteId);
    const selectedComprador = buyersList.find(u => u.id === formCompradorId);
    const selectedCC = costCenters.find(c => c.id === formCentroCustoId);
    const selectedLoc = locations.find(l => l.id === formLocalEntregaId);

    // Validate
    if (formQuantidade <= 0) {
      onNotify("A quantidade do produto deve ser maior que zero.", "alerta");
      return;
    }

    // Dynamic processing delay calculations if Concluído is chosen
    let diasProcessamento: number | undefined = undefined;
    let dataFim: string | undefined = undefined;
    if (formSituacao === "Concluído") {
      dataFim = "2026-07-08"; // current date
      const d1 = new Date(formDataSolicitacao);
      const d2 = new Date(dataFim);
      const diffTime = Math.abs(d2.getTime() - d1.getTime());
      diasProcessamento = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    if (isEditMode && selectedRequest) {
      // 1. Audit check: compile state difference
      const historyLogs: SCHistory[] = [...selectedRequest.historico];
      const beforeState = selectedRequest.situacaoAtual;
      
      if (beforeState !== formSituacao) {
        historyLogs.push({
          id: `H-${Date.now()}`,
          usuario: currentUser.nome,
          data: "2026-07-08",
          hora: "08:16",
          alteracao: `Mudança de situação da solicitação de compras`,
          ip: "192.168.1.1",
          antes: beforeState,
          depois: formSituacao
        });
        
        onNotify(`Status da SC ${selectedRequest.numeroSC} alterado para ${formSituacao}.`, "sucesso", selectedRequest.numeroSC);
      } else {
        historyLogs.push({
          id: `H-${Date.now()}`,
          usuario: currentUser.nome,
          data: "2026-07-08",
          hora: "08:16",
          alteracao: `Edição de campos gerais da SC`,
          ip: "192.168.1.1",
          antes: beforeState,
          depois: formSituacao
        });
      }

      const updatedRequest: PurchaseRequest = {
        ...selectedRequest,
        numeroSC: formSCNumero,
        dataSolicitacao: formDataSolicitacao,
        solicitanteId: formSolicitanteId,
        solicitanteNome: selectedSolicitante?.nome || "Não definido",
        atendenteId: formAtendenteId,
        atendenteNome: selectedAtendente?.nome || "Não definido",
        compradorId: formCompradorId,
        compradorNome: selectedComprador?.nome || "Não definido",
        centroCustoId: formCentroCustoId,
        centroCustoCodigo: selectedCC?.codigo || "000000",
        centroCustoDescricao: selectedCC?.descricao || "Não definido",
        produtoCodigo: formProdutoCodigo,
        produtoDescricao: formProdutoDescricao,
        quantidade: formQuantidade,
        prioridade: formPrioridade,
        situacaoAtual: formSituacao,
        prazoEntrega: formPrazoEntrega,
        localEntregaId: formLocalEntregaId,
        localEntregaDescricao: selectedLoc?.descricao || "Não definido",
        dataConclusao: dataFim,
        diasEntreSolicitacaoEConclusao: diasProcessamento,
        observacoes: formObservacoes,
        anexos: formAnexos,
        historico: historyLogs
      };

      onUpdateRequest(updatedRequest);
      onNotify(`Solicitação ${formSCNumero} atualizada com sucesso!`, "sucesso");
    } else {
      // Create new SC
      const newRequest: PurchaseRequest = {
        id: `SC-${Date.now()}`,
        numeroSC: formSCNumero,
        dataSolicitacao: formDataSolicitacao,
        solicitanteId: formSolicitanteId,
        solicitanteNome: selectedSolicitante?.nome || currentUser.nome,
        atendenteId: formAtendenteId,
        atendenteNome: selectedAtendente?.nome || "-",
        compradorId: formCompradorId,
        compradorNome: selectedComprador?.nome || "-",
        centroCustoId: formCentroCustoId,
        centroCustoCodigo: selectedCC?.codigo || "000000",
        centroCustoDescricao: selectedCC?.descricao || "-",
        produtoCodigo: formProdutoCodigo,
        produtoDescricao: formProdutoDescricao,
        quantidade: formQuantidade,
        prioridade: formPrioridade,
        situacaoAtual: formSituacao,
        prazoEntrega: formPrazoEntrega,
        localEntregaId: formLocalEntregaId,
        localEntregaDescricao: selectedLoc?.descricao || "-",
        observacoes: formObservacoes,
        anexos: formAnexos,
        historico: [
          {
            id: `H-init`,
            usuario: currentUser.nome,
            data: "2026-07-08",
            hora: "08:16",
            alteracao: `Inclusão da Solicitação no sistema`,
            ip: "192.168.1.1",
            antes: "-",
            depois: formSituacao
          }
        ]
      };

      onAddRequest(newRequest);
      onNotify(`Solicitação de Compra ${formSCNumero} criada com sucesso!`, "sucesso", formSCNumero);
    }

    setIsModalOpen(false);
  };

  // 7. CHEVRON CHECKS FOR WORKFLOW STATUS TRANSITIONS
  const getWorkflowStepIndex = (status: SCSituation) => {
    if (status === "Cancelado") return -1;
    const order: SCSituation[] = [
      "Pendente",
      "Aguardando Aprovação",
      "Aprovada",
      "Em Cotação",
      "Comprando",
      "Pedido Emitido",
      "Aguardando Entrega",
      "Recebido",
      "Concluído"
    ];
    return order.indexOf(status);
  };

  const handleStatusWorkflowClick = (targetStatus: SCSituation) => {
    if (!selectedRequest) return;
    
    // Check permissions
    if (currentUser.role === UserRole.USUARIO && currentUser.id !== selectedRequest.solicitanteId) {
      onNotify("Você não tem permissão para alterar solicitações de terceiros.", "alerta");
      return;
    }
    if (currentUser.role === UserRole.COMPRADOR && !["Em Cotação", "Comprando", "Pedido Emitido", "Aguardando Entrega"].includes(targetStatus)) {
      onNotify("Compradores só podem mover a SC nas fases operacionais de suprimentos.", "alerta");
      return;
    }
    if (currentUser.role === UserRole.ATENDENTE && !["Recebido", "Concluído", "Aguardando Entrega"].includes(targetStatus)) {
      onNotify("Atendentes só podem receber ou concluir as solicitações.", "alerta");
      return;
    }
    if (currentUser.role === UserRole.GESTOR && targetStatus === "Pendente" && selectedRequest.situacaoAtual === "Concluído") {
      // Reabrir
    } else if (currentUser.role === UserRole.GESTOR && !["Aprovada", "Cancelado"].includes(targetStatus) && selectedRequest.situacaoAtual === "Aguardando Aprovação") {
      onNotify("Gestores de Setor só possuem direito de Aprovar ou Cancelar o pedido.", "alerta");
      return;
    }

    // Save transition log
    const before = selectedRequest.situacaoAtual;
    const historyLogs = [...selectedRequest.historico, {
      id: `H-wf-${Date.now()}`,
      usuario: currentUser.nome,
      data: "2026-07-08",
      hora: "08:16",
      alteracao: `Avanço de fase via workflow interativo`,
      ip: "192.168.1.1",
      antes: before,
      depois: targetStatus
    }];

    let diasProc = selectedRequest.diasEntreSolicitacaoEConclusao;
    let dataFim = selectedRequest.dataConclusao;
    if (targetStatus === "Concluído") {
      dataFim = "2026-07-08";
      const d1 = new Date(selectedRequest.dataSolicitacao);
      const d2 = new Date(dataFim);
      const diffTime = Math.abs(d2.getTime() - d1.getTime());
      diasProc = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    const updated: PurchaseRequest = {
      ...selectedRequest,
      situacaoAtual: targetStatus,
      historico: historyLogs,
      dataConclusao: dataFim,
      diasEntreSolicitacaoEConclusao: diasProc
    };

    onUpdateRequest(updated);
    setSelectedRequest(updated);
    onNotify(`Fase da SC alterada com sucesso para ${targetStatus}.`, "sucesso", selectedRequest.numeroSC);
  };

  return (
    <div className="space-y-6">
      
      {/* SECTOR TOP ACTIONS */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
        
        {/* Full-text search and Filters button */}
        <div className="flex flex-1 max-w-lg items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-gray-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Pesquisa inteligente (SC#, produto, solicitante, CC...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-xs shadow-sm focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
              showFilters || filterPrioridade || filterSituacao || filterCentroCusto || filterSolicitante || filterComprador || filterLocal || filterDateStart || filterDateEnd
                ? "bg-blue-50 border-blue-200 text-blue-700 dark:bg-slate-800 dark:border-slate-700 dark:text-blue-300"
                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filtros Avançados</span>
          </button>
        </div>

        {/* Action Buttons: Export + Create */}
        <div className="flex flex-wrap items-center gap-2">
          
          <div className="flex items-center rounded-lg border border-gray-200 bg-white p-0.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={exportToExcel}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-50 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              title="Exportar para Excel"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              <span className="hidden md:inline">Excel</span>
            </button>
            <button
              onClick={exportToCSV}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-50 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              title="Exportar para CSV"
            >
              <FileText className="h-4 w-4 text-blue-600" />
              <span className="hidden md:inline">CSV</span>
            </button>
            <button
              onClick={triggerPrint}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-50 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              title="Imprimir Relatório"
            >
              <Printer className="h-4 w-4 text-slate-600" />
              <span className="hidden md:inline">Imprimir</span>
            </button>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-md shadow-blue-500/15 cursor-pointer transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Nova Solicitação</span>
          </button>

        </div>
      </div>

      {/* FILTER COLLAPSIBLE PANEL */}
      {showFilters && (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 no-print animate-in fade-in duration-200">
          
          {/* Prioridade */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">Prioridade</label>
            <select
              value={filterPrioridade}
              onChange={(e) => setFilterPrioridade(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white p-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="">Todas</option>
              <option value="Normal">Normal</option>
              <option value="Urgente">Urgente</option>
              <option value="Emergencial">Emergencial</option>
            </select>
          </div>

          {/* Situação */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">Situação Atual</label>
            <select
              value={filterSituacao}
              onChange={(e) => setFilterSituacao(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white p-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="">Todas</option>
              <option value="Pendente">Pendente</option>
              <option value="Aguardando Aprovação">Aguardando Aprovação</option>
              <option value="Aprovada">Aprovada</option>
              <option value="Em Cotação">Em Cotação</option>
              <option value="Comprando">Comprando</option>
              <option value="Pedido Emitido">Pedido Emitido</option>
              <option value="Aguardando Entrega">Aguardando Entrega</option>
              <option value="Recebido">Recebido</option>
              <option value="Concluído">Concluído</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>

          {/* Centro de Custo */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">Centro de Custo</label>
            <select
              value={filterCentroCusto}
              onChange={(e) => setFilterCentroCusto(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white p-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="">Todos</option>
              {costCenters.map(cc => (
                <option key={cc.id} value={cc.id}>{cc.codigo} - {cc.descricao}</option>
              ))}
            </select>
          </div>

          {/* Local de Entrega */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">Local de Entrega</label>
            <select
              value={filterLocal}
              onChange={(e) => setFilterLocal(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white p-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="">Todos</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>{loc.descricao}</option>
              ))}
            </select>
          </div>

          {/* Solicitante */}
          {currentUser.role !== UserRole.USUARIO && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">Solicitante</label>
              <select
                value={filterSolicitante}
                onChange={(e) => setFilterSolicitante(e.target.value)}
                className="w-full rounded-md border border-gray-200 bg-white p-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <option value="">Todos</option>
                {requestersList.map(u => (
                  <option key={u.id} value={u.id}>{u.nome}</option>
                ))}
              </select>
            </div>
          )}

          {/* Comprador */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">Comprador Responsável</label>
            <select
              value={filterComprador}
              onChange={(e) => setFilterComprador(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white p-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="">Todos</option>
              {buyersList.map(u => (
                <option key={u.id} value={u.id}>{u.nome}</option>
              ))}
            </select>
          </div>

          {/* Date bounds */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">De (Data Solicitação)</label>
            <input
              type="date"
              value={filterDateStart}
              onChange={(e) => setFilterDateStart(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white p-1 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            />
          </div>

          {/* Date End */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase">Até (Data Solicitação)</label>
            <input
              type="date"
              value={filterDateEnd}
              onChange={(e) => setFilterDateEnd(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-white p-1 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            />
          </div>

          {/* Reset Filters button */}
          <div className="col-span-full flex justify-end">
            <button
              onClick={() => {
                setFilterPrioridade("");
                setFilterSituacao("");
                setFilterCentroCusto("");
                setFilterSolicitante("");
                setFilterComprador("");
                setFilterLocal("");
                setFilterDateStart("");
                setFilterDateEnd("");
                setSearchTerm("");
              }}
              className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Limpar Filtros</span>
            </button>
          </div>

        </div>
      )}

      {/* DETAILED PRINT-ONLY HEADER */}
      <div className="hidden print-only py-4 border-b-2 border-slate-900">
        <h1 className="text-xl font-bold font-display uppercase tracking-wider text-slate-950">Tiger Rentank - Relatório de SC</h1>
        <p className="text-xs text-slate-500">Emitido em 2026-07-08 às 08:16 - Operador: {currentUser.nome}</p>
        <p className="text-xs text-slate-500 mt-1">
          Filtros ativos: {filterSituacao && `Situação: ${filterSituacao} | `} {filterPrioridade && `Prioridade: ${filterPrioridade} | `} Total de itens listados: {sortedRequests.length}
        </p>
      </div>

      {/* TABLE DATA LIST */}
      <div className="rounded-xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:bg-slate-850 dark:text-slate-400 border-b border-gray-100 dark:border-slate-800">
                <th className="px-5 py-3 cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("numeroSC")}>
                  Número SC {sortBy === "numeroSC" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("dataSolicitacao")}>
                  Solicitação {sortBy === "dataSolicitacao" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("solicitanteNome")}>
                  Solicitante {sortBy === "solicitanteNome" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("produtoDescricao")}>
                  Produto / SKU {sortBy === "produtoDescricao" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 text-right cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("quantidade")}>
                  Qtd {sortBy === "quantidade" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("prioridade")}>
                  Prioridade {sortBy === "prioridade" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("situacaoAtual")}>
                  Situação {sortBy === "situacaoAtual" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 cursor-pointer select-none hover:bg-gray-100/50 dark:hover:bg-slate-800" onClick={() => handleSort("prazoEntrega")}>
                  Prazo {sortBy === "prazoEntrega" && (sortOrder === "asc" ? "▲" : "▼")}
                </th>
                <th className="px-5 py-3 text-right no-print">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {paginatedRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-xs text-gray-400 dark:text-slate-500">
                    Nenhuma Solicitação de Compra encontrada para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                paginatedRequests.map((req) => {
                  // Overdue calculation
                  const isOverdue = req.situacaoAtual !== "Concluído" && req.situacaoAtual !== "Cancelado" && req.prazoEntrega < "2026-07-08";
                  
                  return (
                    <tr 
                      key={req.id} 
                      className={`text-xs text-gray-700 dark:text-slate-300 transition-colors hover:bg-gray-50/50 dark:hover:bg-slate-800/40 cursor-pointer ${
                        selectedRequest?.id === req.id ? "bg-blue-50/30 dark:bg-blue-950/10" : ""
                      }`}
                      onClick={() => setSelectedRequest(req)}
                    >
                      <td className="px-5 py-3.5 font-bold font-mono text-gray-900 dark:text-white">
                        {req.numeroSC}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {req.dataSolicitacao}
                      </td>
                      <td className="px-5 py-3.5 truncate max-w-[120px]" title={req.solicitanteNome}>
                        {req.solicitanteNome}
                      </td>
                      <td className="px-5 py-3.5 max-w-[180px]">
                        <p className="font-semibold text-gray-900 dark:text-slate-200 truncate">{req.produtoDescricao}</p>
                        <span className="text-[10px] font-mono text-gray-400 dark:text-slate-500">{req.produtoCodigo}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold font-mono">
                        {req.quantidade}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ${
                          req.prioridade === "Normal" 
                            ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                            : req.prioridade === "Urgente"
                            ? "bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300"
                            : "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300"
                        }`}>
                          {req.prioridade}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ${
                          req.situacaoAtual === "Concluído"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                            : req.situacaoAtual === "Cancelado"
                            ? "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-400"
                            : isOverdue
                            ? "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300"
                            : req.situacaoAtual === "Aguardando Entrega"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-300"
                            : req.situacaoAtual === "Aguardando Aprovação"
                            ? "bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300"
                            : "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
                        }`}>
                          {isOverdue ? "Atrasada" : req.situacaoAtual}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          <span className={isOverdue ? "text-red-600 font-bold dark:text-red-400" : ""}>{req.prazoEntrega}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right no-print">
                        <div className="flex items-center justify-end space-x-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedRequest(req)}
                            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
                            title="Ver Detalhes / Timeline"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          
                          {/* Render edit and delete if permission matches */}
                          {(currentUser.role === UserRole.ADMIN || 
                            currentUser.role === UserRole.GESTOR || 
                            (currentUser.role === UserRole.USUARIO && req.solicitanteId === currentUser.id && req.situacaoAtual === "Pendente")) && (
                            <>
                              <button
                                onClick={() => openEditModal(req)}
                                className="rounded p-1 text-blue-500 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-800 cursor-pointer"
                                title="Editar Solicitação"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Tem certeza que deseja excluir a solicitação ${req.numeroSC}?`)) {
                                    onDeleteRequest(req.id);
                                    if (selectedRequest?.id === req.id) setSelectedRequest(null);
                                    onNotify(`Solicitação ${req.numeroSC} excluída permanentemente.`, "sucesso");
                                  }
                                }}
                                className="rounded p-1 text-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-slate-800 cursor-pointer"
                                title="Excluir Permanente"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION PANEL */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3.5 dark:border-slate-800 no-print">
            <span className="text-xs text-gray-500 dark:text-slate-400">
              Mostrando de <span className="font-semibold text-gray-800 dark:text-white">{(currentPage - 1) * itemsPerPage + 1}</span> até <span className="font-semibold text-gray-800 dark:text-white">{Math.min(currentPage * itemsPerPage, sortedRequests.length)}</span> de <span className="font-semibold text-gray-800 dark:text-white">{sortedRequests.length}</span> registros
            </span>
            <div className="flex space-x-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="rounded-md border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 cursor-pointer"
              >
                Anterior
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                    currentPage === idx + 1
                      ? "bg-blue-600 text-white"
                      : "border border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="rounded-md border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 cursor-pointer"
              >
                Próximo
              </button>
            </div>
          </div>
        )}

      </div>

      {/* SELECTED SC SUMMARY: WORKFLOW PROGRESS & AUDIT LOGS */}
      {selectedRequest && (
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6">
          
          {/* Header detail */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-gray-50 pb-4 dark:border-slate-800">
            <div>
              <span className="text-[10px] font-bold tracking-wider text-blue-600 dark:text-blue-400 uppercase">Visão Detalhada do Processo</span>
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white font-display">Solicitação {selectedRequest.numeroSC}</h3>
                <span className={`text-xs font-semibold rounded px-2.5 py-0.5 ${
                  selectedRequest.prioridade === "Normal" ? "bg-slate-100 text-slate-800 dark:bg-slate-800" :
                  selectedRequest.prioridade === "Urgente" ? "bg-orange-100 text-orange-800 dark:bg-orange-900" : "bg-red-100 text-red-800 dark:bg-red-900"
                }`}>
                  Prioridade {selectedRequest.prioridade}
                </span>
              </div>
            </div>
            
            {/* Action simulation toolbar inside details */}
            <div className="flex flex-wrap items-center gap-2 no-print">
              {/* Approval trigger (Gestor/Admin) */}
              {selectedRequest.situacaoAtual === "Aguardando Aprovação" && (currentUser.role === UserRole.GESTOR || currentUser.role === UserRole.ADMIN) && (
                <>
                  <button
                    onClick={() => handleStatusWorkflowClick("Aprovada")}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Aprovar Solicitação</span>
                  </button>
                  <button
                    onClick={() => handleStatusWorkflowClick("Cancelado")}
                    className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Reprovar & Cancelar</span>
                  </button>
                </>
              )}

              {/* Purchase workflow controls (Comprador/Admin) */}
              {selectedRequest.situacaoAtual === "Aprovada" && (currentUser.role === UserRole.COMPRADOR || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => handleStatusWorkflowClick("Em Cotação")}
                  className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Iniciar Cotação</span>
                </button>
              )}

              {selectedRequest.situacaoAtual === "Em Cotação" && (currentUser.role === UserRole.COMPRADOR || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => handleStatusWorkflowClick("Comprando")}
                  className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700 cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                  <span>Finalizar Cotação & Comprar</span>
                </button>
              )}

              {selectedRequest.situacaoAtual === "Comprando" && (currentUser.role === UserRole.COMPRADOR || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => handleStatusWorkflowClick("Pedido Emitido")}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Emitir Pedido de Compra</span>
                </button>
              )}

              {selectedRequest.situacaoAtual === "Pedido Emitido" && (currentUser.role === UserRole.COMPRADOR || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => handleStatusWorkflowClick("Aguardando Entrega")}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                >
                  <Clock className="h-4 w-4" />
                  <span>Registrar Envio / Trânsito</span>
                </button>
              )}

              {/* Delivery confirmation workflow (Atendente/Admin) */}
              {selectedRequest.situacaoAtual === "Aguardando Entrega" && (currentUser.role === UserRole.ATENDENTE || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => handleStatusWorkflowClick("Recebido")}
                  className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 cursor-pointer"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Confirmar Recebimento Físico</span>
                </button>
              )}

              {selectedRequest.situacaoAtual === "Recebido" && (currentUser.role === UserRole.ATENDENTE || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => handleStatusWorkflowClick("Concluído")}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Finalizar & Encerrar SC</span>
                </button>
              )}

              {/* Re-open (Gestor/Admin) */}
              {(selectedRequest.situacaoAtual === "Concluído" || selectedRequest.situacaoAtual === "Cancelado") && (currentUser.role === UserRole.GESTOR || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => handleStatusWorkflowClick("Pendente")}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reabrir Solicitação</span>
                </button>
              )}
            </div>
          </div>

          {/* WORKFLOW PATH GRAPHIC */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-slate-500 uppercase font-display">Workflow da SC</h4>
            
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:flex-wrap no-print">
              {[
                "Pendente",
                "Aguardando Aprovação",
                "Aprovada",
                "Em Cotação",
                "Comprando",
                "Pedido Emitido",
                "Aguardando Entrega",
                "Recebido",
                "Concluído"
              ].map((step, idx) => {
                const currentIdx = getWorkflowStepIndex(selectedRequest.situacaoAtual);
                const isActive = step === selectedRequest.situacaoAtual;
                const isPassed = getWorkflowStepIndex(step as SCSituation) < currentIdx;
                
                return (
                  <div key={idx} className="flex items-center space-x-1.5">
                    <div className={`flex items-center space-x-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                      isActive 
                        ? "bg-blue-600 text-white ring-2 ring-blue-500/20"
                        : isPassed
                        ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300"
                        : "bg-gray-50 text-gray-400 dark:bg-slate-800/40 dark:text-slate-500"
                    }`}>
                      <span className="h-3.5 w-3.5 flex items-center justify-center rounded-full text-[9px] border border-current font-bold">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                    {idx < 8 && <ChevronRight className="hidden sm:block h-3.5 w-3.5 text-gray-300 dark:text-slate-700" />}
                  </div>
                );
              })}

              {selectedRequest.situacaoAtual === "Cancelado" && (
                <div className="rounded-md bg-red-100 px-3 py-1 text-[11px] font-bold text-red-800 dark:bg-red-950/40 dark:text-red-300">
                  Cancelada / Reprovada
                </div>
              )}
            </div>
          </div>

          {/* TIMELINE & METADATA DETAILS BOX */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            
            {/* Primary Request metadata details */}
            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-2 gap-4 bg-gray-50/50 dark:bg-slate-850/40 rounded-xl p-4 border border-gray-100/50 dark:border-slate-800">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">Solicitante</p>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 mt-0.5">{selectedRequest.solicitanteNome}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">Centro de Custo</p>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 mt-0.5 truncate" title={selectedRequest.centroCustoDescricao}>
                    {selectedRequest.centroCustoCodigo} - {selectedRequest.centroCustoDescricao}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">Atendente Atribuído</p>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 mt-0.5">{selectedRequest.atendenteNome}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">Comprador Responsável</p>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 mt-0.5">{selectedRequest.compradorNome}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">Local de Entrega</p>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 mt-0.5 truncate" title={selectedRequest.localEntregaDescricao}>
                    {selectedRequest.localEntregaDescricao}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">Dias de Processamento</p>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 mt-0.5 font-mono">
                    {selectedRequest.diasEntreSolicitacaoEConclusao !== undefined 
                      ? `${selectedRequest.diasEntreSolicitacaoEConclusao} dias` 
                      : `Em andamento (criada há ${Math.ceil(Math.abs(new Date("2026-07-08").getTime() - new Date(selectedRequest.dataSolicitacao).getTime()) / (1000 * 60 * 60 * 24))} dias)`}
                  </p>
                </div>
                
                {selectedRequest.observacoes && (
                  <div className="col-span-2 border-t border-gray-100/50 dark:border-slate-800 pt-3 mt-1">
                    <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase">Observações Gerais</p>
                    <p className="text-xs text-gray-700 dark:text-slate-300 mt-1 leading-normal italic whitespace-pre-wrap">
                      "{selectedRequest.observacoes}"
                    </p>
                  </div>
                )}
              </div>

              {/* ATTACHMENTS LIST PANEL */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-slate-500 uppercase font-display">
                  Anexos e Documentos ({selectedRequest.anexos.length})
                </h4>
                {selectedRequest.anexos.length === 0 ? (
                  <p className="text-xs text-gray-400 italic dark:text-slate-500">Nenhum documento anexado.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedRequest.anexos.map((at, idx) => (
                      <div key={idx} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50/30 p-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                        <div className="flex items-center space-x-2 truncate">
                          <Paperclip className="h-4 w-4 text-blue-500 shrink-0" />
                          <div className="truncate text-xs">
                            <p className="font-medium text-gray-800 dark:text-slate-200 truncate" title={at.name}>{at.name}</p>
                            <p className="text-[9px] text-gray-400 dark:text-slate-500">{at.size} • Enviado {at.uploadedAt}</p>
                          </div>
                        </div>
                        <a
                          href={at.url}
                          onClick={(e) => { e.preventDefault(); alert("Baixando arquivo simulado: " + at.name); }}
                          className="text-[10px] font-semibold text-blue-600 hover:underline dark:text-blue-400 cursor-pointer px-2 shrink-0"
                        >
                          Baixar
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* TIMELINE HISTORICO LOG PANEL */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold tracking-wider text-gray-400 dark:text-slate-500 uppercase font-display flex items-center gap-1">
                <History className="h-4 w-4 text-gray-400" />
                <span>Histórico de Alterações</span>
              </h4>

              <div className="relative border-l-2 border-gray-100 pl-4 space-y-4 dark:border-slate-800 max-h-72 overflow-y-auto pr-1">
                {selectedRequest.historico.map((log, idx) => (
                  <div key={log.id || idx} className="relative text-xs">
                    {/* Circle timeline dot */}
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-500 dark:border-slate-900"></span>
                    
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-800 dark:text-slate-200">{log.usuario}</span>
                        <span className="text-[9px] text-gray-400 dark:text-slate-500 font-mono">{log.data} às {log.hora}</span>
                      </div>
                      <p className="text-gray-600 dark:text-slate-400 text-[11px] leading-tight">{log.alteracao}</p>
                      
                      {log.antes !== "-" && (
                        <div className="flex items-center space-x-1 text-[9px] mt-1 bg-gray-50 dark:bg-slate-850 px-1.5 py-0.5 rounded w-max">
                          <span className="text-gray-400 line-through">{log.antes}</span>
                          <span className="text-gray-400">→</span>
                          <span className="text-blue-600 font-bold dark:text-blue-400">{log.depois}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* MODAL INCLUSÃO / EDIÇÃO DE SC */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl rounded-xl border border-gray-100 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white font-display">
                  {isEditMode ? `Editar Solicitação de Compra: ${formSCNumero}` : "Abertura de Nova Solicitação de Compra"}
                </h3>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 mt-0.5">
                  Preencha os dados de aquisição. Os campos com asterisco são obrigatórios.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveRequest} className="p-6 max-h-[75vh] overflow-y-auto space-y-4">
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                
                {/* Número SC */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Número SC *</label>
                  <input
                    type="text"
                    required
                    value={formSCNumero}
                    onChange={(e) => setFormSCNumero(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 font-mono font-bold"
                  />
                </div>

                {/* Data Solicitação */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Data Solicitação *</label>
                  <input
                    type="date"
                    required
                    value={formDataSolicitacao}
                    onChange={(e) => setFormDataSolicitacao(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  />
                </div>

                {/* Prazo Entrega */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Prazo de Entrega *</label>
                  <input
                    type="date"
                    required
                    value={formPrazoEntrega}
                    onChange={(e) => setFormPrazoEntrega(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  />
                </div>

                {/* Solicitante */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Solicitante *</label>
                  <select
                    required
                    value={formSolicitanteId}
                    onChange={(e) => setFormSolicitanteId(e.target.value)}
                    disabled={currentUser.role === UserRole.USUARIO}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {requestersList.map(u => (
                      <option key={u.id} value={u.id}>{u.nome} ({u.cargo})</option>
                    ))}
                  </select>
                </div>

                {/* Atendente */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Atendente Designado</label>
                  <select
                    value={formAtendenteId}
                    onChange={(e) => setFormAtendenteId(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <option value="">Nenhum</option>
                    {attendantsList.map(u => (
                      <option key={u.id} value={u.id}>{u.nome}</option>
                    ))}
                  </select>
                </div>

                {/* Comprador */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Comprador Responsável</label>
                  <select
                    value={formCompradorId}
                    onChange={(e) => setFormCompradorId(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <option value="">Nenhum</option>
                    {buyersList.map(u => (
                      <option key={u.id} value={u.id}>{u.nome}</option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Centro de Custo */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Centro de Custo *</label>
                  <select
                    required
                    value={formCentroCustoId}
                    onChange={(e) => setFormCentroCustoId(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {costCenters.map(cc => (
                      <option key={cc.id} value={cc.id}>{cc.codigo} - {cc.descricao}</option>
                    ))}
                  </select>
                </div>

                {/* Local de Entrega */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Local de Entrega *</label>
                  <select
                    required
                    value={formLocalEntregaId}
                    onChange={(e) => setFormLocalEntregaId(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {locations.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.descricao}</option>
                    ))}
                  </select>
                </div>

                {/* Prioridade */}
                <div>
                  <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Prioridade *</label>
                  <select
                    required
                    value={formPrioridade}
                    onChange={(e) => setFormPrioridade(e.target.value as SCPriority)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Urgente">Urgente</option>
                    <option value="Emergencial">Emergencial</option>
                  </select>
                </div>
              </div>

              {/* PRODUCT INFO PANEL WITH AUTOFILL */}
              <div className="bg-blue-50/20 rounded-xl p-4 border border-blue-100/50 dark:bg-slate-850/10 dark:border-slate-800 space-y-4">
                <span className="text-[10px] font-bold tracking-wider text-blue-600 dark:text-blue-400 uppercase block font-display">
                  Informação do Item / Produto
                </span>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  {/* Select Product */}
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Vincular Produto Cadastrado</label>
                    <select
                      value={formProdutoCodigo}
                      onChange={(e) => handleProductSelect(e.target.value)}
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <option value="">-- Selecionar item cadastrado --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.codigo}>{p.codigo} - {p.descricao}</option>
                      ))}
                    </select>
                  </div>

                  {/* Quantidade */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Quantidade *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formQuantidade}
                      onChange={(e) => setFormQuantidade(parseInt(e.target.value) || 1)}
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    />
                  </div>

                  {/* Situação Atual (restricted by role) */}
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Situação Atual *</label>
                    <select
                      required
                      disabled={currentUser.role === UserRole.USUARIO && isEditMode}
                      value={formSituacao}
                      onChange={(e) => setFormSituacao(e.target.value as SCSituation)}
                      className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 font-bold"
                    >
                      <option value="Pendente">Pendente</option>
                      <option value="Aguardando Aprovação">Aguardando Aprovação</option>
                      <option value="Aprovada">Aprovada</option>
                      <option value="Em Cotação">Em Cotação</option>
                      <option value="Comprando">Comprando</option>
                      <option value="Pedido Emitido">Pedido Emitido</option>
                      <option value="Aguardando Entrega">Aguardando Entrega</option>
                      <option value="Recebido">Recebido</option>
                      <option value="Concluído">Concluído</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </div>

                  {/* Custom Description text box */}
                  <div className="sm:col-span-4">
                    <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Descrição Detalhada do Produto *</label>
                    <input
                      type="text"
                      required
                      value={formProdutoDescricao}
                      onChange={(e) => setFormProdutoDescricao(e.target.value)}
                      placeholder="Descrição técnica detalhada (ex: ISO Tank Container 20ft...)"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    />
                  </div>
                </div>
              </div>

              {/* Observações */}
              <div>
                <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block mb-1">Observações e Justificativas</label>
                <textarea
                  value={formObservacoes}
                  onChange={(e) => setFormObservacoes(e.target.value)}
                  placeholder="Justifique a necessidade, detalhe especificações técnicas complementares..."
                  rows={2}
                  className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                ></textarea>
              </div>

              {/* FILE UPLOADER COMPONENT */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase block">
                  Anexar Orçamentos, PDFs, Imagens, NFs
                </label>
                
                {/* Drag zone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer ${
                    isDragging 
                      ? "border-blue-500 bg-blue-50/10" 
                      : "border-gray-200 bg-gray-50/50 hover:bg-gray-100/50 dark:border-slate-800 dark:bg-slate-950/20"
                  }`}
                >
                  <Upload className="h-6 w-6 text-gray-400 mb-1" />
                  <p className="text-xs font-semibold text-gray-700 dark:text-slate-300">Arraste seus arquivos aqui</p>
                  <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-0.5">PDF, Excel, JPG, PNG até 10MB</p>
                  
                  <label className="mt-2 text-[10px] font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded border border-blue-200 hover:bg-blue-100 cursor-pointer dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                    Selecionar Arquivos
                    <input type="file" multiple className="hidden" onChange={handleFileSelect} />
                  </label>
                </div>

                {/* Uploaded attachments list */}
                {formAnexos.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {formAnexos.map((file, idx) => (
                      <div key={idx} className="flex items-center space-x-1.5 bg-gray-50 border border-gray-200 rounded px-2.5 py-1 text-[11px] dark:bg-slate-800 dark:border-slate-700">
                        <Paperclip className="h-3 w-3 text-gray-400" />
                        <span className="font-medium text-gray-700 dark:text-slate-200 truncate max-w-[150px]" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-[9px] text-gray-400 dark:text-slate-500">({file.size})</span>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="text-red-500 hover:text-red-700 cursor-pointer ml-1"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end space-x-2 border-t border-gray-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {isEditMode ? "Salvar Alterações" : "Emitir Solicitação"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
