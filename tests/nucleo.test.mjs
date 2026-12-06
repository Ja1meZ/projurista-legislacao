import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FERRAMENTAS_LEGISLACAO_PURAS, MOTIVO_FORA_DO_PLANO, montarBase, restringirBase } from "../dist/nucleo.mjs";

const fonte = readFileSync(new URL("../dist/nucleo.mjs", import.meta.url), "utf8");
const bruta = JSON.parse(readFileSync(new URL("../dados/legislacao.json", import.meta.url), "utf8"));
const base = montarBase(bruta);

const chamar = async (nome, args, contexto) => (await FERRAMENTAS_LEGISLACAO_PURAS.find((f) => f.name === nome).executar(args, contexto)).content[0].text;
const acesso = (teste, chave, orientacao) => ({ chave, permite: teste, orientacao });
const semCpc = acesso((sigla) => sigla !== "CPC", "tudo-menos-cpc", "Inclua a coleção na sua conta.");

test("o núcleo não leva Obsidian nem dados embutidos", () => {
	assert.ok(!/from\s*"obsidian"|require\("obsidian"\)/.test(fonte));
	assert.ok(fonte.length < 400_000, `núcleo com ${fonte.length} caracteres: a base foi embutida?`);
});

test("sem base no contexto, a ferramenta falha em vez de usar outra base", async () => {
	await assert.rejects(async () => FERRAMENTAS_LEGISLACAO_PURAS.find((f) => f.name === "listar_diplomas").executar({}, {}));
});

test("base lida do disco: íntegra e com citação pronta", async () => {
	assert.equal(base.adulterados.length, 0);
	const saida = await chamar("obter_dispositivo", { referencia: "art. 85, § 11, do CPC" }, { baseLegislacao: base });
	assert.ok(saida.includes("Citação pronta"));
	assert.ok(saida.includes(base.porSigla("CPC").obter("85").linhas.find((l) => l.startsWith("§ 11")).slice(0, 40)));
});

test("acesso que cobre tudo usa a própria base; visão restrita é reaproveitada", () => {
	assert.equal(restringirBase(base, acesso(() => true, "tudo")), base);
	const visao = restringirBase(base, semCpc);
	assert.notEqual(visao, base);
	assert.equal(restringirBase(base, acesso((sigla) => sigla !== "CPC", "tudo-menos-cpc")), visao);
	assert.equal(visao.diplomas.length, base.diplomas.length - 1);
	assert.equal(visao.porSigla("CPC"), undefined);
	assert.equal(visao.totalArtigos, base.totalArtigos - base.porSigla("CPC").artigos.length);
});

test("diploma fora do acesso: reconhecido pelo nome, pela sigla e pelo número, e não consultado", async () => {
	const contexto = { baseLegislacao: base, acesso: semCpc };
	const trecho = base.porSigla("CPC").obter("1015").linhas[0].slice(0, 50);
	for (const referencia of ["art. 1.015 do CPC", "art. 1.015 do Código de Processo Civil", "art. 1.015 da Lei 13.105/2015", "Lei n. 13.105, art. 1.015"]) {
		const saida = await chamar("obter_dispositivo", { referencia }, contexto);
		assert.ok(saida.startsWith("NÃO INCLUÍDO NO SEU PLANO"), `${referencia} → ${saida.slice(0, 80)}`);
		assert.ok(saida.includes(MOTIVO_FORA_DO_PLANO) && saida.includes("Inclua a coleção na sua conta."));
		assert.ok(!saida.includes(trecho));
	}
	const porCampos = await chamar("obter_dispositivo", { diploma: "CPC", artigo: "1015" }, contexto);
	assert.ok(porCampos.includes(MOTIVO_FORA_DO_PLANO) && !porCampos.includes(trecho));

	const permitido = await chamar("obter_dispositivo", { referencia: "art. 5º, LV, da CF" }, contexto);
	assert.ok(permitido.includes("Citação pronta"));
});

test("diploma fora do acesso: fora da busca, da lista e da conferência", async () => {
	const contexto = { baseLegislacao: base, acesso: semCpc };
	const busca = await chamar("buscar_legislacao", { termo: "agravo de instrumento decisões interlocutórias tutelas provisórias", limite: 30 }, contexto);
	assert.ok(!/\bCPC:\d/.test(busca) && !busca.includes("do CPC"), busca.slice(0, 300));
	const buscaNoCpc = await chamar("buscar_legislacao", { termo: "agravo de instrumento", diploma: "CPC" }, contexto);
	assert.ok(buscaNoCpc.includes(MOTIVO_FORA_DO_PLANO));

	const lista = await chamar("listar_diplomas", {}, contexto);
	assert.ok(!/^CPC — /m.test(lista));
	assert.ok(lista.includes(`Código de Processo Civil`) && lista.includes(MOTIVO_FORA_DO_PLANO));

	const cf = base.porSigla("CF").obter("5").linhas[0];
	const relatorio = JSON.parse(await chamar("verificar_citacoes_legislacao", { texto: `Nos termos do art. 1.015 do CPC, cabe agravo. Diz o art. 5º, caput, da CF: “${cf.replace(/^Art\. 5º\s*/, "")}”`, formato: "json" }, contexto));
	const doCpc = relatorio.referencias.find((r) => /1\.015/.test(r.mencao));
	assert.equal(doCpc.resultado, "DIPLOMA_FORA_DA_BASE");
	assert.equal(doCpc.oficial, undefined);
	assert.notEqual(relatorio.veredito, "INTEGRALMENTE_VERIFICADO");
	assert.notEqual(relatorio.veredito, "NAO_VERIFICADO");
});

test("duas bases no mesmo processo: cada uma com o seu índice de busca", async () => {
	const soCf = montarBase({ ...bruta, diplomas: bruta.diplomas.filter((d) => d.sigla === "CF") });
	const naCf = await chamar("buscar_legislacao", { termo: "agravo de instrumento" }, { baseLegislacao: soCf });
	assert.ok(!naCf.includes("do CPC"));
	const naCompleta = await chamar("buscar_legislacao", { termo: "agravo de instrumento" }, { baseLegislacao: base });
	assert.ok(naCompleta.includes("CPC"));
});
