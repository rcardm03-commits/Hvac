/**
 * Genera un código de hogar largo y aleatorio para usar como identificador
 * "secreto" en Firestore (ver firestore.rules). No es criptográficamente
 * perfecto, pero con 24 caracteres al azar es imposible de adivinar para
 * un uso doméstico. Ingresa este mismo código en tus otros dispositivos
 * para ver los mismos datos.
 */
export function generateHouseholdCode(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 24; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `hogar-${code}`;
}
