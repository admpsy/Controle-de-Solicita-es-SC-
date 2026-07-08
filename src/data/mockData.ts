/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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
} from "../types";

// Seed Users
export const initialUsers: User[] = [
  {
    id: "U-001",
    nome: "Carlos Silva",
    login: "carlos.silva",
    email: "carlos.silva@tigerrentank.com.br",
    telefone: "(11) 98765-4321",
    cargo: "Diretor de Operações",
    departamento: "Diretoria",
    status: "Ativo",
    role: UserRole.ADMIN,
    foto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "U-002",
    nome: "Mariana Costa",
    login: "mariana.costa",
    email: "mariana.costa@tigerrentank.com.br",
    telefone: "(11) 97654-3210",
    cargo: "Gerente de Logística",
    departamento: "Logística",
    status: "Ativo",
    role: UserRole.GESTOR,
    foto: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "U-003",
    nome: "Roberto Santos",
    login: "roberto.santos",
    email: "roberto.santos@tigerrentank.com.br",
    telefone: "(11) 96543-2109",
    cargo: "Comprador Sênior",
    departamento: "Suprimentos",
    status: "Ativo",
    role: UserRole.COMPRADOR,
    foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "U-004",
    nome: "Fernanda Lima",
    login: "fernanda.lima",
    email: "fernanda.lima@tigerrentank.com.br",
    telefone: "(11) 95432-1098",
    cargo: "Analista de Suprimentos",
    departamento: "Suprimentos",
    status: "Ativo",
    role: UserRole.COMPRADOR,
    foto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "U-005",
    nome: "João Oliveira",
    login: "joao.oliveira",
    email: "joao.oliveira@tigerrentank.com.br",
    telefone: "(11) 94321-0987",
    cargo: "Atendente de Compras",
    departamento: "Suprimentos",
    status: "Ativo",
    role: UserRole.ATENDENTE,
    foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "U-006",
    nome: "Lucas Mendes",
    login: "lucas.mendes",
    email: "lucas.mendes@tigerrentank.com.br",
    telefone: "(11) 93210-9876",
    cargo: "Supervisor de Manutenção",
    departamento: "Manutenção",
    status: "Ativo",
    role: UserRole.USUARIO,
    foto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80"
  },
  {
    id: "U-007",
    nome: "Patricia Souza",
    login: "patricia.souza",
    email: "patricia.souza@tigerrentank.com.br",
    telefone: "(11) 92109-8765",
    cargo: "Analista Financeiro",
    departamento: "Financeiro",
    status: "Ativo",
    role: UserRole.USUARIO,
    foto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=80"
  }
];

// Seed Products
export const initialProducts: Product[] = [
  {
    id: "P-001",
    codigo: "PRD-2010",
    descricao: "Válvula de Alívio de Pressão Fort Vale 2.5\"",
    categoria: "Conexões e Válvulas",
    unidade: "UN",
    fornecedorPadrao: "Fort Vale Brasil Ltda",
    observacoes: "Homologada para tanques químicos de aço inox.",
    status: "Ativo"
  },
  {
    id: "P-002",
    codigo: "PRD-3022",
    descricao: "Junta de Vedação PTFE (Teflon) 3\"",
    categoria: "Consumíveis de Manutenção",
    unidade: "PCT",
    fornecedorPadrao: "Vedações Industriais São Paulo",
    observacoes: "Pacote com 10 unidades. Resistência química extrema.",
    status: "Ativo"
  },
  {
    id: "P-003",
    codigo: "PRD-5055",
    descricao: "Mangueira de Sucção de Compostos Químicos 3\" - 6m",
    categoria: "Acessórios e Mangueiras",
    unidade: "UN",
    fornecedorPadrao: "Borrachas Goodyear Comercial",
    observacoes: "Fornecida com engate rápido tipo Kamlock de inox.",
    status: "Ativo"
  },
  {
    id: "P-004",
    codigo: "PRD-1090",
    descricao: "Manômetro Analógico de Aço Inox 0-10 Bar",
    categoria: "Instrumentação",
    unidade: "UN",
    fornecedorPadrao: "Wika Instrumentação Ltda",
    observacoes: "Preenchido com glicerina. Conexão inferior de 1/2\".",
    status: "Ativo"
  },
  {
    id: "P-005",
    codigo: "PRD-8080",
    descricao: "Tinta Epóxi de Alta Resistência - Cinza Munsell N6.5",
    categoria: "Químicos e Tintas",
    unidade: "GL",
    fornecedorPadrao: "Sherwin-Williams Protective",
    observacoes: "Para revestimento externo de containers tanque.",
    status: "Ativo"
  },
  {
    id: "P-006",
    codigo: "PRD-9001",
    descricao: "Placa Identificadora de Carga IMO em Alumínio",
    categoria: "Sinalização",
    unidade: "UN",
    fornecedorPadrao: "Sinalbras Comunicação Visual",
    status: "Ativo"
  }
];

