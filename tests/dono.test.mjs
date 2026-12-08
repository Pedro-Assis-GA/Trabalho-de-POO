import test from "node:test";
import assert from "node:assert/strict";
import { GerenciadorSistema } from "../dist/servicos/GerenciadorSistema.js";
import { RelatoriosGerenciais } from "../dist/servicos/RelatoriosGerenciais.js";
import { cpfSintetico } from "../dist/testes/DocumentosSinteticos.js";
import { interfaceSimulada } from "./apoio-interface.mjs";

function lojaComDono() {
    delete globalThis.localStorage;
    const s = new GerenciadorSistema(false, { demoAmpliada: true });
    s.resetarDadosParaPadrao();
    return s;
}

test("dono tem poderes de gerente e é identificado pelo cargo", () => {
    const s = lojaComDono();
    const dono = s.autenticarPorCredencial("DEMO-FUNC-05", "1234");
    assert.equal(dono.ehDono(), true);
    assert.equal(dono.ehGerente(), true);
    assert.equal(s.buscarFuncionarioPorId(1).ehDono(), false);
});

test("com dono cadastrado, só ele cria cargos de gerência e nomeia/demite gerentes", () => {
    const s = lojaComDono();
    s.autenticarPorCredencial("DEMO-FUNC-01", "1234");
    assert.throws(() => s.cadastrarCargo("Gerente de Loja", 4000, []), /Somente o dono/);
    assert.throws(() => s.cadastrarFuncionario(cpfSintetico(501), "Novo Gerente", "x1", "2026-11-01", 1, []), /Somente o dono/);
    assert.throws(() => s.demitirFuncionario(5, "Tentativa de demitir o dono"), /dono não pode ser demitido/);
    s.cadastrarFuncionario(cpfSintetico(502), "Novo Caixa", "x1", "2026-11-01", 2, []); // cargo comum continua liberado ao gerente

    s.autenticarPorCredencial("DEMO-FUNC-05", "1234");
    const cargo = s.cadastrarCargo("Gerente de Loja", 4000, []);
    const novo = s.cadastrarFuncionario(cpfSintetico(503), "Gerente Novo", "x1", "2026-11-01", cargo.getIdCargo(), []);

    s.autenticarPorCredencial("DEMO-FUNC-01", "1234");
    assert.throws(() => s.demitirFuncionario(novo.getIdFuncionario(), "Gerente demitindo gerente"), /Somente o dono/);

    s.autenticarPorCredencial("DEMO-FUNC-05", "1234");
    s.demitirFuncionario(novo.getIdFuncionario(), "Reestruturação da gerência");
    assert.equal(novo.estaAtivo(), false);
});

test("sem dono cadastrado, o gerente mantém a autoridade de antes", () => {
    delete globalThis.localStorage;
    const s = new GerenciadorSistema(false);
    s.resetarDadosParaPadrao();
    s.definirFuncionarioAtivo(1);
    const cargo = s.cadastrarCargo("Gerente Noturno", 3500, []);
    assert.ok(s.cadastrarFuncionario(cpfSintetico(504), "Outro Gerente", "x1", "2026-11-01", cargo.getIdCargo(), []));
});

test("relatórios do dono: lucro por produto fecha com o resumo e desempenho soma as vendas", () => {
    const s = lojaComDono();
    const r = new RelatoriosGerenciais(s);
    const vendas = r.vendasDoPeriodo("30d");
    const resumo = r.resumir(vendas);
    const produtos = r.lucroPorProduto(vendas);
    const somaLucro = produtos.reduce((t, p) => t + p.lucro, 0);
    assert.ok(Math.abs(somaLucro - resumo.margemBruta) < 0.05);
    assert.ok(produtos.some(p => p.classeABC === "A") && produtos.some(p => p.classeABC === "C"));
    const desempenho = r.desempenhoFuncionarios("30d");
    const somaVendas = desempenho.reduce((t, d) => t + d.vendas, 0);
    assert.equal(somaVendas, vendas.length);
    const esperada = s.listarFuncionarios().filter(f => !f.ehDono()).reduce((t, f) => t + f.getCargo().getSalarioBase(), 0);
    assert.equal(r.folhaMensal(), esperada); // o dono não tem salário: recebe pelo lucro
    assert.ok(resumo.faturamento > 20000 && resumo.margemPercentual > 20);
});

test("interface do dono: painel próprio, sem PDV/estoque/compras", () => {
    const s = lojaComDono();
    const tela = interfaceSimulada(s);
    try {
        s.autenticarPorCredencial("DEMO-FUNC-05", "1234");
        assert.equal(tela.el("titulo-painel-topo").textContent, "Painel do Dono");
        assert.match(tela.el("painel-exclusivo-cargo").innerHTML, /Resultado após salários/);
        assert.equal(tela.el("nav-pdv").hidden, true);
        assert.equal(tela.el("nav-estoque").hidden, true);
        assert.equal(tela.el("nav-compras").hidden, true);
        assert.equal(tela.el("nav-equipe").hidden, false);
        assert.equal(tela.el("card-dashboard-alertas").hidden, true);
        s.autenticarPorCredencial("DEMO-FUNC-01", "1234");
        assert.doesNotMatch(tela.el("painel-exclusivo-cargo").innerHTML, /Margem bruta|Lucro bruto/);
    } finally { tela.destruir(); }
});
