from dataclasses import dataclass, field, asdict
from typing import Any, Callable, Dict, List, Optional, Pattern, Union


@dataclass
class CryptoRule:
    id: str
    name: str
    description: str
    ecosystem: str
    extensions: List[str]
    pattern: Pattern[str]
    asset_type: str
    primitive: str
    algorithm_name: Union[str, Callable[[Any], str]]
    quantum_safety: str
    agility: str
    severity: str
    recommendation: str
    pqc_replacement: Optional[str] = None
    file_names: Optional[List[str]] = None
    key_size: Optional[Callable[[Any], Optional[int]]] = None


@dataclass
class CryptoFinding:
    id: str
    rule_id: str
    file_path: str
    relative_path: str
    line: int
    column: int
    snippet: str
    ecosystem: str
    asset_type: str
    primitive: str
    name: str
    quantum_safety: str
    agility: str
    severity: str
    recommendation: str
    key_size: Optional[int] = None
    pqc_replacement: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class AgilityRecommendation:
    priority: str
    title: str
    description: str
    affected_files: int
    pqc_target: Optional[str] = None


@dataclass
class AgilityReport:
    score: int
    grade: str
    total_assets: int
    quantum_breakdown: Dict[str, int]
    agility_breakdown: Dict[str, int]
    severity_breakdown: Dict[str, int]
    pqc_readiness_percent: int
    hardcoded_percent: int
    recommendations: List[AgilityRecommendation] = field(default_factory=list)


@dataclass
class ScanResult:
    target_path: str
    project_name: str
    scanned_files: int
    skipped_files: int
    duration_ms: int
    findings: List[CryptoFinding]
    agility_report: AgilityReport
    cbom: Dict[str, Any]
