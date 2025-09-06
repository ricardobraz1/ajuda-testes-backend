export interface CreateDispositivoDTO {
    tx_fabricante: string;
    tx_modelo: string;
}


export interface Dispositivo {
    id_dispositivo: string;
    tx_fabricante: string;
    tx_modelo: string;
    createdAt: string;
    updatedAt: string;
}
