/**
 * Response/request models for the room Wired Variables API.
 *
 * Every variable `value` is a signed 64-bit integer encoded as a decimal
 * string (e.g. `"-42"`) to avoid precision loss — never a JSON number.
 */

import type { HttpMethod } from '../enums/index.js';

/** A single stored Wired variable value plus its timestamps. */
export interface WiredVariable {
  /** Signed 64-bit integer encoded as a decimal string. */
  value: string;
  /** ISO 8601 creation timestamp. */
  creation_time: string;
  /** ISO 8601 last-update timestamp. */
  update_time: string;
}

/** Body for setting (`PUT`) or updating (`PATCH`) a single Wired variable value. */
export interface WiredValueWrite {
  /** Signed 64-bit integer encoded as a decimal string. */
  value: string;
}

/** Variable names configured in a room, grouped by scope. */
export interface WiredRoomVariables {
  users?: string[];
  furni?: string[];
  global?: string[];
}

/** A page of stored values for a variable/target-kind combination. */
export interface WiredPagedVariables {
  items?: Record<string, unknown>[];
  page?: number;
  size?: number;
}

/** Number of stored values for a variable/target-kind combination. */
export interface WiredCount {
  count?: number;
}

/** Map of variable name to its stored value, as embedded in a variables profile. */
export type WiredVariableMap = Record<string, WiredVariable>;

export interface WiredUserProfileTarget {
  id: number;
  name?: string;
  unique_id?: string;
}

export interface WiredNamedProfileTarget {
  id: number;
  name?: string;
}

export interface WiredIdProfileTarget {
  id: number;
}

export interface WiredUserProfile {
  variables: WiredVariableMap;
  user: WiredUserProfileTarget;
}

export interface WiredPetProfile {
  variables: WiredVariableMap;
  pet: WiredNamedProfileTarget;
}

export interface WiredBotProfile {
  variables: WiredVariableMap;
  bot: WiredNamedProfileTarget;
}

export interface WiredFurniProfile {
  variables: WiredVariableMap;
  furni: WiredIdProfileTarget;
}

export interface WiredFurniBcProfile {
  variables: WiredVariableMap;
  furni_bc: WiredIdProfileTarget;
}

export interface WiredWallItemProfile {
  variables: WiredVariableMap;
  wall_item: WiredIdProfileTarget;
}

export interface WiredWallItemBcProfile {
  variables: WiredVariableMap;
  wall_item_bc: WiredIdProfileTarget;
}

/** The room's global variables profile. Has no target — just the variable map. */
export interface WiredGlobalProfile {
  variables: WiredVariableMap;
}

export type WiredAnyUserProfile = WiredUserProfile | WiredPetProfile | WiredBotProfile;

export type WiredAnyFurniProfile =
  | WiredFurniProfile
  | WiredFurniBcProfile
  | WiredWallItemProfile
  | WiredWallItemBcProfile;

/** Any Wired variables profile shape (user/pet/bot, furni, or global). */
export type WiredVariablesProfile = WiredAnyUserProfile | WiredAnyFurniProfile | WiredGlobalProfile;

/**
 * Body for patching a per-entity variables profile. A `null` value deletes
 * that variable's stored value; a non-null value sets it.
 */
export interface WiredVariablesPatch {
  variables: Record<string, string | null>;
}

/**
 * Body for patching the global variables profile. Unlike
 * {@link WiredVariablesPatch}, values can't be deleted this way.
 */
export interface WiredGlobalVariablesPatch {
  variables: Record<string, string>;
}

/** Body for deleting all stored values of multiple variables by name. */
export interface WiredBulkDelete {
  variables: string[];
}

/** Body of a `PUT`/`PATCH` sub-operation inside a {@link WiredBatchRequest}. */
export interface WiredBatchOperationBody {
  value: string;
}

interface WiredBatchOperationBase {
  /** Caller-supplied id echoed back on the matching {@link WiredBatchOperationResult}. */
  op_id?: string;
  /** `"<targetKind>/<entityId>"`, e.g. `"users/44"` (no leading slash). */
  path: string;
}

export interface WiredBatchGetOperation extends WiredBatchOperationBase {
  method: HttpMethod.GET;
}

export interface WiredBatchPutOperation extends WiredBatchOperationBase {
  method: HttpMethod.PUT;
  body: WiredBatchOperationBody;
}

export interface WiredBatchPatchOperation extends WiredBatchOperationBase {
  method: HttpMethod.PATCH;
  body: WiredBatchOperationBody;
}

export interface WiredBatchDeleteOperation extends WiredBatchOperationBase {
  method: HttpMethod.DELETE;
}

/** A single sub-operation within a {@link WiredBatchRequest}. */
export type WiredBatchOperationRequest =
  | WiredBatchGetOperation
  | WiredBatchPutOperation
  | WiredBatchPatchOperation
  | WiredBatchDeleteOperation;

/** Body for `POST .../variables/{scope}/{variableName}/batch` (1-50 sub-operations). */
export interface WiredBatchRequest {
  requests: WiredBatchOperationRequest[];
}

export interface WiredBatchOperationError {
  code: string;
  message: string;
}

/** The outcome of one sub-operation within a {@link WiredBatchResults} response. */
export type WiredBatchOperationResult =
  | { op_id?: string | null; status: 200; body: WiredVariable }
  | { op_id?: string | null; status: 204 }
  | {
      op_id?: string | null;
      status: 400 | 403 | 404 | 429 | 500;
      error: WiredBatchOperationError;
    };

export interface WiredBatchResults {
  results: WiredBatchOperationResult[];
}
