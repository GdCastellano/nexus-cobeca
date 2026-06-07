from app.features import build_features, FEATURE_NAMES


def test_feature_vector_shape_and_keys():
    row = dict(antiguedad_meses=6, satisfaccion_laboral=3, salario=400.0,
               rol="Cajero", sede="Farmacia SAAS", turno="Rotativo",
               dias_vacaciones_disponibles=2, credenciales_sanitarias_al_dia=True)
    feats = build_features(row)
    assert set(feats.keys()) == set(FEATURE_NAMES)
    assert feats["turno_rotativo"] == 1
    assert feats["es_farmacia_saas"] == 1


def test_salario_relativo_centrado():
    # salario en la media del rol => ~0
    row = dict(antiguedad_meses=24, satisfaccion_laboral=7, salario=500.0,
               rol="Cajero", sede="Corporativo", turno="Diurno",
               dias_vacaciones_disponibles=15, credenciales_sanitarias_al_dia=True)
    feats = build_features(row)
    assert -2.0 <= feats["salario_relativo_rol"] <= 2.0
