import { CryptoFinding, Severity } from './types.js';

export interface SarifReport {
  $schema: string;
  version: '2.1.0';
  runs: Array<{
    tool: {
      driver: {
        name: string;
        version: string;
        informationUri: string;
        rules: Array<{
          id: string;
          name: string;
          shortDescription: { text: string };
          help: { text: string };
        }>;
      };
    };
    results: Array<{
      ruleId: string;
      level: 'error' | 'warning' | 'note';
      message: { text: string };
      locations: Array<{
        physicalLocation: {
          artifactLocation: { uri: string };
          region: { startLine: number; startColumn: number };
        };
      }>;
      properties: {
        quantumSafety: string;
        agility: string;
        pqcReplacement?: string;
      };
    }>;
  }>;
}

function mapSeverityToSarifLevel(severity: Severity): 'error' | 'warning' | 'note' {
  if (severity === 'critical' || severity === 'high') return 'error';
  if (severity === 'medium') return 'warning';
  return 'note';
}

export function generateSarifReport(
  findings: CryptoFinding[],
  toolVersion = '0.2.0'
): SarifReport {
  const rulesMap = new Map<
    string,
    { id: string; name: string; shortDescription: { text: string }; help: { text: string } }
  >();

  for (const f of findings) {
    if (!rulesMap.has(f.ruleId)) {
      rulesMap.set(f.ruleId, {
        id: f.ruleId,
        name: f.name,
        shortDescription: { text: `${f.name} (${f.quantumSafety}, ${f.agility})` },
        help: {
          text: f.pqcReplacement
            ? `${f.recommendation} Recommended target: ${f.pqcReplacement}.`
            : f.recommendation
        }
      });
    }
  }

  return {
    $schema: 'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'AGILCRYPT',
            version: toolVersion,
            informationUri: 'https://github.com/sivakumarpinnasi/agilcrypt',
            rules: Array.from(rulesMap.values())
          }
        },
        results: findings.map((f) => ({
          ruleId: f.ruleId,
          level: mapSeverityToSarifLevel(f.severity),
          message: {
            text: `${f.name} [${f.quantumSafety} / ${f.agility}]: ${f.recommendation}`
          },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: f.relativePath },
                region: { startLine: f.line, startColumn: f.column }
              }
            }
          ],
          properties: {
            quantumSafety: f.quantumSafety,
            agility: f.agility,
            ...(f.pqcReplacement ? { pqcReplacement: f.pqcReplacement } : {})
          }
        }))
      }
    ]
  };
}
