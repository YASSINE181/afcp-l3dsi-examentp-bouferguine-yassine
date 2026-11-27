export type MovementSens = 'IN' | 'OUT';

export interface StockMovement {
  id: string;
  code: string;
  sens: MovementSens;
  quantite: number;
  date: string;
}