// Seed Cost Centers
export const initialCostCenters: CostCenter[] = [
  {
    id: "CC-01",
    codigo: "102030",
    descricao: "Manutenção de Tanques e Containers (MAN)",
    gestor: "Mariana Costa",
    status: "Ativo"
  },
  {
    id: "CC-02",
    codigo: "203040",
    descricao: "Logística e Fretamentos Externos (LOG)",
    gestor: "Carlos Silva",
    status: "Ativo"
  },
  {
    id: "CC-03",
    codigo: "304050",
    descricao: "Operações e Terminais Portuários (OPE)",
    gestor: "Carlos Silva",
    status: "Ativo"
  },
  {
    id: "CC-04",
    codigo: "405060",
    descricao: "Administrativo e Suporte Geral (ADM)",
    gestor: "Patricia Souza",
    status: "Ativo"
  }
];

// Seed Delivery Locations
export const initialDeliveryLocations: DeliveryLocation[] = [
  {
    id: "LOC-01",
    codigo: "FIL-SP",
    descricao: "Filial Principal Cotia / SP",
    cidade: "Cotia",
    estado: "SP",
    responsavel: "Lucas Mendes",
    status: "Ativo"
  },
  {
    id: "LOC-02",
    codigo: "TERM-SS",
    descricao: "Terminal Retroportuário de São Sebastião / SP",
    cidade: "São Sebastião",
    estado: "SP",
    responsavel: "Roberto Santos",
    status: "Ativo"
  },
  {
    id: "LOC-03",
    codigo: "TERM-SNT",
    descricao: "Terminal Portuário de Santos / SP (Margem Direita)",
    cidade: "Santos",
    estado: "SP",
    responsavel: "Mariana Costa",
    status: "Ativo"
  },
  {
    id: "LOC-04",
    codigo: "FIL-MJA",
    descricao: "Terminal de Operações Macaé / RJ",
    cidade: "Macaé",
    estado: "RJ",
    responsavel: "Marcos Goulart",
    status: "Ativo"
  }
];

// Seed Purchase Requests (SC)
// We set dates around May, June, July 2026. Current date is 2026-07-08.
export const initialRequests: PurchaseRequest[] = [];

// Initial Logs
export const initialLogs: SystemLog[] = [];

// Initial Notifications
export const initialNotifications: Notification[] = [];

// System Configurations
export const defaultConfig: SystemConfig = {
  empresaNome: "Tiger Rentank Ltda.",
  logoUrl: "",
  prazoPadraoDias: 15,
  diasUteis: true,
  notificacoesEnabled: true,
  corPrimaria: "#0f172a" // Slate-900 (Azul Escuro / Grafite)
};

/**
 * Initialize mock data in LocalStorage if not present, and return state management helpers.
 */
export function initializeLocalStorage() {
  if (typeof window === "undefined") return;

  const getOrSet = <T>(key: string, initial: T): T => {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(val) as T;
    } catch {
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
  };

  getOrSet("tiger_users", initialUsers);
  getOrSet("tiger_products", initialProducts);
  getOrSet("tiger_cost_centers", initialCostCenters);
  getOrSet("tiger_locations", initialDeliveryLocations);
  getOrSet("tiger_requests", initialRequests);
  getOrSet("tiger_logs", initialLogs);
  getOrSet("tiger_notifications", initialNotifications);
  getOrSet("tiger_config", defaultConfig);
}

export function getStoredData() {
  if (typeof window === "undefined") {
    return {
      users: initialUsers,
      products: initialProducts,
      costCenters: initialCostCenters,
      locations: initialDeliveryLocations,
      requests: initialRequests,
      logs: initialLogs,
      notifications: initialNotifications,
      config: defaultConfig
    };
  }

  return {
    users: JSON.parse(localStorage.getItem("tiger_users") || JSON.stringify(initialUsers)) as User[],
    products: JSON.parse(localStorage.getItem("tiger_products") || JSON.stringify(initialProducts)) as Product[],
    costCenters: JSON.parse(localStorage.getItem("tiger_cost_centers") || JSON.stringify(initialCostCenters)) as CostCenter[],
    locations: JSON.parse(localStorage.getItem("tiger_locations") || JSON.stringify(initialDeliveryLocations)) as DeliveryLocation[],
    requests: JSON.parse(localStorage.getItem("tiger_requests") || JSON.stringify(initialRequests)) as PurchaseRequest[],
    logs: JSON.parse(localStorage.getItem("tiger_logs") || JSON.stringify(initialLogs)) as SystemLog[],
    notifications: JSON.parse(localStorage.getItem("tiger_notifications") || JSON.stringify(initialNotifications)) as Notification[],
    config: JSON.parse(localStorage.getItem("tiger_config") || JSON.stringify(defaultConfig)) as SystemConfig
  };
}

export function saveStoredData(key: string, data: any) {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(data));
  }
}
