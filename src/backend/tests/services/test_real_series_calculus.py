"""Pruebas del operador numérico: contratos estrictos y fail-closed."""
import math

import pytest
from pydantic import ValidationError

from services.real_series_calculus import (
    ALLOWED_ESTADOS,
    ALLOWED_LAYERS,
    CALCULUS_VERSION,
    MAX_SAMPLES,
    CalculusRequest,
    RealSeriesCalculusError,
    analyze_payload,
    analyze_series,
    bounded_analysis,
)


def payload(time, values, **overrides):
    data = {
        "series": {
            "time": time,
            "values": values,
            "estado": "REAL-LOCAL",
            "layer": "C0",
            "sourceKind": "envelope",
            "sourceLabel": "fixture-C0",
        },
        "options": {"minSamples": 3},
        "order": 1,
        "method": "auto",
    }
    data.update(overrides)
    return data


def sine_payload(n=629, h=0.01):  # un período completo
    time = [i * h for i in range(n)]
    return payload(time, [math.sin(t) for t in time])


def test_schema_is_strict_and_rejects_fabricated_numbers():
    with pytest.raises(ValidationError):
        CalculusRequest.model_validate(payload([0, 1, 2], [1, 2, 3], campo_extra=1))
    with pytest.raises(ValidationError):
        CalculusRequest.model_validate(payload([0, 1, 2], [1, "2", 3]))
    with pytest.raises(ValidationError):
        CalculusRequest.model_validate(payload([0, 1, 2], [1, float("nan"), 3]))
    with pytest.raises(ValidationError):
        CalculusRequest.model_validate(payload([0, 1, 2], [1, 2]))
    with pytest.raises(ValidationError):
        CalculusRequest.model_validate(payload([0, 1, 2], [1, 2, 3], method="newton"))
    with pytest.raises(ValidationError):
        CalculusRequest.model_validate(payload([0, 1, 2], [1, 2, 3], order=3))


def test_full_calculus_inherits_provenance_and_computes_real_numbers():
    bounded = analyze_payload(sine_payload())
    assert bounded["ok"] is True
    assert bounded["version"] == CALCULUS_VERSION
    assert bounded["provenance"]["estado"] == "REAL-LOCAL"
    assert bounded["provenance"]["layer"] == "C0"
    assert bounded["provenance"]["inheritsState"] is True
    assert bounded["differential"]["criticalCount"] >= 1
    assert bounded["integral"]["method"] == "simpson-compuesto"
    assert bounded["integral"]["normL2"] > 0
    assert bounded["vector"]["maxMagnitude"] > 0
    assert bounded["diagnostics"]["outputCount"] == 629
    assert "d1" not in bounded["differential"]
    assert "cumulative" not in bounded["integral"]
    assert "phaseVectors" not in bounded["vector"]

    full = analyze_series(CalculusRequest.model_validate(sine_payload()))
    assert full.differential.method == "lagrange-3-point-finite-differences"
    assert abs(full.differential.d1[100] - math.cos(1.0)) < 1e-4
    assert abs(full.differential.d2[100] + math.sin(1.0)) < 1e-4
    assert abs(full.integral.defined) < 1e-5  # error O(h⁴) de Simpson compuesto
    assert len(full.integral.cumulative) == 629
    assert len(full.vector.phaseVectors) == 629
    assert bounded_analysis(full)["summary"] == full.summary.model_dump()


def test_sim_is_never_promoted_and_unknown_states_degrade():
    sim = analyze_payload({
        "series": {**sine_payload()["series"], "estado": "SIM", "layer": "rules-v0"}
    })
    assert sim["provenance"]["estado"] == "SIM"
    assert sim["provenance"]["layer"] == "rules-v0"
    assert sim["provenance"]["degraded"] is False

    # REAL es canónico: NO degrada a NO_DATA aunque el layer sea inválido.
    real = analyze_payload({
        "series": {**sine_payload()["series"], "estado": "REAL", "layer": "C9"}
    })
    assert real["provenance"]["estado"] == "REAL"
    assert real["provenance"]["layer"] == "HUERFANO"
    assert real["provenance"]["degraded"] is True
    assert "LAYER_NO_CANONICO" in real["provenance"]["degradationCodes"]

    unknown = analyze_payload({
        "series": {**sine_payload()["series"], "estado": "NO_DATA", "layer": "rules-v0"}
    })
    assert unknown["provenance"]["estado"] == "HUERFANO"
    assert "ESTADO_NO_CANONICO" in unknown["provenance"]["degradationCodes"]

    assert "LOCAL" not in ALLOWED_ESTADOS
    assert "LOCAL" not in ALLOWED_LAYERS


def test_local_is_only_clase_senal():
    result = analyze_payload({
        "series": {
            **sine_payload()["series"],
            "estado": "LOCAL", "layer": "LOCAL", "claseSenal": "LOCAL",
        }
    })
    prov = result["provenance"]
    assert prov["estado"] == "HUERFANO"
    assert prov["layer"] == "HUERFANO"
    assert prov["claseSenal"] == "LOCAL"
    assert prov["degradationCodes"] == ["ESTADO_NO_CANONICO", "LAYER_NO_CANONICO"]


def test_max_samples_is_fail_closed():
    time = [i * 0.001 for i in range(MAX_SAMPLES + 1)]
    with pytest.raises(RealSeriesCalculusError) as exc:
        analyze_payload(payload(time, [math.sin(t) for t in time]))
    assert exc.value.code == "TOO_MANY_SAMPLES"


def test_gaps_and_outliers_are_declared_not_silently_fixed():
    time = [i * 0.01 for i in range(8)]
    values = [0, 0.1, None, -0.1, None, 0.05, -0.05, 50]
    result = analyze_payload(payload(time, values))
    diag = result["diagnostics"]
    assert diag["droppedNonFinite"] == 2
    assert diag["interpolatedGaps"] == 2
    assert diag["clippedOutliers"] == 1
    full = analyze_series(CalculusRequest.model_validate(payload(time, values)))
    assert all(math.isfinite(v) for v in full.differential.d1)


@pytest.mark.parametrize(
    "time, values, options, code",
    [
        ([0, 1, 1, 2], [1, 2, 3, 4], {}, "NON_MONOTONIC_TIME"),
        ([0, 1, 2, 100], [1, 2, 3, 4], {}, "GAP_TOO_LARGE"),
        ([0, 1, 2, 3], [None, None, None, None], {}, "TOO_FEW_AFTER_CLEAN"),
        ([0, 1, 2], [1, 2, 3], {"minSamples": 5}, "TOO_SHORT"),
    ],
)
def test_fail_closed_with_codes(time, values, options, code):
    request = CalculusRequest.model_validate(payload(time, values, options=options))
    with pytest.raises(RealSeriesCalculusError) as exc:
        analyze_series(request)
    assert exc.value.code == code


def test_irregular_grid_derivative_is_exact_for_a_line():
    time = [0, 0.1, 0.35, 0.4, 0.9]
    data = payload(time, [2 * t + 1 for t in time])
    result = analyze_payload(data)
    assert result["integral"]["method"] == "trapecio"
    full = analyze_series(CalculusRequest.model_validate(data))
    for value in full.differential.d1:
        assert abs(value - 2) < 1e-9
