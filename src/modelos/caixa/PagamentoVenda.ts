import { FormaPagamento } from "./FormaPagamento.js";

export class PagamentoVenda {
    private idVenda: number;
    private formaPagamento: FormaPagamento;
    private valorPago: number;

    constructor(idVenda: number, formaPagamento: FormaPagamento, valorPago: number) {
        if (!Number.isFinite(valorPago) || valorPago <= 0) {
            throw new Error("O valor pago deve ser maior que zero.");
        }
        this.idVenda = idVenda;
        this.formaPagamento = formaPagamento;
        this.valorPago = Number(valorPago.toFixed(2));
    }

    public getIdVenda(): number {
        return this.idVenda;
    }

    public getFormaPagamento(): FormaPagamento {
        return this.formaPagamento;
    }

    public getIdForma(): number {
        return this.formaPagamento.getIdForma();
    }

    public getValorPago(): number {
        return this.valorPago;
    }
}
