import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GeneratePackageXmlServices } from './generate-package-xml.services.js';

const service = new GeneratePackageXmlServices();

describe('GeneratePackageXmlServices', () => {
  it('deduplicates members inside the same metadata type', async () => {
    const xml = await service.generatePackageXml([
      { type: 'ApexClass', member: 'MyClass' },
      { type: 'ApexClass', member: 'MyClass' },
      { type: 'ApexClass', fullName: 'MyClass' },
    ]);

    const matches = xml.match(/<members>MyClass<\/members>/g) || [];
    assert.equal(matches.length, 1);
  });

  it('sorts metadata types and members alphabetically', async () => {
    const xml = await service.generatePackageXml([
      { type: 'ZType', member: 'Zulu' },
      { type: 'AType', member: 'Bravo' },
      { type: 'AType', member: 'Alpha' },
    ]);

    const idxAType = xml.indexOf('<name>AType</name>');
    const idxZType = xml.indexOf('<name>ZType</name>');
    const idxAlpha = xml.indexOf('<members>Alpha</members>');
    const idxBravo = xml.indexOf('<members>Bravo</members>');

    assert.ok(idxAType > -1 && idxZType > -1 && idxAType < idxZType);
    assert.ok(idxAlpha > -1 && idxBravo > -1 && idxAlpha < idxBravo);
  });

  it('supports multiple types and member aliases', async () => {
    const xml = await service.generatePackageXml([
      { type: 'ApexClass', apiName: 'FromApiName' },
      { type: 'CustomObject', fullName: 'MyObject__c' },
      { type: 'Profile', member: 'Admin' },
    ]);

    assert.match(xml, /<name>ApexClass<\/name>/);
    assert.match(xml, /<members>FromApiName<\/members>/);
    assert.match(xml, /<name>CustomObject<\/name>/);
    assert.match(xml, /<members>MyObject__c<\/members>/);
    assert.match(xml, /<name>Profile<\/name>/);
    assert.match(xml, /<members>Admin<\/members>/);
  });
});
