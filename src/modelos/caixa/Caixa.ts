import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { StatusCaixa } from "../../enums/StatusCaixa.js";

export class Caixa implements EntidadeIdentificavel<number> {
    private idCaixa: number;
    private numeroCaixa: number;
    private statusCaixa: StatusCaixa;

    constructor(
        idCaixa: number,
        numeroCaixa: number,
        statusCaixa: StatusCaixa = StatusCaixa.LIVRE
    ) {
        if (!Number.isInteger(numeroCaixa) || numeroCaixa <= 0) {
            throw new Error("O número do caixa deve ser maior que zero.");
        }
        this.idCaixa = idCaixa;
        this.numeroCaixa = numeroCaixa;
        this.statusCaixa = statusCaixa;
    }

    public getId(): number {
        return this.idCaixa;
    }

    public getIdCaixa(): number {
        return this.idCaixa;
    }

    public getNumeroCaixa(): number {
        return this.numeroCaixa;
    }

    public getStatusCaixa(): StatusCaixa {
        return this.statusCaixa;
    }

    public setStatusCaixa(novoStatus: StatusCaixa): void {
        this.statusCaixa = novoStatus;
    }
}
