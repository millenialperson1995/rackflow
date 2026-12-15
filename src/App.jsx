import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Server, Plus, Trash2, Download, Upload, Cable, Edit3,
  Check, X, AlertTriangle, GripVertical, Move, Info, Unplug
} from 'lucide-react';

const BRANDS = [
  'MikroTik', 'Cisco', 'Ubiquiti', 'Huawei', 'Datacom',
  'Intelbras', 'TP-Link', 'Furukawa', 'Dell', 'Optfocus', 'Genérico'
];

const EQUIPMENT_CATALOG = [
  {
    id: 'router-1u',
    category: 'Roteador',
    defaultBrand: 'MikroTik',
    defaultModel: 'RB5009 / CCR2004',
    uSize: 1,
    type: 'router',
    ports: 8,
    portType: 'RJ45 / SFP+',
    color: 'from-blue-950 to-slate-900 border-blue-500'
  },
  {
    id: 'switch-24-1u',
    category: 'Switch L2/L3 24P',
    defaultBrand: 'Cisco',
    defaultModel: 'Catalyst 2960-X 24P',
    uSize: 1,
    type: 'switch',
    ports: 24,
    portType: 'Gigabit + SFP',
    color: 'from-emerald-950 to-slate-900 border-emerald-500'
  },
  {
    id: 'switch-48-2u',
    category: 'Switch Core 48P PoE+',
    defaultBrand: 'Ubiquiti',
    defaultModel: 'UniFi Pro 48 PoE',
    uSize: 2,
    type: 'switch',
    ports: 48,
    portType: 'PoE+ / SFP+',
    color: 'from-teal-950 to-slate-900 border-teal-500'
  },
  {
    id: 'olt-1u',
    category: 'OLT GPON 8 Portas',
    defaultBrand: 'Huawei',
    defaultModel: 'MA5800-X2 / Mini OLT',
    uSize: 1,
    type: 'olt',
    ports: 8,
    portType: 'GPON SFP C+++',
    color: 'from-purple-950 to-slate-900 border-purple-500'
  },
  {
    id: 'firewall-1u',
    category: 'Firewall / Appliance',
    defaultBrand: 'Dell',
    defaultModel: 'OPNsense / VyOS 1U',
    uSize: 1,
    type: 'firewall',
    ports: 6,
    portType: '2.5GbE',
    color: 'from-red-950 to-slate-900 border-red-500'
  },
  {
    id: 'patch-1u',
    category: 'Patch Panel 24P',
    defaultBrand: 'Furukawa',
    defaultModel: 'SohoPlus Cat6 24P',
    uSize: 1,
    type: 'patch',
    ports: 24,
    portType: 'RJ45 Fêmea',
    color: 'from-zinc-800 to-zinc-900 border-zinc-400'
  },
  {
    id: 'dio-1u',
    category: 'DIO Fibra Óptica 24FO',
    defaultBrand: 'Furukawa',
    defaultModel: 'DIO B48 LC-APC',
    uSize: 1,
    type: 'dio',
    ports: 12,
    portType: 'LC/APC Duplex',
    color: 'from-amber-950 to-zinc-900 border-amber-500'
  },
  {
    id: 'organizer-1u',
    category: 'Guia de Cabos Horizontal',
    defaultBrand: 'Genérico',
    defaultModel: 'Calha 1U 19"',
    uSize: 1,
    type: 'organizer',
    ports: 0,
    portType: 'Passagem',
    color: 'from-neutral-900 to-neutral-950 border-neutral-600'
  },
  {
    id: 'server-2u',
    category: 'Servidor Rack 2U',
    defaultBrand: 'Dell',
    defaultModel: 'PowerEdge R740',
    uSize: 2,
    type: 'server',
    ports: 4,
    portType: 'iDRAC + 10GbE',
    color: 'from-indigo-950 to-slate-900 border-indigo-500'
  }
];

const CABLE_TYPES = [
  { id: 'cat6-blue', name: 'Patch Cord Cat6 (Azul)', stroke: '#38bdf8', dash: '' },
  { id: 'cat6-yellow', name: 'Patch Cord Cat6 (Uplink/Amarelo)', stroke: '#facc15', dash: '' },
  { id: 'fiber-sm', name: 'Cordão Óptico Monomodo (LC/APC)', stroke: '#eab308', dash: '6,3' },
  { id: 'dac-sfp', name: 'Cabo DAC SFP+ 10G (Preto/Cinza)', stroke: '#94a3b8', dash: '' },
  { id: 'red-wan', name: 'Link WAN / Crítico (Vermelho)', stroke: '#f87171', dash: '' },
];

