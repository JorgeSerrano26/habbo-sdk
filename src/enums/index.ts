/**
 * Enumerations used across the Habbo SDK.
 *
 * Each enum lives in its own file; this barrel re-exports them all.
 */

export { HabboHotel } from './hotel.js';
export { SkillType } from './skill.js';
export { GameDataType, GameDataHashName } from './gamedata.js';
export { FigureGender, FigurePartType } from './figure.js';
export { HttpMethod } from './http.js';
export { HabboResource } from './resource.js';
export {
  WiredScope,
  WiredTargetKind,
  WiredUserTargetKind,
  WiredFurniTargetKind,
  WiredVariableOrderBy,
  WiredOrderDirection,
} from './wired-variables.js';
