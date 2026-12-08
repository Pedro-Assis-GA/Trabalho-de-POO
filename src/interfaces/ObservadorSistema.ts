export interface ObservadorSistema {
    atualizar(evento: string, dados?: unknown): void;
}
