import { readFileSync, readdirSync } from "fs";
import path from "path";

const KNOWLEDGE_DIR = path.join(process.cwd(), "knowledge");

/**
 * Lê todos os arquivos .md da pasta knowledge/ e os retorna concatenados,
 * cada um precedido por um cabeçalho indicando o nome do arquivo.
 */
export function loadKnowledgeBase(): string {
  try {
    const files = readdirSync(KNOWLEDGE_DIR)
      .filter((f) => f.endsWith(".md"))
      .sort();

    return files
      .map((file) => {
        const content = readFileSync(path.join(KNOWLEDGE_DIR, file), "utf-8");
        return `\n\n========== ARQUIVO: ${file} ==========\n\n${content}`;
      })
      .join("\n");
  } catch (err) {
    console.error("Erro carregando base de conhecimento:", err);
    return "";
  }
}
