import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { Documento } from "../../validacao/Documento.js";

export class Cliente implements EntidadeIdentificavel<number> {
    private idCliente: number;
    private nomeCliente: string;
    private telefoneCliente: string;
    private cpfCliente: string;

    constructor(
        idCliente: number,
        nomeCliente: string,
        telefoneCliente: string,
        cpfCliente: string,
        origem: "novo" | "historico" = "novo"
    ) {
        if (!nomeCliente || nomeCliente.trim() === "") {
            throw new Error("O nome do cliente é obrigatório.");
        }
        this.idCliente = idCliente;
        this.nomeCliente = nomeCliente.trim();
        this.telefoneCliente = telefoneCliente.trim();
        this.cpfCliente = origem === "historico" ? cpfCliente.trim() : Documento.validarCPF(cpfCliente);
    }

    public getId(): number {
        return this.idCliente;
    }

    public getIdCliente(): number {
        return this.idCliente;
    }

    public getNomeCliente(): string {
        return this.nomeCliente;
    }

    public getTelefoneCliente(): string {
        return this.telefoneCliente;
    }

    public getCpfCliente(): string {
        return this.cpfCliente;
    }
}
