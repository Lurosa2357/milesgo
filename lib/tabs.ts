// Definições de abas — seguras para uso no client (sem dependência de fs).
export type TabId =
  | "rotas"
  | "custo"
  | "cotacao"
  | "atendimento"
  | "clube";

export interface TabConfig {
  id: TabId;
  label: string;
  emoji: string;
  shortDescription: string;
  placeholder: string;
}

export const TABS: TabConfig[] = [
  {
    id: "rotas",
    label: "Rotas",
    emoji: "🗺️",
    shortDescription: "Mapeamento de rotas reais entre dois trechos",
    placeholder:
      "Ex: GRU → LIS\nMe traga rotas diretas, com 1 parada e ocultas, com programas compatíveis.",
  },
  {
    id: "custo",
    label: "Custo do Milheiro",
    emoji: "💰",
    shortDescription: "Calcular custo final em reais usando a tabela oficial",
    placeholder:
      "Ex: 352k Smiles + R$ 312 de taxa de embarque, 2 passageiros\nCalcule o custo final.",
  },
  {
    id: "cotacao",
    label: "Modelo Cotação",
    emoji: "✈️",
    shortDescription: "Transformar prints em mensagens de cotação para WhatsApp",
    placeholder:
      "Cole aqui os dados do print (cia, datas, horários, valor). Vou gerar a mensagem pronta para WhatsApp.",
  },
  {
    id: "atendimento",
    label: "Atendimento",
    emoji: "💬",
    shortDescription: "Quebra de objeções, encaminhamentos e respostas-padrão",
    placeholder:
      "Ex: Cliente disse que achou mais barato no Skyscanner. Como respondo?",
  },
  {
    id: "clube",
    label: "Clube de Viagens",
    emoji: "💎",
    shortDescription:
      "Atendimento de membros do Clube — objeções, fichas e regras",
    placeholder:
      "Ex: Cliente reclamou que não conseguiu 95% de desconto. Como respondo?",
  },
];
