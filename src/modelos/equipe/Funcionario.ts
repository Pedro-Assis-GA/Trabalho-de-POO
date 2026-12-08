import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { ModuloSistema } from "../../enums/ModuloSistema.js";
import { Documento } from "../../validacao/Documento.js";
import { Cargo } from "./Cargo.js";

export class Funcionario implements EntidadeIdentificavel<number> {
    private idFuncionario: number;
    private cpfFuncionario: string;
    private nomeFuncionario: string;
    private senha: string;
    private dataAdmissao: string;
    private cargo: Cargo;
    private telefones: string[] = [];
    private autorizacoesIndividuais: ModuloSistema[];

    constructor(
        idFuncionario: number,
        cpfFuncionario: string,
        nomeFuncionario: string,
        senha: string,
        dataAdmissao: string,
        cargo: Cargo,
        telefones: string[] = [],
        origem: "novo" | "historico" = "novo",
        autorizadoNoCaixa: boolean = false,
        autorizacoesIndividuais?: ModuloSistema[]
    ) {
        if (!nomeFuncionario || nomeFuncionario.trim() === "") {
            throw new Error("O nome do funcionário é obrigatório.");
        }
        if (!cpfFuncionario || cpfFuncionario.trim() === "") {
            throw new Error("O CPF do funcionário é obrigatório.");
        }
        this.idFuncionario = idFuncionario;
        this.cpfFuncionario = origem === "historico" ? cpfFuncionario.trim() : Documento.validarCPF(cpfFuncionario);
        this.nomeFuncionario = nomeFuncionario.trim();
        this.senha = senha;
        this.dataAdmissao = origem === "historico" ? dataAdmissao : Documento.validarDataISO(dataAdmissao);
        this.cargo = cargo;
        if (typeof autorizadoNoCaixa !== "boolean") throw new Error("Autorização de caixa inválida.");
        this.autorizacoesIndividuais = Cargo.validarPermissoes(
            autorizacoesIndividuais !== undefined
                ? autorizacoesIndividuais
                : autorizadoNoCaixa
                ? [ModuloSistema.CAIXA]
                : []
        );
        telefones.forEach((t) => this.adicionarTelefone(t));
    }

    public getId(): number {
        return this.idFuncionario;
    }

    public getIdFuncionario(): number {
        return this.idFuncionario;
    }

    public getCpfFuncionario(): string {
        return this.cpfFuncionario;
    }

    public getNomeFuncionario(): string {
        return this.nomeFuncionario;
    }

    public getDataAdmissao(): string {
        return this.dataAdmissao;
    }

    public getCargo(): Cargo {
        return this.cargo;
    }

    public setCargo(novoCargo: Cargo): void {
        this.cargo = novoCargo;
    }

    private nomeCargoNormalizado(): string {
        return this.cargo.getNomeCargo().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase();
    }

    public ehOperadorDeCaixa(): boolean { return this.cargo.permite(ModuloSistema.CAIXA); }
    public ehGerente(): boolean { return /^gerente(?: |$)/.test(this.nomeCargoNormalizado()); }
    public getAutorizacoesIndividuais(): ModuloSistema[] { return [...this.autorizacoesIndividuais]; }
    public temAutorizacaoModulo(modulo: ModuloSistema): boolean { return this.autorizacoesIndividuais.includes(Cargo.validarModulo(modulo)); }
    public temAcessoModulo(modulo: ModuloSistema): boolean { Cargo.validarModulo(modulo); return this.ehGerente() || this.cargo.permite(modulo) || this.temAutorizacaoModulo(modulo); }
    public temAutorizacaoCaixa(): boolean { return this.temAutorizacaoModulo(ModuloSistema.CAIXA); }
    public podeOperarCaixa(): boolean { return this.temAcessoModulo(ModuloSistema.CAIXA); }

    public alterarAutorizacaoCaixa(permitir: boolean, responsavel: Funcionario): void {
        this.alterarAutorizacaoModulo(ModuloSistema.CAIXA, permitir, responsavel);
    }

    public alterarAutorizacaoModulo(modulo: ModuloSistema, permitir: boolean, responsavel: Funcionario): void {
        Cargo.validarModulo(modulo);
        if (!responsavel.ehGerente()) throw new Error("Somente um gerente pode conceder ou revogar autorizações.");
        if (typeof permitir !== "boolean") throw new Error("Autorização inválida.");
        if (this.ehGerente()) throw new Error("Gerente já possui acesso a todos os módulos.");
        if (this.cargo.permite(modulo)) throw new Error("Permissão já habilitada pelo cargo; autorizações individuais são complementares.");
        if (permitir === this.temAutorizacaoModulo(modulo)) throw new Error("A autorização já está nesse estado.");
        this.autorizacoesIndividuais = permitir
            ? [...this.autorizacoesIndividuais, modulo]
            : this.autorizacoesIndividuais.filter((p) => p !== modulo);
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

    public removerTelefone(telefone: string): void {
        this.telefones = this.telefones.filter((t) => t !== telefone);
    }

    public autenticar(senhaInformada: string): boolean {
        return this.senha !== "" && this.senha === senhaInformada;
    }

    public getSenha(): string {
        return this.senha;
    }
}
