import { backApi } from ".";
import { Dispositivo, CreateDispositivoDTO } from '../types/dispositivo';

export async function getListaDispositivo(): Promise<Dispositivo[]> {
    return await backApi.get("/dispositivos").then((res) => res.data);
}

export async function getDispositivoById(id: string): Promise<Dispositivo> {
    return await backApi.get(`/dispositivos/${id}`).then((res) => res.data);
}
export async function createDispositivo(data: CreateDispositivoDTO): Promise<Dispositivo> {
    return await backApi.post("/dispositivos", data).then((res) => res.data);
}

export async function updateDispositivo(id: string, data: Partial<CreateDispositivoDTO>): Promise<Dispositivo> {
    return await backApi.put(`/dispositivos/${id}`, data).then((res) => res.data);
}

export async function deleteDispositivo(id: string): Promise<void> {
    await backApi.delete(`/dispositivos/${id}`);
}

export async function pesquisarDispositivos(): Promise<Dispositivo[]> {
    return await backApi.post("/dispositivos/pesquisar", {}).then((res) => res.data);
}
