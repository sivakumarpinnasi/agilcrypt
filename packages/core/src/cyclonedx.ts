import { CryptoFinding, CycloneDxCbom, CycloneDxComponent } from './types.js';

function createUuid(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000000';
}

export function generateCycloneDxCbom(
  findings: CryptoFinding[],
  projectName: string,
  toolVersion = '0.2.0'
): CycloneDxCbom {
  const grouped = new Map<string, CryptoFinding[]>();

  for (const finding of findings) {
    const key = `${finding.assetType}:${finding.name}:${finding.primitive}`;
    const list = grouped.get(key) ?? [];
    list.push(finding);
    grouped.set(key, list);
  }

  const components: CycloneDxComponent[] = [];
  let idx = 1;

  for (const [, group] of grouped) {
    const first = group[0];
    const bomRef = `crypto-${idx++}-${first.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    const occurrences = group.map((item) => ({
      location: item.relativePath,
      line: item.line,
      additionalContext: item.snippet
    }));

    if (first.assetType === 'library') {
      components.push({
        type: 'library',
        'bom-ref': bomRef,
        name: first.name,
        evidence: { occurrences },
        properties: [
          { name: 'cbom:ecosystem', value: first.ecosystem },
          { name: 'cbom:agility', value: first.agility }
        ]
      });
      continue;
    }

    const component: CycloneDxComponent = {
      type: 'cryptographic-asset',
      'bom-ref': bomRef,
      name: first.name,
      evidence: { occurrences },
      cryptoProperties: {
        assetType: first.assetType,
        ...(first.oid ? { oid: first.oid } : {})
      },
      properties: [
        { name: 'cbom:quantumSafety', value: first.quantumSafety },
        { name: 'cbom:agility', value: first.agility },
        { name: 'cbom:severity', value: first.severity },
        ...(first.pqcReplacement
          ? [{ name: 'cbom:pqcReplacement', value: first.pqcReplacement }]
          : [])
      ]
    };

    if (first.assetType === 'algorithm' && component.cryptoProperties) {
      component.cryptoProperties.algorithmProperties = {
        primitive: first.primitive,
        ...(first.keySize ? { parameterSetIdentifier: String(first.keySize) } : {}),
        ...(first.mode ? { mode: first.mode.toLowerCase() } : {}),
        nistQuantumSecurityLevel: first.quantumSafety === 'quantum-safe' ? 1 : 0
      };
    } else if (first.assetType === 'protocol' && component.cryptoProperties) {
      component.cryptoProperties.protocolProperties = {
        type: 'tls',
        version: first.name
      };
    } else if (first.assetType === 'certificate' && component.cryptoProperties) {
      component.cryptoProperties.certificateProperties = {
        subjectName: first.name
      };
    }

    components.push(component);
  }

  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.6',
    serialNumber: `urn:uuid:${createUuid()}`,
    version: 1,
    metadata: {
      timestamp: new Date().toISOString(),
      tools: {
        components: [
          {
            type: 'application',
            name: '@quantumizers/agilcrypt',
            version: toolVersion
          }
        ]
      },
      component: {
        type: 'application',
        name: projectName
      }
    },
    components
  };
}
