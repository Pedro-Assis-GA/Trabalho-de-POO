import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { Funcionario } from "../equipe/Funcionario.js";
import { Produto } from "../estoque/Produto.js";
import { Cliente } from "./Cliente.js";
import { FormaPagamento } from "./FormaPagamento.js";
import { ItemVenda } from "./ItemVenda.js";
import { PagamentoVenda } from "./PagamentoVenda.js";
import { SessaoCaixa } from "./SessaoCaixa.js";

export class Venda implements EntidadeIdentificavel<number> {
    private operadorVenda: Funcionario;
    private operadorRegistrado: boolean;
    private idVenda: number;
    private dataHoraVenda: string;
    private valorTotal: number = 0;
    private sessaoCaixa: SessaoCaixa;
    private cliente?: Cliente;
    private itens: ItemVenda[] = [];
    private pagamentos: PagamentoVenda[] = [];

    constructor(
        idVenda: number,
        dataHoraVenda: string,
        sessaoCaixa: SessaoCaixa,
        cliente?: Cliente,
        operadorVenda?: Funcionario
    ) {
        this.idVenda = idVenda;
        this.dataHoraVenda = dataHoraVenda;
        this.sessaoCaixa = sessaoCaixa;
        this.cliente = cliente;
        this.operadorVenda = operadorVenda ?? sessaoCaixa.getFuncionario();
        this.operadorRegistrado = operadorVenda !== undefined;
    }

    public getId(): number {
        return this.idVenda;
    }

    public getIdVenda(): number {
        return this.idVenda;
    }

    public getDataHoraVenda(): string {
        return this.dataHoraVenda;
    }

    public getValorTotal(): number {
        return this.valorTotal;
    }

    public getSessaoCaixa(): SessaoCaixa {
        return this.sessaoCaixa;
    }

    public getCliente(): Cliente | undefined {
        return this.cliente;
    }

    public setCliente(cliente?: Cliente): void {
        this.cliente = cliente;
    }

    public getItens(): ItemVenda[] {
        return [...this.itens];
    }

    public getOperadorVenda(): Funcionario { return this.operadorVenda; }
    public getIdOperadorRegistrado(): number | undefined { return this.operadorRegistrado ? this.operadorVenda.getIdFuncionario() : undefined; }

    public getPagamentos(): PagamentoVenda[] {
        return [...this.pagamentos];
    }

    public adicionarItem(produto: Produto, qtdVenda: number, precoUnitario?: number): void {
        produto.exigirAtivo();
        if (produto.estaVencido()) throw new Error(`Produto vencido: ${produto.getDescricaoProduto()}. Venda bloqueada.`);
        if (!Number.isFinite(qtdVenda) || qtdVenda <= 0) {
            throw new Error("A quantidade vendida deve ser um número finito maior que zero.");
        }
        const existente = this.itens.find(
            (i) => i.getCodigoBarras() === produto.getCodigoBarras()
        );
        if (existente) {
            const novaQtd = Number((existente.getQtdVenda() + qtdVenda).toFixed(3));
            if (novaQtd > produto.getQtdEstoque()) {
                throw new Error(
                    `Estoque insuficiente para "${produto.getDescricaoProduto()}". Disponível: ${produto.getQtdEstoque()}.`
                );
            }
            existente.setQtdVenda(novaQtd);
        } else {
            if (qtdVenda > produto.getQtdEstoque()) {
                throw new Error(
                    `Estoque insuficiente para "${produto.getDescricaoProduto()}". Disponível: ${produto.getQtdEstoque()}.`
                );
            }
            const novoItem = new ItemVenda(this.idVenda, produto, qtdVenda, precoUnitario);
            this.itens.push(novoItem);
        }
        this.recalcularValorTotal();
    }

    public adicionarItemSemValidarEstoque(
        produto: Produto,
        qtdVenda: number,
        precoUnitario: number
    ): void {
        const novoItem = new ItemVenda(this.idVenda, produto, qtdVenda, precoUnitario);
        this.itens.push(novoItem);
        this.recalcularValorTotal();
    }

    public adicionarPagamento(forma: FormaPagamento, valorPago: number): void {
        const novoPag = new PagamentoVenda(this.idVenda, forma, valorPago);
        this.pagamentos.push(novoPag);
    }

    public calcularTotalPago(): number {
        const soma = this.pagamentos.reduce((acc, p) => acc + p.getValorPago(), 0);
        return Number(soma.toFixed(2));
    }

    public calcularTroco(): number {
        const diferenca = Math.max(0, Math.round(this.calcularTotalPago() * 100) - Math.round(this.valorTotal * 100));
        return Math.min(diferenca, Math.round(this.calcularTotalDinheiro() * 100)) / 100;
    }

    public calcularTotalDinheiro(): number {
        return this.pagamentos
            .filter((p) => p.getFormaPagamento().permiteTroco())
            .reduce((soma, p) => soma + Math.round(p.getValorPago() * 100), 0) / 100;
    }

    public calcularTotalDigital(): number {
        return this.pagamentos
            .filter((p) => !p.getFormaPagamento().permiteTroco())
            .reduce((soma, p) => soma + Math.round(p.getValorPago() * 100), 0) / 100;
    }

    public calcularDinheiroLiquido(): number {
        return Number((this.calcularTotalDinheiro() - this.calcularTroco()).toFixed(2));
    }

    public validarVendaParaFinalizacao(): void {
        if (!this.operadorVenda.podeOperarCaixa()) throw new Error("Responsável da venda sem autorização para operar o caixa.");
        if (!this.operadorVenda.ehGerente() && this.operadorVenda.getIdFuncionario() !== this.sessaoCaixa.getFuncionario().getIdFuncionario()) {
            throw new Error("Sessão pertence a outro funcionário.");
        }
        if (!this.sessaoCaixa.estaAberta()) {
            throw new Error("A sessão de caixa não está aberta.");
        }
        if (this.itens.length === 0) {
            throw new Error("A venda precisa conter pelo menos um item.");
        }
        if (this.pagamentos.length === 0) {
            throw new Error("A venda precisa ter pelo menos uma forma de pagamento informada.");
        }
        if (Math.round(this.calcularTotalDigital() * 100) > Math.round(this.valorTotal * 100)) {
            throw new Error("PIX e cartões não podem ultrapassar o total da venda. Troco é permitido apenas em dinheiro.");
        }
        for (const item of this.itens) {
            item.getProduto().exigirAtivo();
            if (item.getProduto().estaVencido()) throw new Error(`Produto vencido: ${item.getProduto().getDescricaoProduto()}. Venda bloqueada.`);
            if (item.getQtdVenda() > item.getProduto().getQtdEstoque()) throw new Error("Estoque insuficiente na finalização da venda.");
        }
        if (this.calcularTotalPago() < this.valorTotal) {
            const faltante = (this.valorTotal - this.calcularTotalPago()).toFixed(2);
            throw new Error(
                `O valor pago (R$ ${this.calcularTotalPago().toFixed(2)}) é menor que o total da venda (R$ ${this.valorTotal.toFixed(2)}). Faltam R$ ${faltante}.`
            );
        }
    }

    private recalcularValorTotal(): void {
        const soma = this.itens.reduce((acc, item) => acc + item.getSubtotal(), 0);
        this.valorTotal = Number(soma.toFixed(2));
    }
}
