// VoiceStatusBadge.jsx — Paso 3: badge aditivo de estado de voz (S62).
//
// Componente NUEVO, separado del widget flotante baseline. No reescribe
// VoiceAssistant.jsx, no toca voiceContext.js y no envía audio: solo muestra el
// estado derivado por la máquina aditiva y ofrece el atajo `mentoria` por el bus
// de eventos del cliente. Etiquetado como ADITIVO_CLIENTE, nunca como voz en vivo.

import React from 'react';
import {
  useAdditiveVoiceNavigation,
  useVoiceStatusMachine,
} from '../hooks/useVoiceStatusMachine.js';
import { dispatchAdditiveVoiceCommand } from '../services/voiceCommands.js';

const VoiceStatusBadge = ({ onNavigate } = {}) => {
  useAdditiveVoiceNavigation(onNavigate);
  const estado = useVoiceStatusMachine();

  return (
    <div
      className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-1 rounded-lg border bg-gray-900/95 px-3 py-2 text-[10px] text-gray-300 shadow-lg"
      style={{ borderColor: `${estado.color}80` }}
      data-voice-status={estado.estado}
    >
      <div className="flex items-center gap-1.5 font-semibold uppercase tracking-widest" style={{ color: estado.color }}>
        <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: estado.color }} />
        S62 · {estado.etiqueta}
      </div>
      <span className="font-mono text-gray-500" title={estado.detalle}>
        llmUsed={String(estado.llmUsed)} · {estado.modo}
      </span>
      <button
        type="button"
        onClick={() => dispatchAdditiveVoiceCommand('mentoria')}
        title="Atajo aditivo de cliente: no usa /assist ni ejecuta inferencia"
        className="rounded border border-cyan-800 px-2 py-0.5 text-cyan-300 hover:bg-cyan-950/40 transition-colors"
      >
        🧭 Mentoría · ADITIVO_CLIENTE
      </button>
    </div>
  );
};

export default VoiceStatusBadge;
