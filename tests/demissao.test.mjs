import test from "node:test";
import assert from "node:assert/strict";
import { GerenciadorSistema } from "../dist/servicos/GerenciadorSistema.js";
import { cpfSintetico } from "../dist/testes/DocumentosSinteticos.js";

const chave = "sistema_comercio_poo_v1", arroz = "7891000100101";
function iniciar() {
    const dados = new Map();
    Object.defineProperty(globalThis, "localStorage", { value: { getItem: k => dados.get(k) ?? null, setItem: (k, v) => dados.set(k, String(v)) }, configurable: true });
    return { s: new GerenciadorSistema(), dados };
}

test("somente gerente demite; ninguém demite a si mesmo; motivo é obrigatório", () => {
    const { s } = iniciar();
    s.definirFuncionarioAtivo(3);
    assert.throws(() => s.demitirFuncionario(2, "Fim do contrato"), /Somente um gerente/);
    s.definirFuncionarioAtivo(1);
    assert.throws(() => s.demitirFuncionario(1, "Teste de autodemissão"), /si mesmo/);
    assert.throws(() => s.demitirFuncionario(3, "ok"), /motivo/);
    assert.throws(() => s.demitirFuncionario(3, "Data no futuro", "2999-01-01"), /futuro/);
    assert.throws(() => s.demitirFuncionario(3, "Antes da admissão", "2020-01-01"), /anterior à admissão/);
    assert.equal(s.buscarFuncionarioPorId(3).estaAtivo(), true);
});

test("funcionário com caixa aberto precisa ter a sessão fechada antes", () => {
    const { s } = iniciar();
    s.definirFuncionarioAtivo(1);
    assert.throws(() => s.demitirFuncionario(2, "Fim do contrato"), /Caixa #1 aberto/);
    s.fecharSessaoCaixa(1, 150);
    const demitido = s.demitirFuncionario(2, "Fim do contrato");
    assert.equal(demitido.estaAtivo(), false);
    assert.equal(demitido.getDesligamento().nomeResponsavel, "Gerente Demo");
});

test("demitido perde acesso, sai das listas ativas e o histórico é preservado e persistido", () => {
    const { s } = iniciar();
    s.definirFuncionarioAtivo(2);
    s.registrarVenda(1, [{ codigoBarras: arroz, qtdVenda: 1 }], [{ idForma: 2, valorPago: 28.9 }]);
    s.definirFuncionarioAtivo(1);
    s.fecharSessaoCaixa(1, 150);
    s.demitirFuncionario(2, "Pedido de demissão");
    assert.throws(() => s.autenticarPorCredencial("DEMO-FUNC-02", "1234"), /desligado/);
    assert.throws(() => s.definirFuncionarioAtivo(2), /desligado/);
    assert.throws(() => s.demitirFuncionario(2, "Segunda vez"), /já foi desligado/);
    assert.throws(() => s.alterarAutorizacao(2, "ESTOQUE", true, "Teste bloqueado"), /desligado/);
    assert.equal(s.listarFuncionarios().some(f => f.getIdFuncionario() === 2), false);
    assert.equal(s.listarFuncionarios(true).length, 3);
    assert.equal(s.listarFuncionariosDesligados()[0].getIdFuncionario(), 2);
    assert.ok(s.listarVendas().some(v => v.getOperadorVenda().getIdFuncionario() === 2));
    assert.ok(s.obterRastreabilidadeFuncionario(2).sessoesCaixa.length > 0);
    const recarregado = new GerenciadorSistema();
    const f = recarregado.buscarFuncionarioPorId(2);
    assert.equal(f.estaAtivo(), false);
    assert.equal(f.getDesligamento().motivo, "Pedido de demissão");
    assert.throws(() => recarregado.autenticarPorCredencial("DEMO-FUNC-02", "1234"), /desligado/);
    assert.equal(recarregado.listarVendas().length, s.listarVendas().length);
});

test("CPF de funcionário desligado não é reaproveitado em novo cadastro", () => {
    const { s } = iniciar();
    s.definirFuncionarioAtivo(1);
    const cpf = cpfSintetico(321);
    const novo = s.cadastrarFuncionario(cpf, "Temporário Teste", "senha1", "2026-11-01", 3, []);
    s.demitirFuncionario(novo.getIdFuncionario(), "Fim do contrato temporário");
    assert.throws(() => s.cadastrarFuncionario(cpf, "Outro Nome", "senha2", "2026-12-01", 3, []), /desligado/);
});
