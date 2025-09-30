// Função para aplicar máscara de celular
export const formatCelular = (value: string) => {
  let cleaned = value.replace(/\D/g, "");
  if (cleaned.length > 11) cleaned = cleaned.slice(0, 11);
  let masked = cleaned;
  if (cleaned.length > 6) {
    masked = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(
      7
    )}`;
  } else if (cleaned.length > 2) {
    masked = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
  } else if (cleaned.length > 0) {
    masked = `(${cleaned}`;
  }
  return masked;
};

export const unmaskCelular = (value: string): string => {
  return value.replace(/\D/g, ""); // remove tudo que não é número
};