export default function App() {
  // Configurações do Rack
  const [rackName, setRackName] = useState('Rack Principal 01 - Sala Técnica');
  const [rackBrand, setRackBrand] = useState('Furukawa 19"');
  const [rackSize, setRackSize] = useState(20);
  const [rackSizeInput, setRackSizeInput] = useState('20');

  // Equipamentos instalados
  const [installedItems, setInstalledItems] = useState([
    {
      instanceId: 'eq-1',
      startU: 20,
      uSize: 1,
      category: 'DIO Fibra Óptica 24FO',
      brand: 'Furukawa',
      model: 'DIO LC-APC',
      label: 'DIO-ENTRADA-01',
      type: 'dio',
      ports: 12,
      color: 'from-amber-950 to-zinc-900 border-amber-500',
      ip: ''
    },
    {
      instanceId: 'eq-2',
      startU: 19,
      uSize: 1,
      category: 'Roteador',
      brand: 'MikroTik',
      model: 'RB750Gr3 / RB5009',
      label: 'RTR-BORDA-01',
      type: 'router',
      ports: 8,
      color: 'from-blue-950 to-slate-900 border-blue-500',
      ip: '10.0.0.1'
    },
    {
      instanceId: 'eq-3',
      startU: 18,
      uSize: 1,
      category: 'Guia de Cabos Horizontal',
      brand: 'Genérico',
      model: 'Calha 1U',
      label: 'ORG-01',
      type: 'organizer',
      ports: 0,
      color: 'from-neutral-900 to-neutral-950 border-neutral-600',
      ip: ''
    },
    {
      instanceId: 'eq-4',
      startU: 17,
      uSize: 1,
      category: 'Switch L2/L3 24P',
      brand: 'Cisco',
      model: 'Catalyst 2960-X',
      label: 'SW-CORE-01',
      type: 'switch',
      ports: 24,
      color: 'from-emerald-950 to-slate-900 border-emerald-500',
      ip: '10.0.0.2'
    },
    {
      instanceId: 'eq-5',
      startU: 16,
      uSize: 1,
      category: 'Patch Panel 24P',
      brand: 'Furukawa',
      model: 'Cat6 24P',
      label: 'PP-REDE-01',
      type: 'patch',
      ports: 24,
      color: 'from-zinc-800 to-zinc-900 border-zinc-400',
      ip: ''
    }
  ]);

  // Cabos conectados: { id, fromInstanceId, fromPort, toInstanceId, toPort, cableTypeId, label }
  const [cables, setCables] = useState([
    {
      id: 'cab-initial-1',
      fromInstanceId: 'eq-2',
      fromPort: 2,
      toInstanceId: 'eq-4',
      toPort: 24,
      cableTypeId: 'cat6-yellow',
      label: 'Trunk VLANs'
    }
  ]);

  // Estados de UI, Drag & Drop, Cabeamento e Edição
  const [mode, setMode] = useState('rack'); // 'rack' | 'cable'
  const [selectedCableType, setSelectedCableType] = useState(CABLE_TYPES[0].id);
  const [cableLabel, setCableLabel] = useState('');
  const [pendingPort, setPendingPort] = useState(null); // { instanceId, portIndex, deviceLabel }
  const [selectedItemId, setSelectedItemId] = useState('eq-2');
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  // Drag & Drop State
  const [dragData, setDragData] = useState(null); // { source: 'catalog' | 'installed', item, instanceId }
  const [hoverU, setHoverU] = useState(null);

  // Refs para desenhar cabos SVG com precisão
  const rackContainerRef = useRef(null);
  const portRefs = useRef({});
  const [portCoords, setPortCoords] = useState({});

  const showAlert = (type, text) => {
    setStatusMessage({ type, text });
    if (type === 'success') {
      setTimeout(() => setStatusMessage({ type: '', text: '' }), 3500);
    }
  };

  // Recalcula posição (x, y) de todas as portas visíveis para desenhar os cabos SVG
  const updatePortCoordinates = useCallback(() => {
    if (!rackContainerRef.current) return;
    const containerRect = rackContainerRef.current.getBoundingClientRect();
    const newCoords = {};

    Object.entries(portRefs.current).forEach(([key, el]) => {
      if (el) {
        const rect = el.getBoundingClientRect();
        newCoords[key] = {
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top + rect.height / 2
        };
      }
    });
    setPortCoords(newCoords);
  }, []);

  useEffect(() => {
    updatePortCoordinates();
    const timer = setTimeout(updatePortCoordinates, 100);
    window.addEventListener('resize', updatePortCoordinates);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updatePortCoordinates);
    };
  }, [installedItems, rackSize, cables, updatePortCoordinates]);

  // Valida se um intervalo [startU .. startU - uSize + 1] está livre
  const canPlaceAt = (startU, uSize, ignoreInstanceId = null) => {
    const bottomU = startU - uSize + 1;
    if (startU > rackSize || bottomU < 1) {
      return { valid: false, reason: `Ultrapassa os limites do rack (1U a ${rackSize}U).` };
    }
    for (let u = startU; u >= bottomU; u--) {
      const conflict = installedItems.find(item => {
        if (ignoreInstanceId && item.instanceId === ignoreInstanceId) return false;
        const itemBottom = item.startU - item.uSize + 1;
        return u <= item.startU && u >= itemBottom;
      });
      if (conflict) {
        return { valid: false, reason: `Conflito no U${u} com "${conflict.label}".` };
      }
    }
    return { valid: true };
  };

  // Alterar tamanho do rack com validação de integridade
  const applyRackSize = () => {
    const parsed = parseInt(rackSizeInput, 10);
    if (isNaN(parsed) || parsed < 4 || parsed > 60) {
      showAlert('error', 'Informe um tamanho válido entre 4U e 60U.');
      setRackSizeInput(String(rackSize));
      return;
    }

    const highestOccupiedU = installedItems.reduce((max, item) => Math.max(max, item.startU), 0);
    if (parsed < highestOccupiedU) {
      showAlert(
        'error',
        `Não é possível reduzir para ${parsed}U porque há equipamento instalado até o U${highestOccupiedU}. Remova ou mova-o antes.`
      );
      setRackSizeInput(String(rackSize));
      return;
    }

    setRackSize(parsed);
    setRackSizeInput(String(parsed));
    showAlert('success', `Tamanho do rack atualizado para ${parsed}U.`);
  };

  // Handlers de Drag & Drop
  const handleCatalogDragStart = (e, catalogItem) => {
    setDragData({ source: 'catalog', item: catalogItem });
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleInstalledDragStart = (e, installedItem) => {
    if (mode === 'cable') {
      e.preventDefault();
      return;
    }
    setDragData({ source: 'installed', item: installedItem, instanceId: installedItem.instanceId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSlotDragOver = (e, uNumber) => {
    e.preventDefault();
    if (hoverU !== uNumber) {
      setHoverU(uNumber);
    }
  };

  const handleSlotDrop = (e, targetU) => {
    e.preventDefault();
    setHoverU(null);
    if (!dragData) return;

    const uSize = dragData.item.uSize;
    const ignoreId = dragData.source === 'installed' ? dragData.instanceId : null;
    const check = canPlaceAt(targetU, uSize, ignoreId);

    if (!check.valid) {
      showAlert('error', check.reason);
      setDragData(null);
      return;
    }

    if (dragData.source === 'catalog') {
      const newId = `eq-${Date.now()}`;
      const countSameType = installedItems.filter(i => i.type === dragData.item.type).length + 1;
      const prefix = dragData.item.type.toUpperCase().slice(0, 3);
      const newItem = {
        instanceId: newId,
        startU: targetU,
        uSize: dragData.item.uSize,
        category: dragData.item.category,
        brand: dragData.item.defaultBrand,
        model: dragData.item.defaultModel,
        label: `${prefix}-${String(countSameType).padStart(2, '0')}`,
        type: dragData.item.type,
        ports: dragData.item.ports,
        color: dragData.item.color,
        ip: ''
      };
      setInstalledItems(prev => [...prev, newItem]);
      setSelectedItemId(newId);
      showAlert('success', `${newItem.label} instalado no U${targetU}.`);
    } else if (dragData.source === 'installed') {
      setInstalledItems(prev =>
        prev.map(item =>
          item.instanceId === dragData.instanceId ? { ...item, startU: targetU } : item
        )
      );
      showAlert('success', `Equipamento movido para U${targetU}.`);
    }

    setDragData(null);
  };

  // Remover equipamento + limpar cabos vinculados
  const handleRemoveEquipment = (instanceId) => {
    setInstalledItems(prev => prev.filter(i => i.instanceId !== instanceId));
    setCables(prev =>
      prev.filter(c => c.fromInstanceId !== instanceId && c.toInstanceId !== instanceId)
    );
    if (selectedItemId === instanceId) setSelectedItemId(null);
    if (pendingPort?.instanceId === instanceId) setPendingPort(null);
    showAlert('success', 'Equipamento e cabos vinculados foram removidos.');
  };

  // Atualizar propriedades do equipamento selecionado
  const updateSelectedItem = (field, value) => {
    setInstalledItems(prev =>
      prev.map(item =>
        item.instanceId === selectedItemId ? { ...item, [field]: value } : item
      )
    );
  };

  // Lógica de Conexão de Cabos entre Portas
  const handlePortClick = (e, item, portNumber) => {
    e.stopPropagation();

    // Verifica se essa porta já tem cabo conectado
    const existingCable = cables.find(
      c =>
        (c.fromInstanceId === item.instanceId && c.fromPort === portNumber) ||
        (c.toInstanceId === item.instanceId && c.toPort === portNumber)
    );

    if (existingCable) {
      if (mode === 'cable') {
        setCables(prev => prev.filter(c => c.id !== existingCable.id));
        showAlert('success', `Cabo desconectado da porta ${portNumber} (${item.label}).`);
      } else {
        showAlert('error', `Porta ${portNumber} já está conectada. Ative o "Modo Cabeamento" para desconectar.`);
      }
      return;
    }

    if (mode !== 'cable') {
      setMode('cable');
      setPendingPort({ instanceId: item.instanceId, portIndex: portNumber, deviceLabel: item.label });
      showAlert('success', `Origem selecionada: ${item.label} (Porta ${portNumber}). Clique na porta de destino.`);
      return;
    }

    if (!pendingPort) {
      setPendingPort({ instanceId: item.instanceId, portIndex: portNumber, deviceLabel: item.label });
      return;
    }

    // Validação: não permitir ligar a porta nela mesma
    if (pendingPort.instanceId === item.instanceId && pendingPort.portIndex === portNumber) {
      setPendingPort(null);
      showAlert('error', 'Conexão cancelada: você clicou na mesma porta de origem.');
      return;
    }

    const newCable = {
      id: `cab-${Date.now()}`,
      fromInstanceId: pendingPort.instanceId,
      fromPort: pendingPort.portIndex,
      toInstanceId: item.instanceId,
      toPort: portNumber,
      cableTypeId: selectedCableType,
      label: cableLabel.trim()
    };

    setCables(prev => [...prev, newCable]);
    setPendingPort(null);
    setCableLabel('');
    showAlert(
      'success',
      `Conectado: ${pendingPort.deviceLabel} [P${pendingPort.portIndex}] ↔ ${item.label} [P${portNumber}]`
    );
  };

  // Exportar / Importar JSON completo (Rack + Equipamentos + Cabos)
  const exportProject = () => {
    const payload = JSON.stringify(
      { rackName, rackBrand, rackSize, installedItems, cables },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rackName.toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
  };

  const importProject = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.rackSize && Array.isArray(data.installedItems)) {
          setRackName(data.rackName || 'Rack Importado');
          setRackBrand(data.rackBrand || 'Padrão 19"');
          setRackSize(data.rackSize);
          setRackSizeInput(String(data.rackSize));
          setInstalledItems(data.installedItems);
          setCables(Array.isArray(data.cables) ? data.cables : []);
          setPendingPort(null);
          showAlert('success', 'Projeto de rack importado com sucesso!');
        }
      } catch {
        showAlert('error', 'Erro ao ler o arquivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  const selectedItem = installedItems.find(i => i.instanceId === selectedItemId) || null;
  const usedUs = installedItems.reduce((sum, i) => sum + i.uSize, 0);

  // Calcula destaque visual durante o Drag & Drop
  const getDragHighlightState = (u) => {
    if (!dragData || hoverU === null) return null;
    const uSize = dragData.item.uSize;
    const bottomU = hoverU - uSize + 1;
    if (u <= hoverU && u >= bottomU) {
      const ignoreId = dragData.source === 'installed' ? dragData.instanceId : null;
      const valid = canPlaceAt(hoverU, uSize, ignoreId).valid;
      return valid ? 'valid' : 'invalid';
    }
    return null;
  };

  // Renderiza as portas interativas de um equipamento
  const renderInteractivePorts = (item) => {
    if (!item.ports || item.ports === 0) {
      return (
        <div className="flex items-center gap-1 opacity-40">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="w-3 h-4 bg-black/60 rounded-sm border border-neutral-700" />
          ))}
        </div>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-1 max-w-[380px] bg-black/40 p-1.5 rounded border border-white/10">
        {Array.from({ length: item.ports }).map((_, idx) => {
          const portNum = idx + 1;
          const portKey = `${item.instanceId}:${portNum}`;
          const connectedCable = cables.find(
            c =>
              (c.fromInstanceId === item.instanceId && c.fromPort === portNum) ||
              (c.toInstanceId === item.instanceId && c.toPort === portNum)
          );
          const isPending =
            pendingPort?.instanceId === item.instanceId && pendingPort?.portIndex === portNum;

          const cableStyle = connectedCable
            ? CABLE_TYPES.find(ct => ct.id === connectedCable.cableTypeId)
            : null;

          return (
            <button
              key={portNum}
              type="button"
              ref={(el) => {
                portRefs.current[portKey] = el;
              }}
              onClick={(e) => handlePortClick(e, item, portNum)}
              title={
                connectedCable
                  ? `Porta ${portNum} [CONECTADA] - Clique no modo cabeamento para desligar`
                  : `Porta ${portNum} (Livre) - Clique para conectar cabo`
              }
              style={
                connectedCable && cableStyle
                  ? { backgroundColor: cableStyle.stroke, borderColor: '#ffffff' }
                  : undefined
              }
              className={`w-3.5 h-3.5 rounded-[2px] text-[8px] font-mono flex items-center justify-center border transition-transform hover:scale-125 ${
                isPending
                  ? 'bg-sky-400 border-white text-black animate-bounce ring-2 ring-sky-300'
                  : connectedCable
                  ? 'text-black font-bold shadow-sm'
                  : item.type === 'olt' || item.type === 'dio'
                  ? 'bg-amber-950/80 border-amber-500/70 text-amber-200 hover:border-white'
                  : 'bg-slate-950 border-slate-500 text-slate-400 hover:border-sky-400'
              }`}
            >
              {portNum}
            </button>
          );
        })}
      </div>
    );
  };

  // Renderiza o Rack de cima para baixo
  const renderRackSlots = () => {
    const rows = [];
    let u = rackSize;

    while (u >= 1) {
      const item = installedItems.find(i => i.startU === u);

      if (item) {
        const heightPx = item.uSize * 54;
        const isSelected = item.instanceId === selectedItemId;

        rows.push(
          <div
            key={`item-${item.instanceId}`}
            draggable={mode !== 'cable'}
            onDragStart={(e) => handleInstalledDragStart(e, item)}
            onDragEnd={() => {
              setDragData(null);
              setHoverU(null);
            }}
            onClick={() => setSelectedItemId(item.instanceId)}
            className={`flex items-stretch border-b border-slate-800 select-none ${
              isSelected ? 'ring-2 ring-inset ring-sky-400 z-10' : ''
            }`}
          >
            {/* Coluna de U */}
            <div className="w-12 bg-slate-900 border-r border-slate-700 flex flex-col justify-between py-1.5 text-center text-xs font-mono text-slate-300">
              {Array.from({ length: item.uSize }).map((_, idx) => (
                <span key={idx}>U{u - idx}</span>
              ))}
            </div>

            {/* Chassi do Equipamento */}
            <div
              style={{ height: `${heightPx}px` }}
              className={`flex-1 bg-gradient-to-r ${item.color} border-l-4 px-3 flex items-center justify-between gap-2 cursor-pointer transition-all relative`}
            >
              {/* Esquerda: Alça Drag + LEDs + Marca/Modelo/Hostname */}
              <div className="flex items-center gap-2.5 min-w-0">
                {mode !== 'cable' && (
                  <span title="Arraste para mover de U" className="cursor-grab text-slate-400 hover:text-white">
                    <GripVertical size={16} />
                  </span>
                )}
                <div className="flex flex-col gap-1 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
                  <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                </div>
                <div className="truncate">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white truncate">{item.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/50 text-sky-300 font-semibold border border-white/10">
                      {item.brand}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-300 font-mono">
                      {item.uSize}U
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-300/80 truncate">
                    <span>{item.model}</span>
                    {item.ip && (
                      <span className="font-mono text-emerald-300 bg-emerald-950/70 px-1.5 rounded">
                        {item.ip}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Direita: Portas Interativas + Excluir */}
              <div className="flex items-center gap-2 shrink-0">
                {renderInteractivePorts(item)}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveEquipment(item.instanceId);
                  }}
                  className="p-1.5 rounded bg-black/40 text-slate-300 hover:bg-red-600 hover:text-white transition"
                  title="Remover equipamento do rack"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        );

        u -= item.uSize;
      } else {
        const currentU = u;
        const highlight = getDragHighlightState(currentU);

        rows.push(
          <div
            key={`empty-${currentU}`}
            onDragOver={(e) => handleSlotDragOver(e, currentU)}
            onDrop={(e) => handleSlotDrop(e, currentU)}
            className={`flex items-center h-[54px] border-b border-slate-800/70 transition-colors ${
              highlight === 'valid'
                ? 'bg-emerald-500/25 border-emerald-400'
                : highlight === 'invalid'
                ? 'bg-red-500/25 border-red-400'
                : 'hover:bg-slate-900/60'
            }`}
          >
            <div className="w-12 h-full bg-slate-900 border-r border-slate-700 flex items-center justify-center text-xs font-mono text-slate-500 select-none">
              U{currentU}
            </div>
            <div className="flex-1 px-4 flex items-center justify-between text-xs text-slate-600 select-none">
              <span>
                {highlight === 'valid'
                  ? `Solte aqui para instalar no U${currentU}`
                  : highlight === 'invalid'
                  ? `Espaço insuficiente / conflito no U${currentU}`
                  : `Arraste um equipamento para o U${currentU}`}
              </span>
              <span className="font-mono text-[10px] opacity-50">• •</span>
            </div>
          </div>
        );

        u -= 1;
      }
    }

    return rows;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 font-sans">
      {/* Barra Superior */}
      <header className="max-w-[1440px] mx-auto mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-600 rounded-xl shadow-lg shadow-sky-600/20">
            <Server size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              RackFlow Studio
              <span className="text-[11px] font-mono px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700 rounded-full">
                Drag & Drop + Patching
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Arraste switches, roteadores e OLTs para os Us e clique nas portas para conectar cabos
            </p>
          </div>
        </div>

        {/* Alternador de Modo + Exportar/Importar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-900 p-1 rounded-lg border border-slate-700 flex gap-1">
            <button
              type="button"
              onClick={() => {
                setMode('rack');
                setPendingPort(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                mode === 'rack' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Move size={14} /> Modo Montagem (Drag & Drop)
            </button>
            <button
              type="button"
              onClick={() => setMode('cable')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                mode === 'cable' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cable size={14} /> Modo Cabeamento ({cables.length})
            </button>
          </div>

          <button
            onClick={exportProject}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg border border-slate-700"
          >
            <Download size={14} /> Salvar JSON
          </button>
          <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg border border-slate-700 cursor-pointer">
            <Upload size={14} /> Abrir JSON
            <input type="file" accept=".json" onChange={importProject} className="hidden" />
          </label>
        </div>
      </header>

      {/* Banner de Feedback / Alertas */}
      {statusMessage.text && (
        <div
          className={`max-w-[1440px] mx-auto mb-4 px-4 py-2.5 rounded-lg border text-xs flex items-center justify-between ${
            statusMessage.type === 'error'
              ? 'bg-red-950/90 border-red-600 text-red-200'
              : 'bg-emerald-950/90 border-emerald-600 text-emerald-200'
          }`}
        >
          <span className="flex items-center gap-2">
            <AlertTriangle size={15} /> {statusMessage.text}
          </span>
          <button onClick={() => setStatusMessage({ type: '', text: '' })}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Grid Principal de 3 Colunas */}
      <main className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* COLUNA 1: Catálogo Drag & Drop + Controle de Cabeamento */}
        <div className="lg:col-span-3 space-y-4">
          {/* Painel de Cabeamento quando ativo */}
          {mode === 'cable' && (
            <div className="bg-amber-950/40 border border-amber-600/60 rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Cable size={15} /> Patching Visual Ativo
              </h2>
              <p className="text-[11px] text-amber-100/80">
                Clique em uma porta livre para iniciar o cabo e depois na porta de destino. Para remover um cabo, clique em uma porta conectada.
              </p>

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Tipo de Cabo</label>
                <select
                  value={selectedCableType}
                  onChange={(e) => setSelectedCableType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
                >
                  {CABLE_TYPES.map(ct => (
                    <option key={ct.id} value={ct.id}>
                      {ct.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Identificação / VLAN (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: VLAN 100 - Gerência"
                  value={cableLabel}
                  onChange={(e) => setCableLabel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
                />
              </div>

              {pendingPort && (
                <div className="p-2 rounded bg-sky-950 border border-sky-500 text-xs text-sky-200 flex items-center justify-between">
                  <span>
                    Origem: <b>{pendingPort.deviceLabel}</b> (P{pendingPort.portIndex})
                  </span>
                  <button onClick={() => setPendingPort(null)} className="text-sky-300 hover:text-white">
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Catálogo de Equipamentos Arrastáveis */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Catálogo de Hardware
            </h2>
            <p className="text-[11px] text-slate-500 mb-3">
              Arraste qualquer item abaixo e solte no U desejado do rack:
            </p>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {EQUIPMENT_CATALOG.map(eq => (
                <div
                  key={eq.id}
                  draggable
                  onDragStart={(e) => handleCatalogDragStart(e, eq)}
                  onDragEnd={() => {
                    setDragData(null);
                    setHoverU(null);
                  }}
                  className={`p-2.5 rounded-lg bg-gradient-to-r ${eq.color} border-l-4 border border-slate-700/60 cursor-grab active:cursor-grabbing hover:brightness-110 transition flex items-center justify-between`}
                >
                  <div>
                    <div className="text-xs font-bold text-white">{eq.category}</div>
                    <div className="text-[10px] text-slate-300">
                      {eq.defaultBrand} • {eq.portType}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/50 text-white">
                    {eq.uSize}U
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* COLUNA 2: Visualização Central do Rack + Camada SVG de Cabos */}
        <div className="lg:col-span-6">
          <div
            ref={rackContainerRef}
            className="relative bg-slate-900 border-4 border-slate-800 rounded-xl overflow-hidden shadow-2xl"
          >
            {/* Cabeçalho do Gabinete */}
            <div className="bg-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-700">
              <div>
                <span className="font-bold text-sm text-white block">{rackName}</span>
                <span className="text-[11px] text-slate-400">Marca: {rackBrand}</span>
              </div>
              <div className="text-right font-mono text-xs">
                <span className="text-sky-400 font-bold">{rackSize}U</span>
                <span className="block text-[11px] text-emerald-400">
                  {usedUs}U usados / {rackSize - usedUs}U livres
                </span>
              </div>
            </div>

            {/* Slots e Equipamentos */}
            <div className="bg-slate-950 relative">{renderRackSlots()}</div>

            {/* Camada SVG de Cabos Conectados */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
              {cables.map(cable => {
                const start = portCoords[`${cable.fromInstanceId}:${cable.fromPort}`];
                const end = portCoords[`${cable.toInstanceId}:${cable.toPort}`];
                if (!start || !end) return null;

                const style =
                  CABLE_TYPES.find(ct => ct.id === cable.cableTypeId) || CABLE_TYPES[0];
                const curveOffset = Math.max(45, Math.abs(end.y - start.y) * 0.45);
                const pathD = `M ${start.x} ${start.y} C ${start.x + curveOffset} ${
                  start.y + 20
                }, ${end.x + curveOffset} ${end.y + 20}, ${end.x} ${end.y}`;

                return (
                  <g key={cable.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#000000"
                      strokeWidth="5"
                      strokeOpacity="0.6"
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke={style.stroke}
                      strokeWidth="2.5"
                      strokeDasharray={style.dash}
                      strokeLinecap="round"
                    />
                    <circle cx={start.x} cy={start.y} r="3.5" fill={style.stroke} />
                    <circle cx={end.x} cy={end.y} r="3.5" fill={style.stroke} />
                  </g>
                );
              })}
            </svg>

            <div className="bg-slate-800 h-4 border-t border-slate-700" />
          </div>
        </div>

        {/* COLUNA 3: Inspetor (Editar Rack, Marca/Modelo do Equipamento e Lista de Cabos) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Configuração do Gabinete / Tamanho do Rack */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Configuração do Rack
            </h2>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Nome do Rack</label>
              <input
                type="text"
                value={rackName}
                onChange={(e) => setRackName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Fabricante / Tipo Gabinete</label>
              <input
                type="text"
                value={rackBrand}
                onChange={(e) => setRackBrand(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Tamanho Total em Us (4 a 60U)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="4"
                  max="60"
                  value={rackSizeInput}
                  onChange={(e) => setRackSizeInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyRackSize()}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={applyRackSize}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-xs font-medium rounded-lg"
                >
                  Aplicar
                </button>
              </div>
              <div className="flex gap-1.5 mt-2">
                {[12, 20, 24, 42, 48].map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setRackSizeInput(String(preset));
                      const highest = installedItems.reduce((m, i) => Math.max(m, i.startU), 0);
                      if (preset < highest) {
                        showAlert(
                          'error',
                          `Remova ou mova os itens acima do U${preset} antes de diminuir o rack.`
                        );
                      } else {
                        setRackSize(preset);
                      }
                    }}
                    className={`flex-1 py-1 text-[11px] font-mono rounded border ${
                      rackSize === preset
                        ? 'bg-sky-600 border-sky-400 text-white'
                        : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {preset}U
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Inspetor do Equipamento Selecionado */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Edit3 size={14} /> Propriedades do Equipamento
            </h2>

            {selectedItem ? (
              <div className="space-y-3">
                <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex justify-between">
                  <span>Posição: U{selectedItem.startU} ({selectedItem.uSize}U)</span>
                  <span>{selectedItem.ports} portas</span>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Hostname / Nome</label>
                  <input
                    type="text"
                    value={selectedItem.label}
                    onChange={(e) => updateSelectedItem('label', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Marca / Fabricante</label>
                  <select
                    value={selectedItem.brand}
                    onChange={(e) => updateSelectedItem('brand', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
                  >
                    {BRANDS.map(b => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Modelo do Hardware</label>
                  <input
                    type="text"
                    value={selectedItem.model}
                    onChange={(e) => updateSelectedItem('model', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">IP de Gerência</label>
                  <input
                    type="text"
                    placeholder="Ex: 192.168.88.1/24"
                    value={selectedItem.ip}
                    onChange={(e) => updateSelectedItem('ip', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Clique em qualquer equipamento no rack para editar sua marca, modelo, nome e IP.
              </p>
            )}
          </div>

          {/* Lista de Conexões / Cabos Ativos */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Enlaces Conectados</span>
              <span className="font-mono text-sky-400">{cables.length}</span>
            </h2>

            {cables.length === 0 ? (
              <p className="text-[11px] text-slate-500">Nenhum cabo conectado ainda.</p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {cables.map(cab => {
                  const devA = installedItems.find(i => i.instanceId === cab.fromInstanceId);
                  const devB = installedItems.find(i => i.instanceId === cab.toInstanceId);
                  const style = CABLE_TYPES.find(ct => ct.id === cab.cableTypeId);

                  return (
                    <div
                      key={cab.id}
                      className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] flex items-center justify-between gap-2"
                    >
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: style?.stroke }}
                          />
                          <span className="font-semibold text-slate-200 truncate">
                            {devA?.label} [P{cab.fromPort}] ↔ {devB?.label} [P{cab.toPort}]
                          </span>
                        </div>
                        {cab.label && (
                          <span className="text-[10px] text-slate-400 ml-4 block">{cab.label}</span>
                        )}
                      </div>
                      <button
                        onClick={() => setCables(prev => prev.filter(c => c.id !== cab.id))}
                        className="text-slate-500 hover:text-red-400 shrink-0"
                        title="Desconectar cabo"
                      >
                        <Unplug size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}