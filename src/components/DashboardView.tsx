/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { 
  ClipboardList, 
  Clock, 
  CheckCircle, 
  AlertOctagon, 
  Activity, 
  TrendingUp, 
  ShoppingBag, 
  Sparkles,
  Award,
  AlertTriangle,
  UserCheck
} from "lucide-react";
import { PurchaseRequest, User } from "../types";

interface DashboardViewProps {
  requests: PurchaseRequest[];
  users: User[];
}

export default function DashboardView({ requests, users }: DashboardViewProps) {
  const currentDate = "2026-07-08"; // Controlled current date

  // 1. CALCULATE CORE METRICS
  const totalRequests = requests.length;
  
  // Pending
  const pendingRequests = requests.filter(r => 
    r.situacaoAtual !== "Concluído" && r.situacaoAtual !== "Cancelado"
  ).length;

  // Completed
  const completedRequests = requests.filter(r => r.situacaoAtual === "Concluído");
  const totalCompleted = completedRequests.length;

  // Awaiting Approval
  const awaitingApproval = requests.filter(r => r.situacaoAtual === "Aguardando Aprovação").length;

  // Emergencies
  const emergencyRequests = requests.filter(r => r.prioridade === "Emergencial").length;

  // Overdue
  const overdueRequests = requests.filter(r => {
    if (r.situacaoAtual === "Concluído" || r.situacaoAtual === "Cancelado") {
      return false;
    }
    return r.prazoEntrega < currentDate;
  }).length;

  // Average SLA Days
  const completedWithSLA = completedRequests.filter(r => r.diasEntreSolicitacaoEConclusao !== undefined);
  const avgSLADays = completedWithSLA.length > 0
    ? Math.round(completedWithSLA.reduce((acc, r) => acc + (r.diasEntreSolicitacaoEConclusao || 0), 0) / completedWithSLA.length)
    : 0;

  // Efficiency % (Completed on or before deadline)
  const efficientCompleted = completedRequests.filter(r => {
    if (!r.dataConclusao) return true;
    return r.dataConclusao <= r.prazoEntrega;
  }).length;
  const efficiencyPercent = totalCompleted > 0
    ? Math.round((efficientCompleted / totalCompleted) * 100)
    : 100;

  // Top Buyer
  const buyerCounts: Record<string, number> = {};
  requests.forEach(r => {
    if (r.compradorNome && r.compradorNome !== "-") {
      buyerCounts[r.compradorNome] = (buyerCounts[r.compradorNome] || 0) + 1;
    }
  });
  let topBuyerName = "Nenhum";
  let topBuyerCount = 0;
  Object.entries(buyerCounts).forEach(([name, count]) => {
    if (count > topBuyerCount) {
      topBuyerCount = count;
      topBuyerName = name;
    }
  });

  // Top Attendant
  const attendantCounts: Record<string, number> = {};
  completedRequests.forEach(r => {
    if (r.atendenteNome && r.atendenteNome !== "-") {
      attendantCounts[r.atendenteNome] = (attendantCounts[r.atendenteNome] || 0) + 1;
    }
  });
  let topAttendantName = "Nenhum";
  let topAttendantCount = 0;
  Object.entries(attendantCounts).forEach(([name, count]) => {
    if (count > topAttendantCount) {
      topAttendantCount = count;
      topAttendantName = name;
    }
  });

  // 2. CHART PREPARATION
  
  // A. Requests By Month
  const monthsData = [
    { name: "Maio", quantidade: requests.filter(r => r.dataSolicitacao.startsWith("2026-05")).length },
    { name: "Junho", quantidade: requests.filter(r => r.dataSolicitacao.startsWith("2026-06")).length },
    { name: "Julho", quantidade: requests.filter(r => r.dataSolicitacao.startsWith("2026-07")).length }
  ];

  // B. Requests By Priority
  const priorityData = [
    { name: "Normal", value: requests.filter(r => r.prioridade === "Normal").length, color: "#3b82f6" },
    { name: "Urgente", value: requests.filter(r => r.prioridade === "Urgente").length, color: "#f97316" },
    { name: "Emergencial", value: requests.filter(r => r.prioridade === "Emergencial").length, color: "#ef4444" }
  ];

  // C. Requests By Situation
  const situations = [
    { name: "Pendente", value: requests.filter(r => r.situacaoAtual === "Pendente").length, color: "#94a3b8" },
    { name: "Em Aprovação", value: requests.filter(r => r.situacaoAtual === "Aguardando Aprovação").length, color: "#a855f7" },
    { name: "Em Cotação / Compra", value: requests.filter(r => ["Em Cotação", "Comprando", "Pedido Emitido"].includes(r.situacaoAtual)).length, color: "#3b82f6" },
    { name: "Aguardando Entrega", value: requests.filter(r => r.situacaoAtual === "Aguardando Entrega").length, color: "#eab308" },
    { name: "Concluído", value: requests.filter(r => r.situacaoAtual === "Concluído").length, color: "#10b981" },
    { name: "Cancelado", value: requests.filter(r => r.situacaoAtual === "Cancelado").length, color: "#64748b" }
  ];

  // D. Requests By Buyer
  const buyerChartData = Object.entries(buyerCounts).map(([name, count]) => ({
    name,
    volume: count
  })).sort((a, b) => b.volume - a.volume);

  // E. Requests By Attendant
  const attendantChartData = Object.entries(attendantCounts).map(([name, count]) => ({
    name,
    concluidas: count
  })).sort((a, b) => b.concluidas - a.concluidas);

  // F. SLA Trend over completed items (Chronological)
  const slaTrendData = completedRequests
    .filter(r => r.dataConclusao)
    .sort((a, b) => a.dataConclusao!.localeCompare(b.dataConclusao!))
    .slice(-10) // Last 10 items
    .map(r => ({
      numero: r.numeroSC.substring(3),
      dias: r.diasEntreSolicitacaoEConclusao || 0,
      prazo: 15 // Standard baseline SLA
    }));

  // G. Deadlines Met vs Overdue (Comparison)
  const metDeadlines = completedRequests.filter(r => !r.dataConclusao || r.dataConclusao <= r.prazoEntrega).length;
  const missedDeadlines = completedRequests.filter(r => r.dataConclusao && r.dataConclusao > r.prazoEntrega).length;
  const deadlineComparisonData = [
    { name: "No Prazo", value: metDeadlines, color: "#10b981" },
    { name: "Atrasado", value: missedDeadlines + overdueRequests, color: "#ef4444" }
  ];

  // Smart Alertas
  const alertOverdue = requests.filter(r => r.situacaoAtual !== "Concluído" && r.situacaoAtual !== "Cancelado" && r.prazoEntrega < currentDate);
  const alertStale = requests.filter(r => {
    if (r.situacaoAtual === "Concluído" || r.situacaoAtual === "Cancelado") return false;
    // Over 5 days since last update
    const lastUpdate = r.historico[r.historico.length - 1]?.data || r.dataSolicitacao;
    const diffTime = Math.abs(new Date(currentDate).getTime() - new Date(lastUpdate).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 5;
  });

  return (
    <div className="space-y-6 px-1 py-2">
      
      {/* 10 CORE METRIC CARDS */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        
        {/* Total SC */}
        <div className="stat-card-petrol rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Total de SCs</span>
            <div className="rounded bg-cyan-50 p-1.5 text-cyan-600 dark:bg-slate-800 dark:text-cyan-400">
              <ClipboardList className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">{totalRequests}</h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Cadastradas no sistema</p>
          </div>
        </div>

        {/* Pendentes */}
        <div className="stat-card-warning rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Pendentes</span>
            <div className="rounded bg-yellow-50 p-1.5 text-yellow-600 dark:bg-slate-800 dark:text-yellow-400">
              <Clock className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">{pendingRequests}</h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Aguardando atendimento</p>
          </div>
        </div>

        {/* Concluídas */}
        <div className="stat-card-success rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Concluídas</span>
            <div className="rounded bg-emerald-50 p-1.5 text-emerald-600 dark:bg-slate-800 dark:text-emerald-400">
              <CheckCircle className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">{totalCompleted}</h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Encerradas com sucesso</p>
          </div>
        </div>

        {/* Atrasadas */}
        <div className="stat-card-danger rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Atrasadas</span>
            <div className="rounded bg-red-50 p-1.5 text-red-600 dark:bg-slate-800 dark:text-red-400">
              <AlertOctagon className="h-3.5 w-3.5 animate-bounce" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">{overdueRequests}</h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Prazo de entrega vencido</p>
          </div>
        </div>

        {/* Em Aprovação */}
        <div className="stat-card-warning rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Em Aprovação</span>
            <div className="rounded bg-purple-50 p-1.5 text-purple-600 dark:bg-slate-800 dark:text-purple-400">
              <UserCheck className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">{awaitingApproval}</h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Aguardando gestor</p>
          </div>
        </div>

        {/* Emergenciais */}
        <div className="stat-card-danger rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Emergenciais</span>
            <div className="rounded bg-orange-50 p-1.5 text-orange-600 dark:bg-slate-800 dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">{emergencyRequests}</h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Alta prioridade</p>
          </div>
        </div>

        {/* Tempo Médio */}
        <div className="stat-card-petrol rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">SLA Médio</span>
            <div className="rounded bg-indigo-50 p-1.5 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
              <Activity className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">
              {avgSLADays} <span className="text-xs font-normal text-gray-500">dias</span>
            </h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Criação até conclusão</p>
          </div>
        </div>

        {/* Eficiência */}
        <div className="stat-card-success rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Eficiência SLA</span>
            <div className="rounded bg-teal-50 p-1.5 text-teal-600 dark:bg-slate-800 dark:text-teal-400">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 font-display leading-none">
              {efficiencyPercent}%
            </h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1">Pedidos dentro do prazo</p>
          </div>
        </div>

        {/* Comprador Top */}
        <div className="stat-card-petrol rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Mais Demandado</span>
            <div className="rounded bg-slate-100 p-1.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <ShoppingBag className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xs font-bold text-gray-800 dark:text-slate-100 truncate font-display leading-none" title={topBuyerName}>
              {topBuyerName}
            </h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1.5">
              {topBuyerCount} solicitações
            </p>
          </div>
        </div>

        {/* Atendente Top */}
        <div className="stat-card-success rounded-lg border border-gray-150 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 transition-all hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-500 dark:text-slate-400 font-display uppercase tracking-wider">Mais Produtivo</span>
            <div className="rounded bg-amber-50 p-1.5 text-amber-600 dark:bg-slate-800 dark:text-amber-400">
              <Award className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xs font-bold text-gray-800 dark:text-slate-100 truncate font-display leading-none" title={topAttendantName}>
              {topAttendantName}
            </h3>
            <p className="text-[9px] text-gray-450 dark:text-slate-500 mt-1.5">
              {topAttendantCount} finalizadas
            </p>
          </div>
        </div>

      </div>

      {/* INTELLIGENT ALERTS GRID */}
      {(alertOverdue.length > 0 || alertStale.length > 0) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          
          {/* Overdue Alert Column */}
          {alertOverdue.length > 0 && (
            <div className="rounded-xl border border-red-100 bg-red-50/30 p-4 dark:border-red-950/30 dark:bg-red-950/10">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <h4 className="text-sm font-semibold font-display">Solicitações Atrasadas ({alertOverdue.length})</h4>
              </div>
              <p className="text-[11px] text-red-600 dark:text-red-400/80 mt-1">
                Atenção: Os seguintes pedidos ultrapassaram o prazo de entrega estipulado e necessitam de cobrança.
              </p>
              <div className="mt-3 max-h-24 overflow-y-auto space-y-1.5 pr-2">
                {alertOverdue.map(r => (
                  <div key={r.id} className="flex justify-between items-center text-xs bg-white dark:bg-slate-900 border border-red-100/50 dark:border-red-950/20 rounded-md p-1.5">
                    <span className="font-medium text-gray-800 dark:text-slate-200">{r.numeroSC}</span>
                    <span className="text-gray-500 dark:text-slate-400 truncate max-w-[120px]">{r.produtoDescricao}</span>
                    <span className="text-[10px] px-1.5 py-0.5 font-semibold bg-red-100 text-red-800 rounded dark:bg-red-950/50 dark:text-red-300">
                      Venceu {r.prazoEntrega}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stale (No motion) Alert Column */}
          {alertStale.length > 0 && (
            <div className="rounded-xl border border-amber-100 bg-amber-50/30 p-4 dark:border-amber-950/30 dark:bg-amber-950/10">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <Clock className="h-5 w-5 text-amber-500" />
                <h4 className="text-sm font-semibold font-display">Gargalo: Sem Movimentação ({alertStale.length})</h4>
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400/80 mt-1">
                Pedidos sem atualização há mais de 5 dias. Risco de interrupção operacional.
              </p>
              <div className="mt-3 max-h-24 overflow-y-auto space-y-1.5 pr-2">
                {alertStale.map(r => (
                  <div key={r.id} className="flex justify-between items-center text-xs bg-white dark:bg-slate-900 border border-amber-100/50 dark:border-amber-950/20 rounded-md p-1.5">
                    <span className="font-medium text-gray-800 dark:text-slate-200">{r.numeroSC}</span>
                    <span className="text-gray-500 dark:text-slate-400 truncate max-w-[140px]">{r.produtoDescricao}</span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-300">
                      Fase: {r.situacaoAtual}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* BENTO GRID OF INTERACTIVE CHARTS */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        
        {/* CHART 1: SOLICITAÇÕES POR MÊS */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 font-display mb-4">Volume de SCs por Mês</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  labelStyle={{ color: "#f8fafc", fontWeight: "bold", fontSize: "11px" }}
                  itemStyle={{ color: "#3b82f6", fontSize: "11px" }}
                />
                <Bar dataKey="quantidade" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: SOLICITAÇÕES POR PRIORIDADE */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 font-display mb-4">Solicitações por Prioridade</h3>
          <div className="h-64 flex flex-col justify-between">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                    itemStyle={{ color: "#fff", fontSize: "11px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend Indicators */}
            <div className="flex justify-around text-xs mt-2">
              {priorityData.map((p, idx) => (
                <div key={idx} className="flex items-center space-x-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }}></span>
                  <span className="text-gray-600 dark:text-slate-400 font-medium">{p.name}: {p.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CHART 3: SOLICITAÇÕES POR SITUAÇÃO (DOUGHNUT) */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 font-display mb-4">Fases de Atendimento</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={situations.filter(s => s.value > 0)}
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {situations.filter(s => s.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "11px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        
        {/* CHART 4: DEMANDA POR COMPRADOR */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 font-display mb-4">Demandas por Comprador (Volume)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={buyerChartData}
                layout="vertical"
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={100} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "11px" }}
                />
                <Bar dataKey="volume" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 5: PRODUTIVIDADE ATENDENTES */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 font-display mb-4">Volume de Conclusão por Atendente</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendantChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff", fontSize: "11px" }}
                />
                <Bar dataKey="concluidas" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        
        {/* CHART 6: TREND OF SLA LEAD TIME (LINE CHART) */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:col-span-2">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 font-display mb-2">Evolução do Lead Time de Atendimento</h3>
          <p className="text-[11px] text-gray-400 dark:text-slate-500 mb-4">
            Comparativo de tempo real de atendimento (dias) vs. meta padrão estabelecida (15 dias).
          </p>
          <div className="h-64">
            {slaTrendData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">
                Nenhum pedido concluído para gerar estatísticas.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={slaTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800" />
                  <XAxis dataKey="numero" stroke="#94a3b8" fontSize={10} label={{ value: "SC #", position: 'insideBottom', offset: -5 }} />
                  <YAxis stroke="#94a3b8" fontSize={10} label={{ value: "Dias", angle: -90, position: 'insideLeft' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                    itemStyle={{ fontSize: "11px" }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                  <Line name="Dias Atendimento" type="monotone" dataKey="dias" stroke="#3b82f6" strokeWidth={2.5} activeDot={{ r: 6 }} />
                  <Line name="Meta SLA (15 dias)" type="monotone" dataKey="prazo" stroke="#ef4444" strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 7: COMPARAÇÃO PRAZO X ATRASADOS */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100 font-display mb-4">Prazo x Conclusão</h3>
          <div className="h-64 flex flex-col justify-between">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deadlineComparisonData}
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    dataKey="value"
                  >
                    {deadlineComparisonData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                    itemStyle={{ color: "#fff", fontSize: "11px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-slate-400">
                O índice de pontualidade geral é de <span className="font-bold text-gray-800 dark:text-white">{efficiencyPercent}%</span>.
              </p>
              <div className="flex justify-center space-x-4 text-xs mt-2">
                <div className="flex items-center space-x-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                  <span>No Prazo ({metDeadlines})</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500"></span>
                  <span>Atrasados ({missedDeadlines + overdueRequests})</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
