import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";
import { ModuloSistema } from "../../enums/ModuloSistema.js";

export class Cargo implements EntidadeIdentificavel<number> {
    private idCargo: number;
    private nomeCargo: string;
    private salarioBase: number;
    private permissoes: ModuloSistema[];

    constructor(idCargo: number, nomeCargo: string, salarioBase: number, permissoes: ModuloSistema[] = []) {
        if (!nomeCargo || nomeCargo.trim() === "") {
            throw new Error("O nome do cargo é obrigatório.");
        }
        if (!Number.isFinite(salarioBase) || salarioBase < 0) {
            throw new Error("O salário base não pode ser negativo.");
        }
        this.idCargo = idCargo;
        this.nomeCargo = nomeCargo.trim();
        this.salarioBase = salarioBase;
        this.permissoes = Cargo.validarPermissoes(permissoes);
    }

    public static validarModulo(modulo: ModuloSistema): ModuloSistema {
        if (!Object.values(ModuloSistema).includes(modulo)) throw new Error("Módulo de autorização inválido.");
        return modulo;
    }

    public static validarPermissoes(permissoes: ModuloSistema[]): ModuloSistema[] {
        if (!Array.isArray(permissoes)) throw new Error("Lista de permissões inválida.");
        return [...new Set(permissoes.map((p) => Cargo.validarModulo(p)))];
    }

    public static permissoesLegadas(nome: string): ModuloSistema[] {
        const normalizado = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase();
        if (normalizado === "operador de caixa") return [ModuloSistema.CAIXA];
        if (/^gerente(?: |$)/.test(normalizado)) return [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS, ModuloSistema.EQUIPE];
        if (normalizado === "auxiliar de estoque") return [ModuloSistema.ESTOQUE, ModuloSistema.COMPRAS];
        return [];
    }

    public getPermissoes(): ModuloSistema[] { return [...this.permissoes]; }
    public permite(modulo: ModuloSistema): boolean { return this.permissoes.includes(Cargo.validarModulo(modulo)); }

    public getId(): number {
        return this.idCargo;
    }

    public getIdCargo(): number {
        return this.idCargo;
    }

    public getNomeCargo(): string {
        return this.nomeCargo;
    }

    public setNomeCargo(nome: string): void {
        if (!nome || nome.trim() === "") {
            throw new Error("O nome do cargo não pode ser vazio.");
        }
        this.nomeCargo = nome.trim();
    }

    public getSalarioBase(): number {
        return this.salarioBase;
    }

    public setSalarioBase(salario: number): void {
        if (!Number.isFinite(salario) || salario < 0) {
            throw new Error("O salário base não pode ser negativo.");
        }
        this.salarioBase = salario;
    }
}
