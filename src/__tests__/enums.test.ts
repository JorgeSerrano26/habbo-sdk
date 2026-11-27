import { describe, it, expect } from 'vitest';
import {
  FigureGender,
  FigurePartType,
  GameDataType,
  HabboHotel,
  HabboResource,
  HttpMethod,
  SkillType,
  WiredFurniTargetKind,
  WiredOrderDirection,
  WiredScope,
  WiredTargetKind,
  WiredUserTargetKind,
  WiredVariableOrderBy,
} from '../enums/index.js';

describe('HabboHotel', () => {
  it('has the correct domain suffix values', () => {
    expect(HabboHotel.COM).toBe('com');
    expect(HabboHotel.BR).toBe('com.br');
    expect(HabboHotel.DE).toBe('de');
    expect(HabboHotel.ES).toBe('es');
    expect(HabboHotel.FI).toBe('fi');
    expect(HabboHotel.FR).toBe('fr');
    expect(HabboHotel.IT).toBe('it');
    expect(HabboHotel.NL).toBe('nl');
    expect(HabboHotel.TR).toBe('com.tr');
  });
});

describe('SkillType', () => {
  it('has the correct API string values', () => {
    expect(SkillType.Fishing).toBe('FISHING');
  });
});

describe('GameDataType', () => {
  it('has the correct path segment values', () => {
    expect(GameDataType.FigureData).toBe('figuredata');
    expect(GameDataType.ProductData).toBe('productdata');
    expect(GameDataType.FurniDataXml).toBe('furnidata_xml');
    expect(GameDataType.ExternalVariables).toBe('external_variables');
  });
});

describe('HttpMethod', () => {
  it('has the correct HTTP verb values', () => {
    expect(HttpMethod.GET).toBe('GET');
    expect(HttpMethod.POST).toBe('POST');
    expect(HttpMethod.PUT).toBe('PUT');
    expect(HttpMethod.PATCH).toBe('PATCH');
    expect(HttpMethod.DELETE).toBe('DELETE');
  });
});

describe('FigureGender', () => {
  it('has correct string values', () => {
    expect(FigureGender.Male).toBe('M');
    expect(FigureGender.Female).toBe('F');
    expect(FigureGender.Unisex).toBe('U');
  });
});

describe('FigurePartType', () => {
  it('has correct string values for key part types', () => {
    expect(FigurePartType.Hair).toBe('hr');
    expect(FigurePartType.HairBelow).toBe('hrb');
    expect(FigurePartType.Head).toBe('hd');
    expect(FigurePartType.Chest).toBe('ch');
    expect(FigurePartType.Legs).toBe('lg');
    expect(FigurePartType.Shoes).toBe('sh');
    expect(FigurePartType.Hat).toBe('ha');
    expect(FigurePartType.HeadAccessory).toBe('he');
    expect(FigurePartType.EarAccessory).toBe('ea');
    expect(FigurePartType.Eyes).toBe('ey');
    expect(FigurePartType.FaceAccessory).toBe('fa');
    expect(FigurePartType.Face).toBe('fc');
    expect(FigurePartType.ChestAccessory).toBe('ca');
    expect(FigurePartType.Coat).toBe('cc');
    expect(FigurePartType.ChestPrint).toBe('cp');
    expect(FigurePartType.WaistAccessory).toBe('wa');
    expect(FigurePartType.Body).toBe('bd');
    expect(FigurePartType.LeftHandItem).toBe('lc');
  });
});

describe('HabboResource', () => {
  it('has the correct resource name values', () => {
    expect(HabboResource.User).toBe('user');
    expect(HabboResource.Group).toBe('group');
    expect(HabboResource.Room).toBe('room');
    expect(HabboResource.Badge).toBe('badge');
    expect(HabboResource.Achievement).toBe('achievement');
    expect(HabboResource.Match).toBe('match');
    expect(HabboResource.Derby).toBe('derby');
    expect(HabboResource.Player).toBe('player');
    expect(HabboResource.WiredVariable).toBe('wired-variable');
    expect(HabboResource.WiredVariablesProfile).toBe('wired-variables-profile');
  });
});

describe('Wired Variables enums', () => {
  it('WiredScope has the correct values', () => {
    expect(WiredScope.User).toBe('user');
    expect(WiredScope.Furni).toBe('furni');
  });

  it('WiredTargetKind has the correct values', () => {
    expect(WiredTargetKind.Users).toBe('users');
    expect(WiredTargetKind.Pets).toBe('pets');
    expect(WiredTargetKind.Bots).toBe('bots');
    expect(WiredTargetKind.Furni).toBe('furni');
    expect(WiredTargetKind.FurniBc).toBe('furni-bc');
    expect(WiredTargetKind.WallItems).toBe('wall-items');
    expect(WiredTargetKind.WallItemsBc).toBe('wall-items-bc');
  });

  it('WiredUserTargetKind has the correct values', () => {
    expect(WiredUserTargetKind.Users).toBe('users');
    expect(WiredUserTargetKind.Pets).toBe('pets');
    expect(WiredUserTargetKind.Bots).toBe('bots');
  });

  it('WiredFurniTargetKind has the correct values', () => {
    expect(WiredFurniTargetKind.Furni).toBe('furni');
    expect(WiredFurniTargetKind.FurniBc).toBe('furni-bc');
    expect(WiredFurniTargetKind.WallItems).toBe('wall-items');
    expect(WiredFurniTargetKind.WallItemsBc).toBe('wall-items-bc');
  });

  it('WiredVariableOrderBy has the correct values', () => {
    expect(WiredVariableOrderBy.Value).toBe('value');
    expect(WiredVariableOrderBy.CreationTime).toBe('creation_time');
    expect(WiredVariableOrderBy.UpdateTime).toBe('update_time');
  });

  it('WiredOrderDirection has the correct values', () => {
    expect(WiredOrderDirection.Asc).toBe('asc');
    expect(WiredOrderDirection.Desc).toBe('desc');
  });
});
