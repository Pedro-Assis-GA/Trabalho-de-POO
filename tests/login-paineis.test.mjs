import test from "node:test";
import assert from "node:assert/strict";
import { GerenciadorSistema } from "../dist/servicos/GerenciadorSistema.js";
import { ModuloSistema } from "../dist/modelos/Entidades.js";
import { cpfSintetico } from "../dist/testes/DocumentosSinteticos.js";
import { interfaceSimulada } from "./apoio-interface.mjs";

test("autenticarPorCredencial aceita identificador demo, ID e CPF normalizado e rejeita senha incorreta", () => {
    const s = new GerenciadorSistema(false);
    s.resetarDadosParaPadrao();

    const gerente = s.autenticarPorCredencial("DEMO-FUNC-01", "1234");
    assert.equal(gerente.getIdFuncionario(), 1);
    assert.equal(s.getFuncionarioLogado()?.getIdFuncionario(), 1);

    assert.throws(() => s.autenticarPorCredencial("DEMO-FUNC-01", "errada"), /Senha incorreta/);
    assert.throws(() => s.autenticarPorCredencial("NAO-EXISTE", "1234"), /não encontrado/);

    // Cadastrar novo funcionário com CPF válido e autenticar com e sem máscara
    const cpf = cpfSintetico(901);
    const novo = s.cadastrarFuncionario(cpf, "Fiscal Teste", "segredo99", "2026-12-01", 2, []);
    const logadoSemMascara = s.autenticarPorCredencial(cpf, "segredo99");
    assert.equal(logadoSemMascara.getIdFuncionario(), novo.getIdFuncionario());

    const cpfComMascara = `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`;
    const logadoComMascara = s.autenticarPorCredencial(cpfComMascara, "segredo99");
    assert.equal(logadoComMascara.getIdFuncionario(), novo.getIdFuncionario());
});

test("contas demo salvas em localStorage antigo com senha UUID são migradas para 1234 no carregamento", () => {
    const memoria = new Map();
    globalThis.localStorage = {
        getItem: (k) => (memoria.has(k) ? memoria.get(k) : null),
        setItem: (k, v) => memoria.set(k, String(v)),
        removeItem: (k) => memoria.delete(k)
    };
    try {
        const s1 = new GerenciadorSistema(true);
        const bruto = JSON.parse(memoria.get("sistema_comercio_poo_v1"));
        bruto.funcionarios.forEach((f) => {
            f.senha = "11111111-2222-3333-4444-555555555555";
        });
        memoria.set("sistema_comercio_poo_v1", JSON.stringify(bruto));

        const s2 = new GerenciadorSistema(true);
        const gerente = s2.autenticarPorCredencial("DEMO-FUNC-01", "1234");
        assert.equal(gerente.getIdFuncionario(), 1);
    } finally {
        delete globalThis.localStorage;
    }
});

test("encerrarSessaoUsuario limpa usuário logado e bloqueia todas as abas até novo login", () => {
    const s = new GerenciadorSistema(false);
    s.resetarDadosParaPadrao();
    const tela = interfaceSimulada(s);
    try {
        tela.el("btn-sair-sistema").click();
        assert.equal(s.getFuncionarioLogado(), null);
        assert.equal(tela.el("tela-login").hidden, false);
        assert.equal(tela.el("app-shell").hidden, true);
        assert.equal(tela.el("nav-dashboard").hidden, true);
        assert.equal(tela.el("nav-pdv").hidden, true);
        assert.equal(tela.el("nav-estoque").hidden, true);

        // Login via formulário como Operadora de Caixa
        tela.el("login-identificador").value = "DEMO-FUNC-02";
        tela.el("login-senha").value = "1234";
        tela.enviar("form-login");

        assert.equal(s.getFuncionarioLogado()?.getIdFuncionario(), 2);
        assert.equal(tela.el("tela-login").hidden, true);
        assert.equal(tela.el("app-shell").hidden, false);
        assert.equal(tela.el("nav-dashboard").hidden, false);
        assert.equal(tela.el("nav-pdv").hidden, false);
        assert.equal(tela.el("nav-estoque").hidden, true);
        assert.equal(tela.el("nav-compras").hidden, true);
        assert.equal(tela.el("nav-equipe").hidden, true);
    } finally {
        tela.destruir();
    }
});

test("cada tipo de funcionário recebe seu painel exclusivo e quadro nítido de permissões", () => {
    const s = new GerenciadorSistema(false);
    s.resetarDadosParaPadrao();
    const tela = interfaceSimulada(s);
    try {
        // 1. Gerente
        s.autenticarPorCredencial("DEMO-FUNC-01", "1234");
        assert.equal(tela.el("titulo-painel-topo").textContent, "Painel do Gerente");
        assert.match(tela.el("painel-exclusivo-cargo").innerHTML, /Visão Executiva do Gerente/);
        assert.match(tela.el("painel-permissoes-usuario").innerHTML, /Permitido · Gerente/);
        assert.equal(tela.el("card-dashboard-alertas").hidden, false);

        // 2. Operador de Caixa
        s.autenticarPorCredencial("DEMO-FUNC-02", "1234");
        assert.equal(tela.el("titulo-painel-topo").textContent, "Painel do Operador de Caixa");
        assert.match(tela.el("painel-exclusivo-cargo").innerHTML, /Painel Exclusivo — Operação de Caixa/);
        assert.match(tela.el("painel-permissoes-usuario").innerHTML, /Permitido · Cargo/);
        assert.match(tela.el("painel-permissoes-usuario").innerHTML, /Sem Acesso/);
        assert.equal(tela.el("card-dashboard-alertas").hidden, true);

        // 3. Auxiliar de Estoque
        s.autenticarPorCredencial("DEMO-FUNC-03", "1234");
        assert.equal(tela.el("titulo-painel-topo").textContent, "Painel do Estoquista");
        assert.match(tela.el("painel-exclusivo-cargo").innerHTML, /Painel Exclusivo — Estoque &amp; Reposição|Painel Exclusivo — Estoque & Reposição/);
        assert.equal(tela.el("card-dashboard-alertas").hidden, false);

        // 4. Autorização individual concedida pelo gerente reflete imediatamente no quadro de permissões
        s.autenticarPorCredencial("DEMO-FUNC-01", "1234");
        s.alterarAutorizacao(3, ModuloSistema.CAIXA, true, "Cobertura temporária de caixa");
        s.autenticarPorCredencial("DEMO-FUNC-03", "1234");
        assert.match(tela.el("painel-permissoes-usuario").innerHTML, /Permitido · Individual/);
        assert.equal(tela.el("nav-pdv").hidden, false);
    } finally {
        tela.destruir();
    }
});
