import type { MovaCard, MovaCardAction } from "@mova-card/shared";

export function listAllowedActions(card: MovaCard): MovaCardAction[] {
  return card.actions;
}

export function assertActionDeclared(card: MovaCard, actionType: string): MovaCardAction {
  const action = card.actions.find((candidate) => candidate.type === actionType);
  if (!action) {
    throw new Error(`Action not declared by MOVA Card: ${actionType}`);
  }
  return action;
}
