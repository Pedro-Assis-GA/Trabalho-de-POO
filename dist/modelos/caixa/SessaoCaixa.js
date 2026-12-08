import { StatusCaixa } from "../../enums/StatusCaixa.js";
export class SessaoCaixa {
    constructor(idSessao, dataAbertura, valorInicial, funcionario, caixa, origem = "novo") {
        this.vendas = [];
        if (!Number.isFinite(valorInicial) || valorInicial < 0) {
            throw new Error("O valor inicial da sessão de caixa não pode ser negativo.");
        }
        if (origem === "novo" && !funcionario.podeOperarCaixa()) {
            throw new Error("Funcionário sem autorização para operar o caixa.");
        }
        this.idSessao = idSessao;
        this.dataAbertura = dataAbertura;
        this.valorInicial = Number(valorInicial.toFixed(2));
        this.funcionario = funcionario;
        this.caixa = caixa;
        this.caixa.setStatusCaixa(StatusCaixa.OCUPADO);
    }
    getId() {
        return this.idSessao;
    }
    getIdSessao() {
        return this.idSessao;
    }
    getDataAbertura() {
        return this.dataAbertura;
    }
    getDataFechamento() {
        return this.dataFechamento;
    }
    getValorInicial() {
        return this.valorInicial;
    }
    getValorFinal() {
        return this.valorFinal;
    }
    getFuncionario() {
        return this.funcionario;
    }
    getIdResponsavelFechamento() { return this.idResponsavelFechamento; }
    getCaixa() {
        return this.caixa;
    }
    getVendas() {
        return [...this.vendas];
    }
    estaAberta() {
        return this.dataFechamento === undefined;
    }
    vincularVenda(venda) {
        if (!this.estaAberta()) {
            throw new Error("Não é possível registrar venda em uma sessão de caixa já fechada.");
        }
        this.vendas.push(venda);
    }
    restaurarVenda(venda) {
        this.vendas.push(venda);
    }
    calcularTotalVendas() {
        const total = this.vendas.reduce((acc, v) => acc + v.getValorTotal(), 0);
        return Number(total.toFixed(2));
    }
    calcularSaldoEsperado() {
        return Number((this.valorInicial + this.vendas.reduce((soma, venda) => soma + venda.calcularDinheiroLiquido(), 0)).toFixed(2));
    }
    calcularSaldoConsolidado() {
        return Number((this.valorInicial + this.calcularTotalVendas()).toFixed(2));
    }
    calcularTotalDigital() {
        return Number(this.vendas.reduce((soma, venda) => soma + venda.calcularTotalDigital(), 0).toFixed(2));
    }
    getEsperadoNoFechamento() { return this.esperadoNoFechamento; }
    getValorConferido() { return this.valorConferido; }
    calcularDiferencaFechamento() {
        return this.valorConferido !== undefined && this.esperadoNoFechamento !== undefined
            ? Number((this.valorConferido - this.esperadoNoFechamento).toFixed(2))
            : undefined;
    }
    fecharSessao(dataFechamento, valorFinalConferido, idResponsavel) {
        if (!this.estaAberta()) {
            throw new Error("Esta sessão de caixa já foi fechada.");
        }
        if (valorFinalConferido !== undefined && (!Number.isFinite(valorFinalConferido) || valorFinalConferido < 0)) {
            throw new Error("O valor conferido deve ser um número finito não negativo.");
        }
        this.dataFechamento = dataFechamento;
        this.idResponsavelFechamento = idResponsavel;
        const saldoCalculado = this.calcularSaldoEsperado();
        this.esperadoNoFechamento = saldoCalculado;
        this.valorConferido = valorFinalConferido === undefined ? undefined : Number(valorFinalConferido.toFixed(2));
        this.valorFinal = valorFinalConferido !== undefined
            ? Number(valorFinalConferido.toFixed(2))
            : saldoCalculado;
        this.caixa.setStatusCaixa(StatusCaixa.LIVRE);
        return this.valorFinal;
    }
    restaurarFechamento(dataFechamento, valorFinal, esperadoNoFechamento, valorConferido, idResponsavel) {
        this.dataFechamento = dataFechamento;
        this.valorFinal = valorFinal;
        this.esperadoNoFechamento = esperadoNoFechamento;
        this.valorConferido = valorConferido;
        this.idResponsavelFechamento = idResponsavel;
        if (dataFechamento) {
            this.caixa.setStatusCaixa(StatusCaixa.LIVRE);
        }
        else {
            this.caixa.setStatusCaixa(StatusCaixa.OCUPADO);
        }
    }
}
