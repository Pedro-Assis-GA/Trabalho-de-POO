import { EntidadeIdentificavel } from "../../interfaces/EntidadeIdentificavel.js";

export class Categoria implements EntidadeIdentificavel<number> {
    private idCategoria: number;
    private nomeCategoria: string;

    constructor(idCategoria: number, nomeCategoria: string) {
        if (!nomeCategoria || nomeCategoria.trim() === "") {
            throw new Error("O nome da categoria não pode ser vazio.");
        }
        this.idCategoria = idCategoria;
        this.nomeCategoria = nomeCategoria.trim();
    }

    public getId(): number {
        return this.idCategoria;
    }

    public getIdCategoria(): number {
        return this.idCategoria;
    }

    public getNomeCategoria(): string {
        return this.nomeCategoria;
    }

    public setNomeCategoria(novoNome: string): void {
        if (!novoNome || novoNome.trim() === "") {
            throw new Error("O nome da categoria não pode ser vazio.");
        }
        this.nomeCategoria = novoNome.trim();
    }
}
