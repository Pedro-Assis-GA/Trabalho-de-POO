export class PagamentoVenda {
    constructor(idVenda, formaPagamento, valorPago) {
        if (!Number.isFinite(valorPago) || valorPago <= 0) {
            throw new Error("O valor pago deve ser maior que zero.");
        }
        this.idVenda = idVenda;
        this.formaPagamento = formaPagamento;
        this.valorPago = Number(valorPago.toFixed(2));
    }
    getIdVenda() {
        return this.idVenda;
    }
    getFormaPagamento() {
        return this.formaPagamento;
    }
    getIdForma() {
        return this.formaPagamento.getIdForma();
    }
    getValorPago() {
        return this.valorPago;
    }
}
