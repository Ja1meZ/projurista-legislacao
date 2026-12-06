/**
 * Núcleo de consulta do Projurista Legislação sem Obsidian e sem dados embutidos, para servidores que
 * carregam a base por conta própria (dados/legislacao.json) e a informam no contexto das ferramentas.
 */
export * from "./legislacao/tipos";
export * from "./legislacao/base";
export * from "./legislacao/referencia";
export * from "./legislacao/texto";
export * from "./legislacao/detector";
export * from "./legislacao/comparador";
export * from "./legislacao/busca";
export * from "./legislacao/ferramentas";
export { ErroFerramenta } from "./mcp/tipos-nucleo";
export type { Acesso, AnotacoesFerramenta, ConteudoTexto, ContextoNucleo, EsquemaJson, FerramentaNucleo, ResultadoFerramenta } from "./mcp/tipos-nucleo";
