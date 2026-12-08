import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { StatusCaixa } from "../../enums/StatusCaixa.js";
import { Funcionario } from "../equipe/Funcionario.js";
import { Caixa } from "./Caixa.js";
import type { Venda } from "./Venda.js";

export class SessaoCaixa implements EntidadeIdentificavel<number> {
    private idSessao: number;
    private dataAbertura: string;
    private dataFechamento?: string;
    private valorInicial: number;
    private valorFinal?: number;
    private esperadoNoFechamento?: number;
    private valorConferido?: number;
    private idResponsavelFechamento?: number;
    private funcionario: Funcionario;
    private caixa: Caixa;
    private vendas: Venda[] = [];

    constructor(
        idSessao: number,
        dataAbertura: string,
        valorInicial: number,
        funcionario: Funcionario,
        caixa: Caixa,
        origem: "novo" | "historico" = "novo"
    ) {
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

    public getId(): number {
        return this.idSessao;
    }

    public getIdSessao(): number {
        return this.idSessao;
    }

    public getDataAbertura(): string {
        return this.dataAbertura;
    }

    public getDataFechamento(): string | undefined {
        return this.dataFechamento;
    }

    public getValorInicial(): number {
        return this.valorInicial;
    }

    public getValorFinal(): number | undefined {
        return this.valorFinal;
    }

    public getFuncionario(): Funcionario {
        return this.funcionario;
    }

    public getIdResponsavelFechamento(): number | undefined { return this.idResponsavelFechamento; }

    public getCaixa(): Caixa {
        return this.caixa;
    }

    public getVendas(): Venda[] {
        return [...this.vendas];
    }

    public estaAberta(): boolean {
        return this.dataFechamento === undefined;
    }

    public vincularVenda(venda: Venda): void {
        if (!this.estaAberta()) {
            throw new Error("Não é possível registrar venda em uma sessão de caixa já fechada.");
        }
        this.vendas.push(venda);
    }

    public restaurarVenda(venda: Venda): void {
        this.vendas.push(venda);
    }

    public calcularTotalVendas(): number {
        const total = this.vendas.reduce((acc, v) => acc + v.getValorTotal(), 0);
        return Number(total.toFixed(2));
    }

    public calcularSaldoEsperado(): number {
        return Number((this.valorInicial + this.vendas.reduce((soma, venda) => soma + venda.calcularDinheiroLiquido(), 0)).toFixed(2));
    }

    public calcularSaldoConsolidado(): number {
        return Number((this.valorInicial + this.calcularTotalVendas()).toFixed(2));
    }

    public calcularTotalDigital(): number {
        return Number(this.vendas.reduce((soma, venda) => soma + venda.calcularTotalDigital(), 0).toFixed(2));
    }

    public getEsperadoNoFechamento(): number | undefined { return this.esperadoNoFechamento; }
    public getValorConferido(): number | undefined { return this.valorConferido; }
    public calcularDiferencaFechamento(): number | undefined {
        return this.valorConferido !== undefined && this.esperadoNoFechamento !== undefined
            ? Number((this.valorConferido - this.esperadoNoFechamento).toFixed(2))
            : undefined;
    }

    public fecharSessao(dataFechamento: string, valorFinalConferido?: number, idResponsavel?: number): number {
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

    public restaurarFechamento(
        dataFechamento?: string,
        valorFinal?: number,
        esperadoNoFechamento?: number,
        valorConferido?: number,
        idResponsavel?: number
    ): void {
        this.dataFechamento = dataFechamento;
        this.valorFinal = valorFinal;
        this.esperadoNoFechamento = esperadoNoFechamento;
        this.valorConferido = valorConferido;
        this.idResponsavelFechamento = idResponsavel;
        if (dataFechamento) {
            this.caixa.setStatusCaixa(StatusCaixa.LIVRE);
        } else {
            this.caixa.setStatusCaixa(StatusCaixa.OCUPADO);
        }
    }
}
