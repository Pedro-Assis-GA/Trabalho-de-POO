import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { Documento } from "../../validacao/Documento.js";

export class Fornecedor implements EntidadeIdentificavel<number> {
    private ativo: boolean;
    private idFornecedor: number;
    private cnpj: string;
    private razaoSocial: string;
    private email: string;
    private telefones: string[] = [];

    constructor(
        idFornecedor: number,
        cnpj: string,
        razaoSocial: string,
        email: string,
        telefones: string[] = [],
        origem: "novo" | "historico" = "novo",
        ativo: boolean = true
    ) {
        if (!razaoSocial || razaoSocial.trim() === "") {
            throw new Error("A razão social do fornecedor é obrigatória.");
        }
        if (!cnpj || cnpj.trim() === "") {
            throw new Error("O CNPJ do fornecedor é obrigatório.");
        }
        this.idFornecedor = idFornecedor;
        this.cnpj = origem === "historico" ? cnpj.trim() : Documento.validarCNPJ(cnpj);
        this.razaoSocial = razaoSocial.trim();
        this.email = email.trim();
        if (typeof ativo !== "boolean") throw new Error("Situação do fornecedor inválida.");
        this.ativo = ativo;
        telefones.forEach((t) => this.adicionarTelefone(t));
    }

    public getId(): number {
        return this.idFornecedor;
    }

    public getIdFornecedor(): number {
        return this.idFornecedor;
    }

    public estaAtivo(): boolean { return this.ativo; }
    public inativar(): void {
        if (!this.ativo) throw new Error("Fornecedor já removido.");
        this.ativo = false;
    }

    public getCnpj(): string {
        return this.cnpj;
    }

    public getRazaoSocial(): string {
        return this.razaoSocial;
    }

    public getEmail(): string {
        return this.email;
    }

    public getTelefones(): string[] {
        return [...this.telefones];
    }

    public adicionarTelefone(telefone: string): void {
        const limpo = telefone.trim();
        if (limpo && !this.telefones.includes(limpo)) {
            this.telefones.push(limpo);
        }
    }
}
