from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    TelemetryHistoryView,
    TelemetryHistoryV2View,
    AICropAdviceView,
    RobotViewSet,
    RobotTelemetryViewSet,
    RobotCommandViewSet
)
from .health import health
from .cmsc_views import AcousticEnvelopesView, RealSeriesCalculusView

router = DefaultRouter()
router.register(r'robots', RobotViewSet)
router.register(r'robot-telemetry', RobotTelemetryViewSet)
router.register(r'robot-commands', RobotCommandViewSet)

urlpatterns = [
    path('health/', health, name='health'),
    path('', include(router.urls)),
    path('auth/login/', TokenObtainPairView.as_view(), name='auth-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('telemetry/history/', TelemetryHistoryView.as_view(), name='telemetry-history'),
    path('v2/telemetry/history/', TelemetryHistoryV2View.as_view(), name='telemetry-history-v2'),
    path('v2/ai/crop-advice/', AICropAdviceView.as_view(), name='ai-crop-advice-v2'),
]

# ==============================================================================
# V3 ENDPOINTS (HEXAGONAL COMPLETA)
# ==============================================================================
try:
    from .views import TelemetryHistoryV3View, AICropAdviceV3View, TelemetryIngestV3View
    urlpatterns += [
        path('v3/telemetry/history/', TelemetryHistoryV3View.as_view(), name='telemetry-history-v3'),
        path('v3/ai/crop-advice/', AICropAdviceV3View.as_view(), name='ai-crop-advice-v3'),
        path('v3/telemetry/readings/', TelemetryIngestV3View.as_view(), name='telemetry-ingest-v3'),
    ]
except ImportError:
    pass

try:
    from .views import AIInferenceV3View
    urlpatterns += [
        path('v3/ai/inference/', AIInferenceV3View.as_view(), name='ai-inference-v3'),
    ]
except ImportError:
    pass

# ==============================================================================
# CMSC · CÁLCULO NUMÉRICO SOBRE SERIES REALES (C0 / C1 / SIM, sin elevación)
# ==============================================================================
# Registro explícito: no envuelto en try/except ImportError. Si el módulo CMSC
# falta, el arranque debe fallar en vez de ocultar un endpoint del contrato.
urlpatterns += [
    path('v3/cmsc/acoustic-envelopes/', AcousticEnvelopesView.as_view(), name='cmsc-acoustic-envelopes-v3'),
    path('v3/cmsc/real-series-calculus/', RealSeriesCalculusView.as_view(), name='cmsc-real-series-calculus-v3'),
]
