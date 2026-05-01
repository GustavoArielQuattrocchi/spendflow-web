import { Palette } from '@/constants/theme';

/**
 * Paleta rotativa para asignar colores a miembros nuevos.
 * Compartida entre el módulo personal y el compartido.
 */
export const MEMBER_COLORS = [
  Palette.indigo[500],
  Palette.emerald[500],
  Palette.rose[500],
  Palette.amber[500],
  Palette.indigo[700],
  Palette.emerald[700],
  Palette.rose[700],
  Palette.amber[400],
];

export function pickMemberColor(takenCount: number): string {
  return MEMBER_COLORS[takenCount % MEMBER_COLORS.length];
}
