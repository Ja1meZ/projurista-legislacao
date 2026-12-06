/**
 * Tipos das ferramentas que não dependem do Obsidian: servem ao plugin, aos servidores avulsos
 * e a qualquer servidor que reúna os núcleos de consulta (legislação).
 */

export interface ConteudoTexto {
	type: "text";
	text: string;
}

export interface ResultadoFerramenta {
	content: ConteudoTexto[];
	isError?: boolean;
}

export interface EsquemaJson {
	type: "object";
	properties: Record<string, unknown>;
	required?: string[];
	additionalProperties?: boolean;
}

/** Dicas de comportamento do MCP (tools/list → annotations). */
export interface AnotacoesFerramenta {
	readOnlyHint?: boolean;
	destructiveHint?: boolean;
	idempotentHint?: boolean;
	openWorldHint?: boolean;
}

/**
 * Restrição de consulta a parte da base. Cada núcleo diz qual é o seu seletor:
 * legislação, a sigla do diploma ("CPC", "CF", "RITJPE").
 * Sem acesso no contexto, a base inteira é consultada.
 */
export interface Acesso {
	/** Identifica o conjunto de permissões (a visão restrita da base é guardada por esta chave). */
	chave: string;
	permite(seletor: string): boolean;
	/** Frase acrescentada quando o item pedido existe, mas está fora do que foi permitido. */
	orientacao?: string;
}

export interface ContextoNucleo {
	acesso?: Acesso;
}

export interface FerramentaNucleo<C extends ContextoNucleo = ContextoNucleo> {
	name: string;
	description: string;
	inputSchema: EsquemaJson;
	annotations?: AnotacoesFerramenta;
	executar(argumentos: Record<string, unknown>, contexto: C): Promise<ResultadoFerramenta>;
}

export class ErroFerramenta extends Error {
	constructor(mensagem: string) {
		super(mensagem);
		this.name = "ErroFerramenta";
	}
}
