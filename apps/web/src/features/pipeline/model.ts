import type { Lead, LeadStage } from '@crm/contracts';
export type Board = Record<LeadStage, Lead[]>;

export const toBoard = (leads: Lead[]): Board => {
  const board: Board = { New: [], Qualified: [], Proposal: [], Won: [], Lost: [] };
  for (const l of leads) (board[l.status] || board.New).push(l);
  return board;
};
