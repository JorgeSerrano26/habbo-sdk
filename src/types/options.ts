/**
 * Per-request option types accepted by the client methods.
 */

import type { WiredOrderDirection, WiredVariableOrderBy } from '../enums/index.js';

/** Per-request options that can be passed to any endpoint method. */
export interface RequestOptions {
  /** An `AbortSignal` to cancel the request. */
  signal?: AbortSignal;
  /** Additional headers for this single request. */
  headers?: Record<string, string>;
}

/** Options for endpoints that support conditional `If-None-Match` requests. */
export interface ConditionalRequestOptions extends RequestOptions {
  /** Value for the `If-None-Match` header (an ETag). */
  ifNoneMatch?: string;
}

/** Pagination / time-window options for Origins match listings. */
export interface MatchListOptions extends RequestOptions {
  /** Number of items to skip before collecting the result set. */
  offset?: number;
  /** Number of items to return. */
  limit?: number;
  /** Only include matches starting after this time (`YYYY-MM-DD HH:mm:ss.SSS`). */
  startTime?: string;
  /** Only include matches ending before this time (`YYYY-MM-DD HH:mm:ss.SSS`). */
  endTime?: string;
}

/** Options for Origins fishing-derby listings. */
export interface DerbyListOptions extends MatchListOptions {
  /** Override the configured API key for this request. */
  apiKey?: string;
}

/** Options carrying an optional per-request API key. */
export interface ApiKeyOptions extends RequestOptions {
  /** Override the configured API key for this request. */
  apiKey?: string;
}

/** Options for the skills leaderboard. */
export interface SkillsLeaderboardOptions extends RequestOptions {
  /** Page number to retrieve. */
  page?: number;
}

/** Options carrying optional per-request Wired Variables API key overrides. */
export interface WiredKeyOptions extends RequestOptions {
  /** Override the configured `X-Wired-Read-Key` for this request. */
  readKey?: string;
  /** Override the configured `X-Wired-Write-Key` for this request. */
  writeKey?: string;
}

/** Options for listing stored Wired variable values. */
export interface WiredListValuesOptions extends WiredKeyOptions {
  /** Field to sort by. */
  orderBy?: WiredVariableOrderBy;
  /** Sort direction. */
  orderDir?: WiredOrderDirection;
  /** Page number to retrieve. */
  page?: number;
  /** Page size. */
  size?: number;
}

/** Options for looking up a user's Wired variables profile by name or unique id. */
export interface WiredUserProfileLookupOptions extends WiredKeyOptions {
  /** The Habbo username to look up. */
  name?: string;
  /** The user's unique id (`hhxx-...`). */
  uniqueId?: string;
}
