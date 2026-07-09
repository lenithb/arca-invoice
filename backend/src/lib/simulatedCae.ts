// generador de cae simulado
// esto NO es un cae real, es solo un numero con pinta de cae para poder
// probar el flujo completo de facturacion sin conectarse a arca

export function generateSimulatedCae(): { cae: string; dueDate: Date } {
  // arca usa caes de 14 digitos, acá armamos algo parecido pero fake
  let cae = "";
  for (let i = 0; i < 14; i++) {
    cae += Math.floor(Math.random() * 10).toString();
  }

  // el cae real vence a los 10 dias de emitido, mantenemos esa logica para que se sienta real
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 10);

  return { cae, dueDate };
}
