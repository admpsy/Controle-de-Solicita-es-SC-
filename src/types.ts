/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = "Administrador",
  GESTOR = "Gestor",
  COMPRADOR = "Comprador",
  ATENDENTE = "Atendente",
  USUARIO = "Usuário"
}

export interface User {
  id: string;
  nome: string;
  login: string;
  email: string;
  telefone: string;
  cargo: string;
  departamento: string;
  status: "Ativo" | "Inativo";
  role: UserRole;
  foto?: string;
}

export interface Product {
  id: string; // SKU or code
  codigo: string;
  descricao: string;
  categoria: string;
  unidade: string;
  fornecedorPadrao: string;
  observacoes?: string;
  status: "Ativo" | "Inativo";
}

export interface CostCenter {
  id: string;
  codigo: string;
  descricao: string;
  gestor: string;
  status: "Ativo" | "Inativo";
}

export interface DeliveryLocation {
  id: string;
  codigo: string;
  descricao: string;
  cidade: string;
  estado: string;
  responsavel: string;
  status: "Ativo" | "Inativo";
}

export type SCPriority = "Normal" | "Urgente" | "Emergencial";

export type SCSituation = 
  | "Pendente" 
  | "Aguardando Aprovação"
  | "Aprovada"
  | "Em Cotação" 
  | "Comprando" 
  | "Pedido Emitido"
  | "Aguardando Entrega" 
  | "Recebido"
  | "Concluído" 
  | "Cancelado";

export interface SCAttachment {
  name: string;
  size: string;
  type: string;
  url: string;
  uploadedAt: string;
}

export interface SCHistory {
  id: string;
  usuario: string;
  data: string;
  hora: string;
  alteracao: string;
  ip: string;
  antes: string;
  depois: string;
}

export interface PurchaseRequest {
  id: string; // Firestore or generated ID
  numeroSC: string;
  dataSolicitacao: string;
  solicitanteId: string; // User ID
  solicitanteNome: string;
  atendenteId: string; // User ID
  atendenteNome: string;
  compradorId: string; // User ID
  compradorNome: string;
  centroCustoId: string; // Cost Center ID
  centroCustoCodigo: string;
  centroCustoDescricao: string;
  produtoCodigo: string;
  produtoDescricao: string;
  quantidade: number;
  prioridade: SCPriority;
  situacaoAtual: SCSituation;
  prazoEntrega: string;
  localEntregaId: string; // Delivery Location ID
  localEntregaDescricao: string;
  dataConclusao?: string;
  diasEntreSolicitacaoEConclusao?: number; // Calculated automatically
  observacoes?: string;
  anexos: SCAttachment[];
  historico: SCHistory[];
}

export interface SystemLog {
  id: string;
  usuario: string;
  role: string;
  data: string;
  hora: string;
  acao: string;
  ip: string;
}

export interface Notification {
  id: string;
  mensagem: string;
  tipo: "sucesso" | "alerta" | "atraso" | "info";
  data: string;
  hora: string;
  lida: boolean;
  scNumero?: string;
}

export interface SystemConfig {
  empresaNome: string;
  logoUrl?: string;
  prazoPadraoDias: number;
  diasUteis: boolean;
  notificacoesEnabled: boolean;
  corPrimaria: string;
}
