/**
 * Enumerations for the room Wired Variables API (`/api/public/rooms/{roomId}/variables*`).
 */

/** Variable scope: a per-user/pet/bot binding, or a per-furni binding. */
export enum WiredScope {
  User = 'user',
  Furni = 'furni',
}

/** Target kind a variable value is bound to. Valid values depend on {@link WiredScope}. */
export enum WiredTargetKind {
  Users = 'users',
  Pets = 'pets',
  Bots = 'bots',
  Furni = 'furni',
  FurniBc = 'furni-bc',
  WallItems = 'wall-items',
  WallItemsBc = 'wall-items-bc',
}

/** Target kinds valid under {@link WiredScope.User}. */
export enum WiredUserTargetKind {
  Users = 'users',
  Pets = 'pets',
  Bots = 'bots',
}

/** Target kinds valid under {@link WiredScope.Furni}. */
export enum WiredFurniTargetKind {
  Furni = 'furni',
  FurniBc = 'furni-bc',
  WallItems = 'wall-items',
  WallItemsBc = 'wall-items-bc',
}

/** Sort key for {@link WiredVariablesClient.listVariableValues}. */
export enum WiredVariableOrderBy {
  Value = 'value',
  CreationTime = 'creation_time',
  UpdateTime = 'update_time',
}

/** Sort direction for {@link WiredVariablesClient.listVariableValues}. */
export enum WiredOrderDirection {
  Asc = 'asc',
  Desc = 'desc',
}
