import React from 'react';
import { Settings2, X, Network, Unplug } from 'lucide-react';
import { CABLE_TYPES } from '../data/hardwareData';

const PORT_MODES = [
  { id: 'access', label: 'Access (Untagged)' },
  { id: 'trunk', label: 'Trunk (802.1Q Tagged)' },
  { id: 'routed', label: 'Routed (Interface L3 IP)' },
  { id: 'pon', label: 'GPON / Link Óptico' },
  { id: 'shutdown', label: 'Desativada (Admin Down)' }
];

const PORT_SPEEDS = ['100Mbps', '1Gbps', '2.5Gbps', '10Gbps SFP+', '25Gbps', 'GPON 2.5G'];

export default function PortConfigPanel({
  device,
  portKey,
  portLabel,
  portConfig,
  connectedCable,
  peerDevice,
  onSaveConfig,
  onDisconnectCable,
  onClose
}) {
  if (!device || !portKey) return null;

  const current = portConfig || {
    description: '',
    portMode: portKey.startsWith('sfp') ? 'trunk' : 'access',
    vlans: '',
    ipAddress: '',
    speed: portKey.startsWith('sfp') ? '10Gbps SFP+' : '1Gbps'
  };

  const handleChange = (field, value) => {
    onSaveConfig(device.instanceId, portKey, {
      ...current,
      [field]: value
    });
  };

  const cableInfo = connectedCable
    ? CABLE_TYPES.find(c => c.id === connectedCable.cableTypeId)
    : null;

  return (
    <div className="bg-slate-900 border border-cyan-500/60 rounded-xl p-4 space-y-3 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Settings2 size={15} className="text-cyan-400" />
          <div>
            <h3 className="text-xs font-bold text-white">
              Configuração Lógica • {portLabel}
            </h3>
            <span className="text-[10px] text-slate-400">{device.label} ({device.brand})</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1"
          title="Fechar painel da porta"
        >
          <X size={15} />
        </button>
      </div>

      {/* Status do Enlace Físico (L1) */}
      <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px]">
        <span className="text-slate-400 block mb-1 font-semibold">Conexão Física (Camada 1):</span>
        {connectedCable && peerDevice ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-emerald-300 font-semibold truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: cableInfo?.stroke }}
                />
                <span>
                  Ligado em {peerDevice.label} [
                  {(connectedCable.fromInstanceId === device.instanceId
                    ? connectedCable.toPort
                    : connectedCable.fromPort
                  ).toUpperCase()}]
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block">{cableInfo?.name}</span>
            </div>
            <button
              type="button"
              onClick={() => onDisconnectCable(connectedCable.id)}
              className="p-1.5 rounded bg-red-950/70 text-red-300 hover:bg-red-600 hover:text-white transition shrink-0"
              title="Desconectar cabo"
            >
              <Unplug size={13} />
            </button>
          </div>
        ) : (
          <span className="text-slate-500 italic flex items-center gap-1">
            <Network size={12} /> Porta fisicamente desconectada
          </span>
        )}
      </div>

      {/* Parâmetros L2 / L3 */}
      <div className="space-y-2.5">
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Descrição / Interface Alias</label>
          <input
            type="text"
            placeholder="Ex: UPLINK_CORE_BGP ou VLAN_CLIENTES"
            value={current.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Modo L2/L3</label>
            <select
              value={current.portMode}
              onChange={(e) => handleChange('portMode', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
            >
              {PORT_MODES.map(m => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Velocidade / Mídia</label>
            <select
              value={current.speed}
              onChange={(e) => handleChange('speed', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
            >
              {PORT_SPEEDS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">VLAN(s)</label>
            <input
              type="text"
              placeholder="Ex: 100 ou 10,20,200"
              value={current.vlans}
              onChange={(e) => handleChange('vlans', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">IP / Sub-rede (L3)</label>
            <input
              type="text"
              placeholder="Ex: 10.255.0.1/30"
              value={current.ipAddress}
              onChange={(e) => handleChange('ipAddress', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}