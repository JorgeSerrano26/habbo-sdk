/**
 * Client for the room Wired Variables API.
 *
 * Each method maps to a single documented endpoint under
 * `/api/public/rooms/{roomId}/variables*`. Every read endpoint requires an
 * `X-Wired-Read-Key` and every write endpoint an `X-Wired-Write-Key` (batch
 * requires both); both default to the key configured on the SDK/client and
 * can be overridden per request via the trailing options object. Every
 * variable `value` is a signed 64-bit integer encoded as a decimal string.
 */

import { HabboResource, HttpMethod } from '../enums/index.js';
import type {
  WiredFurniTargetKind,
  WiredScope,
  WiredTargetKind,
  WiredUserTargetKind,
} from '../enums/index.js';
import { BaseClient } from './base.js';
import type {
  WiredAnyFurniProfile,
  WiredAnyUserProfile,
  WiredBatchRequest,
  WiredBatchResults,
  WiredBulkDelete,
  WiredCount,
  WiredGlobalProfile,
  WiredGlobalVariablesPatch,
  WiredKeyOptions,
  WiredListValuesOptions,
  WiredPagedVariables,
  WiredRoomVariables,
  WiredUserProfile,
  WiredUserProfileLookupOptions,
  WiredVariable,
  WiredVariablesPatch,
} from '../types/index.js';

/** Common path prefix shared by every Wired Variables endpoint. */
const API = '/api/public/rooms';

export class WiredVariablesClient extends BaseClient {
  /* ---------------------------- Room variables -------------------------- */

