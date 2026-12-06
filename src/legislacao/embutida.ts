import dados from "../../dados/legislacao.json";
import type { Ferramenta } from "../mcp/tipos";
import { Base, montarBase } from "./base";
import { FERRAMENTAS_LEGISLACAO_PURAS } from "./ferramentas";
import type { BaseBruta } from "./tipos";

let instancia: Base | null = null;

/** Base embutida (texto JSON), analisada e conferida no primeiro uso. */
export function baseLegislacao(): Base {
	if (!instancia) instancia = montarBase(JSON.parse(dados) as BaseBruta);
	return instancia;
}

/** As ferramentas do núcleo, já ligadas à base embutida (plugin e servidor avulso). */
export const FERRAMENTAS_LEGISLACAO: Ferramenta[] = FERRAMENTAS_LEGISLACAO_PURAS.map((f) => ({
	...f,
	executar: (argumentos, contexto) => f.executar(argumentos, { ...contexto, baseLegislacao: baseLegislacao() }),
}));

const peloNome = (nome: string): Ferramenta => FERRAMENTAS_LEGISLACAO.find((f) => f.name === nome)!;

export const obterDispositivo = peloNome("obter_dispositivo");
export const buscarLegislacao = peloNome("buscar_legislacao");
export const listarDiplomas = peloNome("listar_diplomas");
export const verificarCitacoesLegislacao = peloNome("verificar_citacoes_legislacao");
