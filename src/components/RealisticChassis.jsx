import React from 'react';
import { GripVertical, Trash2 } from 'lucide-react';
import { CHASSIS_STYLES, CABLE_TYPES } from '../data/hardwareData';

export default function RealisticChassis({
  item,
  uTop,
  isSelected,
  mode,
  cables,
  portConfigs = {},
  selectedPort,
  pendingPort,
  portRefs,
  onSelect,
  onDragStart,
  onDragEnd,
  onPortClick,
  onRemove
}) {
  const heightPx = item.uSize * 62;
  const styleObj = CHASSIS_STYLES.find(s => s.id === item.styleId) || CHASSIS_STYLES[1];
  const rj45Count = item.rj45Ports ?? 0;
  const sfpCount = item.sfpPorts ?? 0;

  const renderRj45Jack = (idx) => {
    const portNum = idx + 1;
    const portKey = `rj45-${portNum}`;
    const label = `RJ45-${portNum}`;
    const refKey = `${item.instanceId}:${portKey}`;
    const logicCfg = portConfigs[refKey];

    const connectedCable = cables.find(
      c =>
        (c.fromInstanceId === item.instanceId && c.fromPort === portKey) ||
        (c.toInstanceId === item.instanceId && c.toPort === portKey)
    );
    const isPending =
      pendingPort?.instanceId === item.instanceId && pendingPort?.portKey === portKey;
    const isPortInspected =
      selectedPort?.instanceId === item.instanceId && selectedPort?.portKey === portKey;
    const cableStyle = connectedCable
      ? CABLE_TYPES.find(ct => ct.id === connectedCable.cableTypeId)
      : null;

    return (
      <button
        key={portKey}
        type="button"
        ref={(el) => {
          portRefs.current[refKey] = el;
        }}
        onClick={(e) => onPortClick(e, item, portKey, label)}
        title={
          logicCfg
            ? `${label} [${logicCfg.portMode.toUpperCase()}${logicCfg.vlans ? ` • VLAN ${logicCfg.vlans}` : ''}]`
            : connectedCable
            ? `${label} [CONECTADA]`
            : `${label} (Livre)`
        }
        className={`group relative w-4 h-4 rounded-[2px] flex flex-col items-center justify-between p-[1.5px] border transition-transform hover:scale-125 hover:z-30 ${
          isPending
            ? 'bg-sky-400 border-white ring-2 ring-sky-300 animate-bounce'
            : isPortInspected
            ? 'bg-cyan-950 border-cyan-300 ring-2 ring-cyan-400 scale-110 z-20'
            : 'bg-zinc-950 border-zinc-600 hover:border-sky-400'
        }`}
      >
        <div className="w-full flex justify-between items-center px-[1px]">
          <span className="text-[6px] leading-none font-mono text-zinc-400">{portNum}</span>
          <span
            className={`w-1 h-1 rounded-full ${
              connectedCable
                ? 'bg-emerald-400 shadow-[0_0_4px_#34d399]'
                : logicCfg
                ? 'bg-cyan-400'
                : 'bg-zinc-800'
            }`}
          />
        </div>

        {connectedCable && cableStyle ? (
          <div
            style={{ backgroundColor: cableStyle.stroke }}
            className="w-full h-2 rounded-[1px] border border-white/60 shadow-inner"
          />
        ) : (
          <div className="w-2.5 h-1.5 bg-black border-t border-zinc-700 flex items-end justify-center gap-[0.5px]">
            <span className="w-[1px] h-1 bg-amber-500/60" />
            <span className="w-[1px] h-1 bg-amber-500/60" />
            <span className="w-[1px] h-1 bg-amber-500/60" />
          </div>
        )}
      </button>
    );
  };

  const renderSfpCage = (idx) => {
    const portNum = idx + 1;
    const portKey = `sfp-${portNum}`;
    const label = `SFP-${portNum}`;
    const refKey = `${item.instanceId}:${portKey}`;
    const logicCfg = portConfigs[refKey];

    const connectedCable = cables.find(
      c =>
        (c.fromInstanceId === item.instanceId && c.fromPort === portKey) ||
        (c.toInstanceId === item.instanceId && c.toPort === portKey)
    );
    const isPending =
      pendingPort?.instanceId === item.instanceId && pendingPort?.portKey === portKey;
    const isPortInspected =
      selectedPort?.instanceId === item.instanceId && selectedPort?.portKey === portKey;
    const cableStyle = connectedCable
      ? CABLE_TYPES.find(ct => ct.id === connectedCable.cableTypeId)
      : null;

    return (
      <button
        key={portKey}
        type="button"
        ref={(el) => {
          portRefs.current[refKey] = el;
        }}
        onClick={(e) => onPortClick(e, item, portKey, label)}
        title={
          logicCfg
            ? `${label} [${logicCfg.portMode.toUpperCase()}${logicCfg.vlans ? ` • VLAN ${logicCfg.vlans}` : ''}]`
            : connectedCable
            ? `${label} [CONECTADA]`
            : `${label} (Gaiola SFP/PON Livre)`
        }
        className={`relative w-4 h-4 rounded-[2px] flex flex-col items-center justify-between p-[1.5px] border transition-transform hover:scale-125 hover:z-30 ${
          isPending
            ? 'bg-amber-400 border-white ring-2 ring-amber-300 animate-bounce'
            : isPortInspected
            ? 'bg-cyan-200 border-cyan-400 ring-2 ring-cyan-400 scale-110 z-20'
            : 'bg-zinc-400 border-zinc-200 shadow-inner'
        }`}
      >
        <div className="w-full flex justify-between items-center px-[1px]">
          <span className="text-[6px] leading-none font-mono font-bold text-zinc-900">
            S{portNum}
          </span>
          {logicCfg && <span className="w-1 h-1 rounded-full bg-cyan-600" />}
        </div>
        {connectedCable && cableStyle ? (
          <div
            style={{ backgroundColor: cableStyle.stroke }}
            className="w-full h-2 rounded-[1px] border border-zinc-900 flex items-center justify-center"
          >
            <span className="w-1.5 h-[2px] bg-blue-500" />
          </div>
        ) : (
          <div className="w-3 h-2 bg-zinc-900 border border-zinc-600 flex items-center justify-center">
            <span className="w-2 h-[1px] bg-amber-400/50" />
          </div>
        )}
      </button>
    );
  };

  return (
    <div
      draggable={mode === 'rack'}
      onDragStart={(e) => onDragStart(e, item)}
      onDragEnd={onDragEnd}
      onClick={() => onSelect(item.instanceId)}
      className={`flex items-stretch border-b border-black select-none ${
        isSelected ? 'ring-2 ring-inset ring-sky-400 z-10' : ''
      }`}
    >
      <div className="w-11 bg-zinc-900 border-r border-zinc-700 flex flex-col justify-between py-1.5 text-center text-[11px] font-mono text-zinc-400 shrink-0">
        {Array.from({ length: item.uSize }).map((_, idx) => (
          <span key={idx}>U{uTop - idx}</span>
        ))}
      </div>

      <div className="w-4 bg-zinc-800 border-r border-zinc-950 flex flex-col justify-between items-center py-2 shrink-0">
        <span className="w-2 h-2 rounded-full bg-zinc-950 border border-zinc-500 flex items-center justify-center">
          <span className="w-1 h-[1px] bg-zinc-400 rotate-45" />
        </span>
        {mode === 'rack' && (
          <GripVertical size={12} className="text-zinc-400 cursor-grab hover:text-white" />
        )}
        <span className="w-2 h-2 rounded-full bg-zinc-950 border border-zinc-500 flex items-center justify-center">
          <span className="w-1 h-[1px] bg-zinc-400 -rotate-45" />
        </span>
      </div>

      <div
        style={{ height: `${heightPx}px` }}
        className={`flex-1 bg-gradient-to-b ${styleObj.bg} border-y border-white/10 px-2.5 flex items-center justify-between gap-2 cursor-pointer relative overflow-hidden`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col gap-1 bg-black/30 px-1 py-1.5 rounded border border-black/20 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_#34d399]" title="PWR OK" />
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" title="SYS ACT" />
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" title="ALM OFF" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`font-extrabold text-xs tracking-wide truncate ${styleObj.text}`}>
                {item.label}
              </span>
              <span className="text-[9px] font-bold uppercase px-1.5 py-[1px] rounded bg-black/70 text-white tracking-wider">
                {item.brand}
              </span>
            </div>
            <div className={`text-[10px] truncate flex items-center gap-1.5 ${styleObj.subtext}`}>
              <span>{item.model}</span>
              {item.watts > 0 && <span className="font-mono opacity-80">• {item.watts}W</span>}
            </div>
          </div>

          {item.hasLcd && (
            <div className="hidden xl:flex flex-col justify-center bg-sky-950 border-2 border-zinc-700 rounded px-2 py-0.5 w-28 h-9 shadow-inner shrink-0">
              <span className="text-[8px] font-mono text-sky-300 uppercase truncate">
                {item.ip || 'DHCP / NO IP'}
              </span>
              <div className="flex items-center justify-between text-[7px] font-mono text-emerald-400 mt-0.5">
                <span>CPU 12%</span>
                <span>38°C</span>
              </div>
            </div>
          )}

          {item.hasConsole && (
            <div
              title="Porta Console Serial RJ45"
              className="hidden md:flex flex-col items-center justify-center bg-sky-700/90 border border-sky-400 rounded-[2px] w-4 h-4 shrink-0"
            >
              <span className="text-[5px] font-mono font-bold text-white leading-none">CON</span>
              <span className="w-2 h-1.5 bg-black mt-[1px]" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rj45Count === 0 && sfpCount === 0 ? (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-black/50 rounded border border-zinc-700">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-4 h-5 bg-zinc-950 border border-zinc-700 rounded-[2px]" />
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-black/45 p-1.5 rounded border border-black/40 shadow-inner">
              {rj45Count > 0 && (
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${
                      rj45Count <= 8 ? rj45Count : rj45Count <= 24 ? 12 : 24
                    }, minmax(0, 1fr))`
                  }}
                >
                  {Array.from({ length: rj45Count }).map((_, idx) => renderRj45Jack(idx))}
                </div>
              )}

              {rj45Count > 0 && sfpCount > 0 && <div className="w-[1px] h-7 bg-zinc-600" />}

              {sfpCount > 0 && (
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${sfpCount <= 4 ? 2 : 4}, minmax(0, 1fr))`
                  }}
                >
                  {Array.from({ length: sfpCount }).map((_, idx) => renderSfpCage(idx))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(item.instanceId);
            }}
            className="p-1.5 rounded bg-black/50 text-zinc-300 hover:bg-red-600 hover:text-white transition"
            title="Remover equipamento"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div className="w-4 bg-zinc-800 border-l border-zinc-950 flex flex-col justify-between items-center py-2 shrink-0">
        <span className="w-2 h-2 rounded-full bg-zinc-950 border border-zinc-500 flex items-center justify-center">
          <span className="w-1 h-[1px] bg-zinc-400 -rotate-45" />
        </span>
        <span className="w-2 h-2 rounded-full bg-zinc-950 border border-zinc-500 flex items-center justify-center">
          <span className="w-1 h-[1px] bg-zinc-400 rotate-45" />
        </span>
      </div>
    </div>
  );
}