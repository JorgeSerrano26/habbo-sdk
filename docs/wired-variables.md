# Wired Variables — `WiredVariablesClient`

The room **Wired Variables** API. Access via `sdk.wired` or
`new WiredVariablesClient(config)`. Every method maps to one endpoint under
`/api/public/rooms/{roomId}/variables*` and accepts an optional trailing
[options object](README.md#conventions).

See the [official API docs](https://www.habbo.com/api/public/api-docs/#/) and
the [Wired Variables Explorer](https://wired.habbo.com/variables-explorer/).

```ts
import { WiredScope, WiredTargetKind } from '@jorgeserrano26/habbo-sdk';

const sdk = new HabboSDK({ hotel: HabboHotel.COM, wiredReadKey: 'my-read-key', wiredWriteKey: 'my-write-key' });
const score = await sdk.wired.getVariableValue(roomId, WiredScope.User, 'score', WiredTargetKind.Users, userId);
```

## Authentication

Every read endpoint requires an `X-Wired-Read-Key` header; every write
endpoint requires an `X-Wired-Write-Key` (the batch endpoint requires both).
Set them once in `config.wiredReadKey` / `config.wiredWriteKey`, or override
per call via `options.readKey` / `options.writeKey`:

```ts
const sdk = new HabboSDK({ wiredReadKey: 'read-key', wiredWriteKey: 'write-key' });
// or override per request:
await sdk.wired.getGlobalVariable(roomId, 'score', { readKey: 'other-key' });
```

## Value encoding

Every variable `value` is a **signed 64-bit integer encoded as a decimal
string** (e.g. `"-42"`), to avoid precision loss — never a JSON number,
in requests or responses.

## Room variables

| Method | Endpoint | Returns |
|--------|----------|---------|
| `listRoomVariables(roomId, options?)` | `GET /api/public/rooms/{roomId}/variables` | `WiredRoomVariables` — names grouped by scope. |

## Variable values

| Method | Endpoint | Returns |
|--------|----------|---------|
| `getVariableValue(roomId, scope, variableName, targetKind, entityId, options?)` | `GET .../variables/{scope}/{variableName}/{targetKind}/{entityId}` | `WiredVariable` |
| `setVariableValue(roomId, scope, variableName, targetKind, entityId, value, options?)` | `PUT .../variables/{scope}/{variableName}/{targetKind}/{entityId}` | `WiredVariable` |
| `updateVariableValue(roomId, scope, variableName, targetKind, entityId, value, options?)` | `PATCH .../variables/{scope}/{variableName}/{targetKind}/{entityId}` | `WiredVariable` |
| `deleteVariableValue(roomId, scope, variableName, targetKind, entityId, options?)` | `DELETE .../variables/{scope}/{variableName}/{targetKind}/{entityId}` | `void` |
| `listVariableValues(roomId, scope, variableName, targetKind, options?)` | `GET .../variables/{scope}/{variableName}/{targetKind}` | `WiredPagedVariables` |
| `countVariableValues(roomId, scope, variableName, targetKind, options?)` | `GET .../variables/{scope}/{variableName}/{targetKind}/count` | `WiredCount` |
| `bulkDeleteVariables(roomId, variableNames, options?)` | `POST .../variables/bulk-delete` | `void` |
| `executeVariableBatch(roomId, scope, variableName, request, options?)` | `POST .../variables/{scope}/{variableName}/batch` | `WiredBatchResults` |

`scope` is a `WiredScope` (`User` \| `Furni`). `targetKind` is a
`WiredTargetKind`: `Users`/`Pets`/`Bots` under `WiredScope.User`,
`Furni`/`FurniBc`/`WallItems`/`WallItemsBc` under `WiredScope.Furni`.

`listVariableValues` options (`WiredListValuesOptions`) add `orderBy`
(`WiredVariableOrderBy`), `orderDir` (`WiredOrderDirection`), `page`, `size`.

`executeVariableBatch` runs up to 50 `GET`/`PUT`/`PATCH`/`DELETE`
sub-operations against a single variable in one request, and needs **both**
`readKey` and `writeKey`:

```ts
import { HttpMethod, WiredScope } from '@jorgeserrano26/habbo-sdk';

const { results } = await sdk.wired.executeVariableBatch(roomId, WiredScope.User, 'score', {
  requests: [
    { op_id: 'a', method: HttpMethod.GET, path: 'users/1' },
    { op_id: 'b', method: HttpMethod.PUT, path: 'users/2', body: { value: '10' } },
  ],
});
```

## Global variable

| Method | Endpoint | Returns |
|--------|----------|---------|
| `getGlobalVariable(roomId, variableName, options?)` | `GET .../variables/global/{variableName}` | `WiredVariable` |
| `updateGlobalVariable(roomId, variableName, value, options?)` | `PATCH .../variables/global/{variableName}` | `WiredVariable` |

There's no `PUT` or `DELETE` in the global namespace — only read and update.

## Variables profiles

A profile bundles every variable configured for one entity (or the room's
global scope) into a single map.

| Method | Endpoint | Returns |
|--------|----------|---------|
| `getUserVariablesProfileByName(roomId, options?)` | `GET .../variables_profile/user/users` | `WiredUserProfile` |
| `getUserVariablesProfile(roomId, targetKind, entityId, options?)` | `GET .../variables_profile/user/{targetKind}/{entityId}` | `WiredAnyUserProfile` |
| `updateUserVariablesProfile(roomId, targetKind, entityId, patch, options?)` | `PATCH .../variables_profile/user/{targetKind}/{entityId}` | `WiredAnyUserProfile` |
| `deleteUserVariablesProfile(roomId, targetKind, entityId, options?)` | `DELETE .../variables_profile/user/{targetKind}/{entityId}` | `void` |
| `getFurniVariablesProfile(roomId, targetKind, entityId, options?)` | `GET .../variables_profile/furni/{targetKind}/{entityId}` | `WiredAnyFurniProfile` |
| `updateFurniVariablesProfile(roomId, targetKind, entityId, patch, options?)` | `PATCH .../variables_profile/furni/{targetKind}/{entityId}` | `WiredAnyFurniProfile` |
| `getGlobalVariablesProfile(roomId, options?)` | `GET .../variables_profile/global` | `WiredGlobalProfile` |
| `updateGlobalVariablesProfile(roomId, patch, options?)` | `PATCH .../variables_profile/global` | `WiredGlobalProfile` |

- `getUserVariablesProfileByName` looks up by `options.name` or
  `options.uniqueId` (`WiredUserProfileLookupOptions`).
- User-profile `targetKind` is a `WiredUserTargetKind` (`Users`/`Pets`/`Bots`);
  furni-profile `targetKind` is a `WiredFurniTargetKind`
  (`Furni`/`FurniBc`/`WallItems`/`WallItemsBc`).
- `updateUserVariablesProfile`/`updateFurniVariablesProfile` take a
  `WiredVariablesPatch`: `{ variables: { [name]: string | null } }` — `null`
  deletes that variable's stored value.
- `updateGlobalVariablesProfile` takes a `WiredGlobalVariablesPatch`:
  `{ variables: { [name]: string } }` — values can't be deleted this way.
- There's no `DELETE` for the furni or global profile — only per-user/pet/bot
  profiles can be deleted wholesale.

```ts
import { WiredUserTargetKind } from '@jorgeserrano26/habbo-sdk';

const profile = await sdk.wired.getUserVariablesProfile(roomId, WiredUserTargetKind.Users, userId);
await sdk.wired.updateUserVariablesProfile(roomId, WiredUserTargetKind.Users, userId, {
  variables: { score: '10', streak: null }, // sets `score`, deletes `streak`
});
```

---

See [errors](errors.md) for exceptions (`WiredVariableNotFoundError`,
`WiredVariablesProfileNotFoundError`, `RoomNotFoundError`).
