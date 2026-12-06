import type { App } from "obsidian";
import type { Registro } from "../registro";
import type { Configuracoes } from "../configuracoes";
import type { AnotacoesFerramenta, ContextoNucleo, EsquemaJson, ResultadoFerramenta } from "./tipos-nucleo";

export { ErroFerramenta } from "./tipos-nucleo";
export type { Acesso, AnotacoesFerramenta, ConteudoTexto, ContextoNucleo, EsquemaJson, FerramentaNucleo, ResultadoFerramenta } from "./tipos-nucleo";

export type JsonRpcId = string | number | null;

export interface JsonRpcRequisicao {
	jsonrpc: "2.0";
	id?: JsonRpcId;
	method: string;
	params?: unknown;
}

export interface JsonRpcErro {
	code: number;
	message: string;
	data?: unknown;
}

export interface JsonRpcResposta {
	jsonrpc: "2.0";
	id: JsonRpcId;
	result?: unknown;
	error?: JsonRpcErro;
}

export interface JsonRpcNotificacao {
	jsonrpc: "2.0";
	method: string;
	params?: unknown;
}

export const CODIGOS = {
	PARSE: -32700,
	REQUISICAO_INVALIDA: -32600,
	METODO_NAO_ENCONTRADO: -32601,
	PARAMETROS_INVALIDOS: -32602,
	INTERNO: -32603,
} as const;

export interface ContextoFerramenta extends ContextoNucleo {
	app: App;
	configuracoes: Configuracoes;
	registro: Registro;
}

export interface Ferramenta {
	name: string;
	description: string;
	inputSchema: EsquemaJson;
	annotations?: AnotacoesFerramenta;
	/** Quando definido, a ferramenta só é anunciada se devolver true (ex.: depende de outro plugin). */
	disponivel?: (contexto: ContextoFerramenta) => boolean;
	executar(argumentos: Record<string, unknown>, contexto: ContextoFerramenta): Promise<ResultadoFerramenta>;
}
