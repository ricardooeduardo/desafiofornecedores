export interface Representante {
    id?: string;
    fornecedor_id?: string;
    nome: string;
    telefone: string;
    email: string;
}

export interface Fornecedor {
    id: string;
    nome: string;
    cnpj: string;
    email_empres: string;
    telefone_emp: string;
    site: string;
    descricao: string;
    cep: string;
    logradouro: string;
    numero: string;
    bairro: string;
    cidade: string;
    estado: string;
    complemento: string;
    preferencial: boolean;
    produtos: string | string[];
    servicos: string | string[];
    representantes?: Representante[];
}
