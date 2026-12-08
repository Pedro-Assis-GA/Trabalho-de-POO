import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";

export class FormaPagamento implements EntidadeIdentificavel<number> {
    private idForma: number;
    private descricao: string;

    constructor(idForma: number, descricao: string) {
        if (!descricao || descricao.trim() === "") {
            throw new Error("A descrição da forma de pagamento é obrigatória.");
        }
        this.idForma = idForma;
        this.descricao = descricao.trim();
    }

    public permiteTroco(): boolean {
        return this.descricao.trim().toLocaleLowerCase("pt-BR") === "dinheiro";
    }

    public getId(): number {
        return this.idForma;
    }

    public getIdForma(): number {
        return this.idForma;
    }

    public getDescricao(): string {
        return this.descricao;
    }
}