  /**
   * Lists the variable names configured in a room, grouped by scope.
   *
   * `GET /api/public/rooms/{roomId}/variables`
   *
   * @param roomId - The room's numeric id.
   * @param options - Optional `readKey` override plus abort/headers.
   * @returns Variable names grouped by `users`, `furni` and `global`.
   * @throws {HabboApiError} If the room is not found (404).
   */
  listRoomVariables(
    roomId: string | number,
    options: WiredKeyOptions = {},
  ): Promise<WiredRoomVariables> {
    return this.http.request<WiredRoomVariables>({
      path: `${API}/${encodeURIComponent(String(roomId))}/variables`,
      resource: HabboResource.Room,
      resourceId: String(roomId),
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /* --------------------------- Variable values --------------------------- */

  /**
   * Reads a single stored user- or furni-scoped Wired variable value.
   *
   * `GET /api/public/rooms/{roomId}/variables/{scope}/{variableName}/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param scope - Whether the variable is user- or furni-scoped.
   * @param variableName - The variable's name.
   * @param targetKind - The kind of entity the value is bound to.
   * @param entityId - The entity's id.
   * @param options - Optional `readKey` override plus abort/headers.
   * @returns The stored value and its timestamps.
   * @throws {HabboApiError} If the room or variable value is not found (404).
   */
  getVariableValue(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
    entityId: string | number,
    options: WiredKeyOptions = {},
  ): Promise<WiredVariable> {
    return this.http.request<WiredVariable>({
      path: this.valuePath(roomId, scope, variableName, targetKind, entityId),
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Sets a single user- or furni-scoped Wired variable value.
   *
   * `PUT /api/public/rooms/{roomId}/variables/{scope}/{variableName}/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param scope - Whether the variable is user- or furni-scoped.
   * @param variableName - The variable's name.
   * @param targetKind - The kind of entity the value is bound to.
   * @param entityId - The entity's id.
   * @param value - Signed 64-bit integer encoded as a decimal string.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @returns The updated value and its timestamps.
   * @throws {HabboApiError} If the room or variable value is not found (404).
   */
  setVariableValue(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
    entityId: string | number,
    value: string,
    options: WiredKeyOptions = {},
  ): Promise<WiredVariable> {
    return this.http.request<WiredVariable>({
      method: HttpMethod.PUT,
      path: this.valuePath(roomId, scope, variableName, targetKind, entityId),
      body: { value },
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /**
   * Updates a single user- or furni-scoped Wired variable value.
   *
   * `PATCH /api/public/rooms/{roomId}/variables/{scope}/{variableName}/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param scope - Whether the variable is user- or furni-scoped.
   * @param variableName - The variable's name.
   * @param targetKind - The kind of entity the value is bound to.
   * @param entityId - The entity's id.
   * @param value - Signed 64-bit integer encoded as a decimal string.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @returns The updated value and its timestamps.
   * @throws {HabboApiError} If the room or variable value is not found (404).
   */
  updateVariableValue(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
    entityId: string | number,
    value: string,
    options: WiredKeyOptions = {},
  ): Promise<WiredVariable> {
    return this.http.request<WiredVariable>({
      method: HttpMethod.PATCH,
      path: this.valuePath(roomId, scope, variableName, targetKind, entityId),
      body: { value },
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /**
   * Deletes a single stored user- or furni-scoped Wired variable value.
   *
   * `DELETE /api/public/rooms/{roomId}/variables/{scope}/{variableName}/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param scope - Whether the variable is user- or furni-scoped.
   * @param variableName - The variable's name.
   * @param targetKind - The kind of entity the value is bound to.
   * @param entityId - The entity's id.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @throws {HabboApiError} If the room or variable value is not found (404).
   */
  deleteVariableValue(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
    entityId: string | number,
    options: WiredKeyOptions = {},
  ): Promise<void> {
    return this.http.request<void>({
      method: HttpMethod.DELETE,
      path: this.valuePath(roomId, scope, variableName, targetKind, entityId),
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /**
   * Lists stored values of a variable for a target kind, paginated.
   *
   * `GET /api/public/rooms/{roomId}/variables/{scope}/{variableName}/{targetKind}`
   *
   * @param roomId - The room's numeric id.
   * @param scope - Whether the variable is user- or furni-scoped.
   * @param variableName - The variable's name.
   * @param targetKind - The kind of entity to list values for.
   * @param options - Sort (`orderBy`, `orderDir`) and pagination (`page`,
   *   `size`) plus `readKey` override and abort/headers.
   * @returns The requested page of stored values.
   * @throws {HabboApiError} If the room or variable is not found (404).
   */
  listVariableValues(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
    options: WiredListValuesOptions = {},
  ): Promise<WiredPagedVariables> {
    return this.http.request<WiredPagedVariables>({
      path: this.targetKindPath(roomId, scope, variableName, targetKind),
      query: {
        order_by: options.orderBy,
        order_dir: options.orderDir,
        page: options.page,
        size: options.size,
      },
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Counts stored values of a variable for a target kind.
   *
   * `GET /api/public/rooms/{roomId}/variables/{scope}/{variableName}/{targetKind}/count`
   *
   * @param roomId - The room's numeric id.
   * @param scope - Whether the variable is user- or furni-scoped.
   * @param variableName - The variable's name.
   * @param targetKind - The kind of entity to count values for.
   * @param options - Optional `readKey` override plus abort/headers.
   * @returns The stored value count.
   * @throws {HabboApiError} If the room or variable is not found (404).
   */
  countVariableValues(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
    options: WiredKeyOptions = {},
  ): Promise<WiredCount> {
    return this.http.request<WiredCount>({
      path: `${this.targetKindPath(roomId, scope, variableName, targetKind)}/count`,
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Deletes all stored values of multiple variables by name. Variable
   * definitions survive; only their stored values are wiped.
   *
   * `POST /api/public/rooms/{roomId}/variables/bulk-delete`
   *
   * @param roomId - The room's numeric id.
   * @param variableNames - The variable names to clear.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @throws {HabboApiError} If the room is not found (404).
   */
  bulkDeleteVariables(
    roomId: string | number,
    variableNames: string[],
    options: WiredKeyOptions = {},
  ): Promise<void> {
    const body: WiredBulkDelete = { variables: variableNames };
    return this.http.request<void>({
      method: HttpMethod.POST,
      path: `${API}/${encodeURIComponent(String(roomId))}/variables/bulk-delete`,
      body,
      resource: HabboResource.Room,
      resourceId: String(roomId),
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /**
   * Executes up to 50 `GET`/`PUT`/`PATCH`/`DELETE` sub-operations against a
   * single variable in one request.
   *
   * `POST /api/public/rooms/{roomId}/variables/{scope}/{variableName}/batch`
   *
   * @param roomId - The room's numeric id.
   * @param scope - Whether the variable is user- or furni-scoped.
   * @param variableName - The variable's name.
   * @param request - The sub-operations to execute, in order.
   * @param options - Requires both `readKey` and `writeKey` (overrides or
   *   configured defaults) plus abort/headers.
   * @returns The per-operation results, parallel to `request.requests`.
   * @throws {HabboApiError} If the room or variable is not found (404).
   */
  executeVariableBatch(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    request: WiredBatchRequest,
    options: WiredKeyOptions = {},
  ): Promise<WiredBatchResults> {
    return this.http.request<WiredBatchResults>({
      method: HttpMethod.POST,
      path: `${API}/${encodeURIComponent(String(roomId))}/variables/${scope}/${encodeURIComponent(variableName)}/batch`,
      body: request,
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withBothKeys(options),
      signal: options.signal,
    });
  }

  /* ---------------------------- Global variable --------------------------- */

  /**
   * Reads a global room Wired variable.
   *
   * `GET /api/public/rooms/{roomId}/variables/global/{variableName}`
   *
   * @param roomId - The room's numeric id.
   * @param variableName - The variable's name.
   * @param options - Optional `readKey` override plus abort/headers.
   * @returns The stored value and its timestamps.
   * @throws {HabboApiError} If the room or variable is not found (404).
   */
  getGlobalVariable(
    roomId: string | number,
    variableName: string,
    options: WiredKeyOptions = {},
  ): Promise<WiredVariable> {
    return this.http.request<WiredVariable>({
      path: this.globalVariablePath(roomId, variableName),
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Updates a global room Wired variable.
   *
   * `PATCH /api/public/rooms/{roomId}/variables/global/{variableName}`
   *
   * @param roomId - The room's numeric id.
   * @param variableName - The variable's name.
   * @param value - Signed 64-bit integer encoded as a decimal string.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @returns The updated value and its timestamps.
   * @throws {HabboApiError} If the room or variable is not found (404).
   */
  updateGlobalVariable(
    roomId: string | number,
    variableName: string,
    value: string,
    options: WiredKeyOptions = {},
  ): Promise<WiredVariable> {
    return this.http.request<WiredVariable>({
      method: HttpMethod.PATCH,
      path: this.globalVariablePath(roomId, variableName),
      body: { value },
      resource: HabboResource.WiredVariable,
      resourceId: variableName,
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /* ----------------------------- User profiles ----------------------------- */

  /**
   * Reads a user's Wired variables profile by name or unique id.
   *
   * `GET /api/public/rooms/{roomId}/variables_profile/user/users`
   *
   * @param roomId - The room's numeric id.
   * @param options - Either `name` or `uniqueId` to look up, an optional
   *   `readKey` override, and abort/headers.
   * @returns The user's variables profile.
   * @throws {HabboApiError} If the room or user is not found (404).
   */
  getUserVariablesProfileByName(
    roomId: string | number,
    options: WiredUserProfileLookupOptions = {},
  ): Promise<WiredUserProfile> {
    return this.http.request<WiredUserProfile>({
      path: `${API}/${encodeURIComponent(String(roomId))}/variables_profile/user/users`,
      query: { name: options.name, unique_id: options.uniqueId },
      resource: HabboResource.WiredVariablesProfile,
      resourceId: options.name ?? options.uniqueId,
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Reads a user's, pet's, or bot's Wired variables profile.
   *
   * `GET /api/public/rooms/{roomId}/variables_profile/user/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param targetKind - Whether the target is a user, pet, or bot.
   * @param entityId - The entity's id.
   * @param options - Optional `readKey` override plus abort/headers.
   * @returns The entity's variables profile.
   * @throws {HabboApiError} If the room or entity is not found (404).
   */
  getUserVariablesProfile(
    roomId: string | number,
    targetKind: WiredUserTargetKind,
    entityId: string | number,
    options: WiredKeyOptions = {},
  ): Promise<WiredAnyUserProfile> {
    return this.http.request<WiredAnyUserProfile>({
      path: this.userProfilePath(roomId, targetKind, entityId),
      resource: HabboResource.WiredVariablesProfile,
      resourceId: String(entityId),
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Patches a user's, pet's, or bot's Wired variables profile. A `null`
   * value in `patch.variables` deletes that variable's stored value.
   *
   * `PATCH /api/public/rooms/{roomId}/variables_profile/user/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param targetKind - Whether the target is a user, pet, or bot.
   * @param entityId - The entity's id.
   * @param patch - The variable values to set or delete.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @returns The entity's updated variables profile.
   * @throws {HabboApiError} If the room, entity, or variable is not found (404).
   */
  updateUserVariablesProfile(
    roomId: string | number,
    targetKind: WiredUserTargetKind,
    entityId: string | number,
    patch: WiredVariablesPatch,
    options: WiredKeyOptions = {},
  ): Promise<WiredAnyUserProfile> {
    return this.http.request<WiredAnyUserProfile>({
      method: HttpMethod.PATCH,
      path: this.userProfilePath(roomId, targetKind, entityId),
      body: patch,
      resource: HabboResource.WiredVariablesProfile,
      resourceId: String(entityId),
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /**
   * Deletes a user's, pet's, or bot's whole Wired variables profile.
   *
   * `DELETE /api/public/rooms/{roomId}/variables_profile/user/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param targetKind - Whether the target is a user, pet, or bot.
   * @param entityId - The entity's id.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @throws {HabboApiError} If the room, entity, or variable is not found (404).
   */
  deleteUserVariablesProfile(
    roomId: string | number,
    targetKind: WiredUserTargetKind,
    entityId: string | number,
    options: WiredKeyOptions = {},
  ): Promise<void> {
    return this.http.request<void>({
      method: HttpMethod.DELETE,
      path: this.userProfilePath(roomId, targetKind, entityId),
      resource: HabboResource.WiredVariablesProfile,
      resourceId: String(entityId),
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /* ---------------------------- Furni profiles ---------------------------- */

  /**
   * Reads a furni's Wired variables profile.
   *
   * `GET /api/public/rooms/{roomId}/variables_profile/furni/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param targetKind - The furni kind (floor item, wall item, or their BC variants).
   * @param entityId - The furni's id.
   * @param options - Optional `readKey` override plus abort/headers.
   * @returns The furni's variables profile.
   * @throws {HabboApiError} If the room or furni is not found (404).
   */
  getFurniVariablesProfile(
    roomId: string | number,
    targetKind: WiredFurniTargetKind,
    entityId: string | number,
    options: WiredKeyOptions = {},
  ): Promise<WiredAnyFurniProfile> {
    return this.http.request<WiredAnyFurniProfile>({
      path: this.furniProfilePath(roomId, targetKind, entityId),
      resource: HabboResource.WiredVariablesProfile,
      resourceId: String(entityId),
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Patches a furni's Wired variables profile. A `null` value in
   * `patch.variables` deletes that variable's stored value.
   *
   * `PATCH /api/public/rooms/{roomId}/variables_profile/furni/{targetKind}/{entityId}`
   *
   * @param roomId - The room's numeric id.
   * @param targetKind - The furni kind (floor item, wall item, or their BC variants).
   * @param entityId - The furni's id.
   * @param patch - The variable values to set or delete.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @returns The furni's updated variables profile.
   * @throws {HabboApiError} If the room, furni, or variable is not found (404).
   */
  updateFurniVariablesProfile(
    roomId: string | number,
    targetKind: WiredFurniTargetKind,
    entityId: string | number,
    patch: WiredVariablesPatch,
    options: WiredKeyOptions = {},
  ): Promise<WiredAnyFurniProfile> {
    return this.http.request<WiredAnyFurniProfile>({
      method: HttpMethod.PATCH,
      path: this.furniProfilePath(roomId, targetKind, entityId),
      body: patch,
      resource: HabboResource.WiredVariablesProfile,
      resourceId: String(entityId),
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /* ---------------------------- Global profile ----------------------------- */

  /**
   * Reads the room's global Wired variables profile.
   *
   * `GET /api/public/rooms/{roomId}/variables_profile/global`
   *
   * @param roomId - The room's numeric id.
   * @param options - Optional `readKey` override plus abort/headers.
   * @returns The global variables profile.
   * @throws {HabboApiError} If the room is not found (404).
   */
  getGlobalVariablesProfile(
    roomId: string | number,
    options: WiredKeyOptions = {},
  ): Promise<WiredGlobalProfile> {
    return this.http.request<WiredGlobalProfile>({
      path: this.globalProfilePath(roomId),
      resource: HabboResource.Room,
      resourceId: String(roomId),
      headers: this.withReadKey(options),
      signal: options.signal,
    });
  }

  /**
   * Patches the room's global Wired variables profile. Unlike the per-entity
   * profile endpoints, values can't be deleted this way.
   *
   * `PATCH /api/public/rooms/{roomId}/variables_profile/global`
   *
   * @param roomId - The room's numeric id.
   * @param patch - The variable values to set.
   * @param options - Optional `writeKey` override plus abort/headers.
   * @returns The updated global variables profile.
   * @throws {HabboApiError} If the room or variable is not found (404).
   */
  updateGlobalVariablesProfile(
    roomId: string | number,
    patch: WiredGlobalVariablesPatch,
    options: WiredKeyOptions = {},
  ): Promise<WiredGlobalProfile> {
    return this.http.request<WiredGlobalProfile>({
      method: HttpMethod.PATCH,
      path: this.globalProfilePath(roomId),
      body: patch,
      resource: HabboResource.Room,
      resourceId: String(roomId),
      headers: this.withWriteKey(options),
      signal: options.signal,
    });
  }

  /* ------------------------------- helpers -------------------------------- */

  private targetKindPath(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
  ): string {
    return `${API}/${encodeURIComponent(String(roomId))}/variables/${scope}/${encodeURIComponent(variableName)}/${targetKind}`;
  }

  private valuePath(
    roomId: string | number,
    scope: WiredScope,
    variableName: string,
    targetKind: WiredTargetKind,
    entityId: string | number,
  ): string {
    return `${this.targetKindPath(roomId, scope, variableName, targetKind)}/${encodeURIComponent(String(entityId))}`;
  }

  private globalVariablePath(roomId: string | number, variableName: string): string {
    return `${API}/${encodeURIComponent(String(roomId))}/variables/global/${encodeURIComponent(variableName)}`;
  }

  private userProfilePath(
    roomId: string | number,
    targetKind: WiredUserTargetKind,
    entityId: string | number,
  ): string {
    return `${API}/${encodeURIComponent(String(roomId))}/variables_profile/user/${targetKind}/${encodeURIComponent(String(entityId))}`;
  }

  private furniProfilePath(
    roomId: string | number,
    targetKind: WiredFurniTargetKind,
    entityId: string | number,
  ): string {
    return `${API}/${encodeURIComponent(String(roomId))}/variables_profile/furni/${targetKind}/${encodeURIComponent(String(entityId))}`;
  }

  private globalProfilePath(roomId: string | number): string {
    return `${API}/${encodeURIComponent(String(roomId))}/variables_profile/global`;
  }

  /** Merges the resolved `X-Wired-Read-Key` header into the request headers. */
  private withReadKey(options: WiredKeyOptions): Record<string, string> | undefined {
    const key = options.readKey ?? this.http.wiredReadKey;
    if (!key) return options.headers;
    return { 'X-Wired-Read-Key': key, ...options.headers };
  }

  /** Merges the resolved `X-Wired-Write-Key` header into the request headers. */
  private withWriteKey(options: WiredKeyOptions): Record<string, string> | undefined {
    const key = options.writeKey ?? this.http.wiredWriteKey;
    if (!key) return options.headers;
    return { 'X-Wired-Write-Key': key, ...options.headers };
  }

  /** Merges both resolved Wired key headers into the request headers. */
  private withBothKeys(options: WiredKeyOptions): Record<string, string> | undefined {
    const readKey = options.readKey ?? this.http.wiredReadKey;
    const writeKey = options.writeKey ?? this.http.wiredWriteKey;
    if (!readKey && !writeKey) return options.headers;
    return {
      ...(readKey ? { 'X-Wired-Read-Key': readKey } : {}),
      ...(writeKey ? { 'X-Wired-Write-Key': writeKey } : {}),
      ...options.headers,
    };
  }
}
