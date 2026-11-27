import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WiredVariablesClient } from '../../clients/wired-variables.js';
import {
  HabboHotel,
  HabboResource,
  HttpMethod,
  WiredFurniTargetKind,
  WiredOrderDirection,
  WiredScope,
  WiredTargetKind,
  WiredUserTargetKind,
  WiredVariableOrderBy,
} from '../../enums/index.js';

function makeClient(config: { wiredReadKey?: string; wiredWriteKey?: string } = {}) {
  const client = new WiredVariablesClient({ hotel: HabboHotel.ES, fetch: vi.fn(), ...config });
  const requestSpy = vi.spyOn(client.http, 'request').mockResolvedValue(undefined as never);
  return { client, requestSpy };
}

describe('WiredVariablesClient', () => {
  let client: WiredVariablesClient;
  let requestSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    ({ client, requestSpy } = makeClient());
  });

  // ── room variables ──────────────────────────────────────────────────────
  describe('listRoomVariables', () => {
    it('calls GET /api/public/rooms/{roomId}/variables', async () => {
      await client.listRoomVariables(1);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables',
          resource: HabboResource.Room,
          resourceId: '1',
        }),
      );
    });

    it('encodes special characters in roomId', async () => {
      await client.listRoomVariables('room 1');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ path: '/api/public/rooms/room%201/variables' }),
      );
    });

    // Full withReadKey() branch suite — reused lightly by the other read methods below.
    it('omits the read-key header when none is configured or overridden', async () => {
      await client.listRoomVariables(1);
      const call = requestSpy.mock.calls[0]![0] as { headers?: Record<string, string> };
      expect(call.headers?.['X-Wired-Read-Key']).toBeUndefined();
    });

    it('uses the configured readKey when no override is given', async () => {
      const { client: c, requestSpy: rs } = makeClient({ wiredReadKey: 'cfg-read' });
      await c.listRoomVariables(1);
      expect(rs).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'cfg-read' } }),
      );
    });

    it('uses the per-request readKey override over the configured default', async () => {
      const { client: c, requestSpy: rs } = makeClient({ wiredReadKey: 'cfg-read' });
      await c.listRoomVariables(1, { readKey: 'override-read' });
      expect(rs).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'override-read' } }),
      );
    });

    it('preserves explicit extra headers alongside the injected read key', async () => {
      await client.listRoomVariables(1, { readKey: 'rk', headers: { 'X-Extra': 'yes' } });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk', 'X-Extra': 'yes' } }),
      );
    });
  });

  // ── variable values ──────────────────────────────────────────────────────
  describe('getVariableValue', () => {
    const VALUE_PATH = '/api/public/rooms/1/variables/user/score/users/42';

    it('calls GET .../variables/{scope}/{variableName}/{targetKind}/{entityId}', async () => {
      await client.getVariableValue(1, WiredScope.User, 'score', WiredTargetKind.Users, 42);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: VALUE_PATH,
          resource: HabboResource.WiredVariable,
          resourceId: 'score',
        }),
      );
    });

    it('encodes special characters in variableName and entityId', async () => {
      await client.getVariableValue(1, WiredScope.User, 'my score', WiredTargetKind.Users, 'id 1');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables/user/my%20score/users/id%201',
        }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.getVariableValue(1, WiredScope.User, 'score', WiredTargetKind.Users, 42, {
        readKey: 'rk',
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('setVariableValue', () => {
    const VALUE_PATH = '/api/public/rooms/1/variables/furni/color/furni/7';

    it('calls PUT .../variables/{scope}/{variableName}/{targetKind}/{entityId} with the value body', async () => {
      await client.setVariableValue(1, WiredScope.Furni, 'color', WiredTargetKind.Furni, 7, '-5');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.PUT,
          path: VALUE_PATH,
          body: { value: '-5' },
          resource: HabboResource.WiredVariable,
          resourceId: 'color',
        }),
      );
    });

    // Full withWriteKey() branch suite — reused lightly by the other write methods below.
    it('omits the write-key header when none is configured or overridden', async () => {
      await client.setVariableValue(1, WiredScope.Furni, 'color', WiredTargetKind.Furni, 7, '1');
      const call = requestSpy.mock.calls[0]![0] as { headers?: Record<string, string> };
      expect(call.headers?.['X-Wired-Write-Key']).toBeUndefined();
    });

    it('uses the configured writeKey when no override is given', async () => {
      const { client: c, requestSpy: rs } = makeClient({ wiredWriteKey: 'cfg-write' });
      await c.setVariableValue(1, WiredScope.Furni, 'color', WiredTargetKind.Furni, 7, '1');
      expect(rs).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'cfg-write' } }),
      );
    });

    it('uses the per-request writeKey override over the configured default', async () => {
      const { client: c, requestSpy: rs } = makeClient({ wiredWriteKey: 'cfg-write' });
      await c.setVariableValue(1, WiredScope.Furni, 'color', WiredTargetKind.Furni, 7, '1', {
        writeKey: 'override-write',
      });
      expect(rs).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'override-write' } }),
      );
    });

    it('preserves explicit extra headers alongside the injected write key', async () => {
      await client.setVariableValue(1, WiredScope.Furni, 'color', WiredTargetKind.Furni, 7, '1', {
        writeKey: 'wk',
        headers: { 'X-Extra': 'yes' },
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk', 'X-Extra': 'yes' } }),
      );
    });
  });

  describe('updateVariableValue', () => {
    it('calls PATCH .../variables/{scope}/{variableName}/{targetKind}/{entityId} with the value body', async () => {
      await client.updateVariableValue(1, WiredScope.User, 'score', WiredTargetKind.Pets, 3, '10');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.PATCH,
          path: '/api/public/rooms/1/variables/user/score/pets/3',
          body: { value: '10' },
          resource: HabboResource.WiredVariable,
          resourceId: 'score',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.updateVariableValue(1, WiredScope.User, 'score', WiredTargetKind.Pets, 3, '10', {
        writeKey: 'wk',
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });

  describe('deleteVariableValue', () => {
    it('calls DELETE .../variables/{scope}/{variableName}/{targetKind}/{entityId}', async () => {
      await client.deleteVariableValue(1, WiredScope.Furni, 'color', WiredTargetKind.WallItems, 9);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.DELETE,
          path: '/api/public/rooms/1/variables/furni/color/wall-items/9',
          resource: HabboResource.WiredVariable,
          resourceId: 'color',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.deleteVariableValue(1, WiredScope.Furni, 'color', WiredTargetKind.WallItems, 9, {
        writeKey: 'wk',
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });

  describe('listVariableValues', () => {
    it('calls GET .../variables/{scope}/{variableName}/{targetKind} with no query params by default', async () => {
      await client.listVariableValues(1, WiredScope.User, 'score', WiredTargetKind.Users);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables/user/score/users',
          query: { order_by: undefined, order_dir: undefined, page: undefined, size: undefined },
          resource: HabboResource.WiredVariable,
          resourceId: 'score',
        }),
      );
    });

    it('passes sort and pagination query params', async () => {
      await client.listVariableValues(1, WiredScope.User, 'score', WiredTargetKind.Users, {
        orderBy: WiredVariableOrderBy.UpdateTime,
        orderDir: WiredOrderDirection.Desc,
        page: 2,
        size: 50,
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          query: {
            order_by: WiredVariableOrderBy.UpdateTime,
            order_dir: WiredOrderDirection.Desc,
            page: 2,
            size: 50,
          },
        }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.listVariableValues(1, WiredScope.User, 'score', WiredTargetKind.Users, {
        readKey: 'rk',
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('countVariableValues', () => {
    it('calls GET .../variables/{scope}/{variableName}/{targetKind}/count', async () => {
      await client.countVariableValues(1, WiredScope.Furni, 'color', WiredTargetKind.Furni);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables/furni/color/furni/count',
          resource: HabboResource.WiredVariable,
          resourceId: 'color',
        }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.countVariableValues(1, WiredScope.Furni, 'color', WiredTargetKind.Furni, {
        readKey: 'rk',
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('bulkDeleteVariables', () => {
    it('calls POST /api/public/rooms/{roomId}/variables/bulk-delete with the variable names', async () => {
      await client.bulkDeleteVariables(1, ['score', 'color']);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.POST,
          path: '/api/public/rooms/1/variables/bulk-delete',
          body: { variables: ['score', 'color'] },
          resource: HabboResource.Room,
          resourceId: '1',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.bulkDeleteVariables(1, ['score'], { writeKey: 'wk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });

  describe('executeVariableBatch', () => {
    const request = {
      requests: [
        { method: HttpMethod.GET, path: 'users/1' },
        { method: HttpMethod.PUT, path: 'users/2', body: { value: '1' } },
      ],
    };

    it('calls POST .../variables/{scope}/{variableName}/batch with the batch request body', async () => {
      await client.executeVariableBatch(1, WiredScope.User, 'score', request);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.POST,
          path: '/api/public/rooms/1/variables/user/score/batch',
          body: request,
          resource: HabboResource.WiredVariable,
          resourceId: 'score',
        }),
      );
    });

    it('encodes special characters in roomId and variableName', async () => {
      await client.executeVariableBatch('room 1', WiredScope.User, 'my score', request);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/room%201/variables/user/my%20score/batch',
        }),
      );
    });

    // Full withBothKeys() branch suite.
    it('omits both key headers when neither is configured or overridden', async () => {
      await client.executeVariableBatch(1, WiredScope.User, 'score', request);
      const call = requestSpy.mock.calls[0]![0] as { headers?: Record<string, string> };
      expect(call.headers?.['X-Wired-Read-Key']).toBeUndefined();
      expect(call.headers?.['X-Wired-Write-Key']).toBeUndefined();
    });

    it('includes only the read-key header when only a read key is configured', async () => {
      const { client: c, requestSpy: rs } = makeClient({ wiredReadKey: 'cfg-read' });
      await c.executeVariableBatch(1, WiredScope.User, 'score', request);
      const call = rs.mock.calls[0]![0] as { headers?: Record<string, string> };
      expect(call.headers).toEqual({ 'X-Wired-Read-Key': 'cfg-read' });
    });

    it('includes only the write-key header when only a write key is configured', async () => {
      const { client: c, requestSpy: rs } = makeClient({ wiredWriteKey: 'cfg-write' });
      await c.executeVariableBatch(1, WiredScope.User, 'score', request);
      const call = rs.mock.calls[0]![0] as { headers?: Record<string, string> };
      expect(call.headers).toEqual({ 'X-Wired-Write-Key': 'cfg-write' });
    });

    it('includes both key headers when both are configured', async () => {
      const { client: c, requestSpy: rs } = makeClient({
        wiredReadKey: 'cfg-read',
        wiredWriteKey: 'cfg-write',
      });
      await c.executeVariableBatch(1, WiredScope.User, 'score', request);
      expect(rs).toHaveBeenCalledWith(
        expect.objectContaining({
          headers: { 'X-Wired-Read-Key': 'cfg-read', 'X-Wired-Write-Key': 'cfg-write' },
        }),
      );
    });

    it('uses per-request readKey/writeKey overrides over the configured defaults', async () => {
      const { client: c, requestSpy: rs } = makeClient({
        wiredReadKey: 'cfg-read',
        wiredWriteKey: 'cfg-write',
      });
      await c.executeVariableBatch(1, WiredScope.User, 'score', request, {
        readKey: 'override-read',
        writeKey: 'override-write',
      });
      expect(rs).toHaveBeenCalledWith(
        expect.objectContaining({
          headers: { 'X-Wired-Read-Key': 'override-read', 'X-Wired-Write-Key': 'override-write' },
        }),
      );
    });

    it('preserves explicit extra headers alongside both injected keys', async () => {
      await client.executeVariableBatch(1, WiredScope.User, 'score', request, {
        readKey: 'rk',
        writeKey: 'wk',
        headers: { 'X-Extra': 'yes' },
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          headers: { 'X-Wired-Read-Key': 'rk', 'X-Wired-Write-Key': 'wk', 'X-Extra': 'yes' },
        }),
      );
    });
  });

  // ── global variable ──────────────────────────────────────────────────────
  describe('getGlobalVariable', () => {
    it('calls GET /api/public/rooms/{roomId}/variables/global/{variableName}', async () => {
      await client.getGlobalVariable(1, 'round');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables/global/round',
          resource: HabboResource.WiredVariable,
          resourceId: 'round',
        }),
      );
    });

    it('encodes special characters in variableName', async () => {
      await client.getGlobalVariable(1, 'my round');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ path: '/api/public/rooms/1/variables/global/my%20round' }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.getGlobalVariable(1, 'round', { readKey: 'rk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('updateGlobalVariable', () => {
    it('calls PATCH /api/public/rooms/{roomId}/variables/global/{variableName} with the value body', async () => {
      await client.updateGlobalVariable(1, 'round', '3');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.PATCH,
          path: '/api/public/rooms/1/variables/global/round',
          body: { value: '3' },
          resource: HabboResource.WiredVariable,
          resourceId: 'round',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.updateGlobalVariable(1, 'round', '3', { writeKey: 'wk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });

  // ── user/pet/bot profiles ────────────────────────────────────────────────
  describe('getUserVariablesProfileByName', () => {
    it('calls GET /api/public/rooms/{roomId}/variables_profile/user/users with no query params by default', async () => {
      await client.getUserVariablesProfileByName(1);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables_profile/user/users',
          query: { name: undefined, unique_id: undefined },
          resource: HabboResource.WiredVariablesProfile,
          resourceId: undefined,
        }),
      );
    });

    it('looks up by name and uses it as the resourceId', async () => {
      await client.getUserVariablesProfileByName(1, { name: 'Alice' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          query: { name: 'Alice', unique_id: undefined },
          resourceId: 'Alice',
        }),
      );
    });

    it('looks up by uniqueId and uses it as the resourceId', async () => {
      await client.getUserVariablesProfileByName(1, { uniqueId: 'hhes-abc' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          query: { name: undefined, unique_id: 'hhes-abc' },
          resourceId: 'hhes-abc',
        }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.getUserVariablesProfileByName(1, { name: 'Alice', readKey: 'rk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('getUserVariablesProfile', () => {
    it('calls GET .../variables_profile/user/{targetKind}/{entityId}', async () => {
      await client.getUserVariablesProfile(1, WiredUserTargetKind.Pets, 5);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables_profile/user/pets/5',
          resource: HabboResource.WiredVariablesProfile,
          resourceId: '5',
        }),
      );
    });

    it('encodes special characters in entityId', async () => {
      await client.getUserVariablesProfile(1, WiredUserTargetKind.Users, 'id 1');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ path: '/api/public/rooms/1/variables_profile/user/users/id%201' }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.getUserVariablesProfile(1, WiredUserTargetKind.Pets, 5, { readKey: 'rk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('updateUserVariablesProfile', () => {
    it('calls PATCH .../variables_profile/user/{targetKind}/{entityId} with the patch body', async () => {
      const patch = { variables: { score: '10', color: null } };
      await client.updateUserVariablesProfile(1, WiredUserTargetKind.Bots, 6, patch);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.PATCH,
          path: '/api/public/rooms/1/variables_profile/user/bots/6',
          body: patch,
          resource: HabboResource.WiredVariablesProfile,
          resourceId: '6',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.updateUserVariablesProfile(1, WiredUserTargetKind.Bots, 6, { variables: {} }, {
        writeKey: 'wk',
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });

  describe('deleteUserVariablesProfile', () => {
    it('calls DELETE .../variables_profile/user/{targetKind}/{entityId}', async () => {
      await client.deleteUserVariablesProfile(1, WiredUserTargetKind.Users, 8);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.DELETE,
          path: '/api/public/rooms/1/variables_profile/user/users/8',
          resource: HabboResource.WiredVariablesProfile,
          resourceId: '8',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.deleteUserVariablesProfile(1, WiredUserTargetKind.Users, 8, { writeKey: 'wk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });

  // ── furni profiles ───────────────────────────────────────────────────────
  describe('getFurniVariablesProfile', () => {
    it('calls GET .../variables_profile/furni/{targetKind}/{entityId}', async () => {
      await client.getFurniVariablesProfile(1, WiredFurniTargetKind.WallItemsBc, 11);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables_profile/furni/wall-items-bc/11',
          resource: HabboResource.WiredVariablesProfile,
          resourceId: '11',
        }),
      );
    });

    it('encodes special characters in entityId', async () => {
      await client.getFurniVariablesProfile(1, WiredFurniTargetKind.Furni, 'id 1');
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables_profile/furni/furni/id%201',
        }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.getFurniVariablesProfile(1, WiredFurniTargetKind.Furni, 11, { readKey: 'rk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('updateFurniVariablesProfile', () => {
    it('calls PATCH .../variables_profile/furni/{targetKind}/{entityId} with the patch body', async () => {
      const patch = { variables: { color: '2' } };
      await client.updateFurniVariablesProfile(1, WiredFurniTargetKind.FurniBc, 12, patch);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.PATCH,
          path: '/api/public/rooms/1/variables_profile/furni/furni-bc/12',
          body: patch,
          resource: HabboResource.WiredVariablesProfile,
          resourceId: '12',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.updateFurniVariablesProfile(1, WiredFurniTargetKind.FurniBc, 12, { variables: {} }, {
        writeKey: 'wk',
      });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });

  // ── global profile ───────────────────────────────────────────────────────
  describe('getGlobalVariablesProfile', () => {
    it('calls GET /api/public/rooms/{roomId}/variables_profile/global', async () => {
      await client.getGlobalVariablesProfile(1);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/public/rooms/1/variables_profile/global',
          resource: HabboResource.Room,
          resourceId: '1',
        }),
      );
    });

    it('uses the readKey override when calling', async () => {
      await client.getGlobalVariablesProfile(1, { readKey: 'rk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Read-Key': 'rk' } }),
      );
    });
  });

  describe('updateGlobalVariablesProfile', () => {
    it('calls PATCH /api/public/rooms/{roomId}/variables_profile/global with the patch body', async () => {
      const patch = { variables: { round: '4' } };
      await client.updateGlobalVariablesProfile(1, patch);
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: HttpMethod.PATCH,
          path: '/api/public/rooms/1/variables_profile/global',
          body: patch,
          resource: HabboResource.Room,
          resourceId: '1',
        }),
      );
    });

    it('uses the writeKey override when calling', async () => {
      await client.updateGlobalVariablesProfile(1, { variables: {} }, { writeKey: 'wk' });
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ headers: { 'X-Wired-Write-Key': 'wk' } }),
      );
    });
  });
});
