import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Server, Trash2, Download, Upload, Cable, Edit3,
  X, AlertTriangle, Move, Unplug, Eye, EyeOff,
  Filter, Zap, RotateCcw, PlusCircle, CheckCircle2,
  Settings2, FileText
} from 'lucide-react';
import {
  STORAGE_KEY, CUSTOM_CATALOG_KEY, BRANDS, CHASSIS_STYLES,
  DEFAULT_CATALOG, CABLE_TYPES, INITIAL_STATE
} from './data/hardwareData';
import PatchCordGraphic from './components/PatchCordGraphic';
import RealisticChassis from './components/RealisticChassis';
import EquipmentModal from './components/EquipmentModal';
import PortConfigPanel from './components/PortConfigPanel';
import AsBuiltReport from './components/AsBuiltReport';

export default function App() {
  const loadSavedProject = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignora
    }
    return INITIAL_STATE;
  };

  const loadCustomCatalog = () => {
    try {
      const raw = localStorage.getItem(CUSTOM_CATALOG_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignora
    }
    return [];
  };

  const saved = loadSavedProject();

  const [rackName, setRackName] = useState(saved.rackName);
  const [rackBrand, setRackBrand] = useState(saved.rackBrand);
  const [rackSize, setRackSize] = useState(saved.rackSize);
  const [rackSizeInput, setRackSizeInput] = useState(String(saved.rackSize));
  const [installedItems, setInstalledItems] = useState(saved.installedItems);
  const [cables, setCables] = useState(saved.cables);
  const [portConfigs, setPortConfigs] = useState(saved.portConfigs || {});
  const [customCatalog, setCustomCatalog] = useState(loadCustomCatalog);

  // Modos: 'rack' (Drag&Drop) | 'cable' (Patching) | 'port' (Config L2/L3) | 'asbuilt' (Relatório)
  const [mode, setMode] = useState('rack');
  const [cableFilter, setCableFilter] = useState('all');
  const [selectedCableType, setSelectedCableType] = useState(CABLE_TYPES[0].id);
  const [cableLabel, setCableLabel] = useState('');
  const [pendingPort, setPendingPort] = useState(null);
  const [selectedPort, setSelectedPort] = useState(null); // { instanceId, portKey, portLabel }
  const [selectedItemId, setSelectedItemId] = useState(saved.installedItems[1]?.instanceId || null);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [lastSavedTime, setLastSavedTime] = useState('Auto-save ativo');
  const [showCreatorModal, setShowCreatorModal] = useState(false);

  const [dragData, setDragData] = useState(null);
  const [hoverU, setHoverU] = useState(null);

  const rackContainerRef = useRef(null);
  const portRefs = useRef({});
  const [portCoords, setPortCoords] = useState({});

  const fullCatalog = [...customCatalog, ...DEFAULT_CATALOG];

  useEffect(() => {
    try {
      const payload = { rackName, rackBrand, rackSize, installedItems, cables, portConfigs };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastSavedTime(`Salvo às ${now}`);
    } catch {
      // ignora
    }
  }, [rackName, rackBrand, rackSize, installedItems, cables, portConfigs]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_CATALOG_KEY, JSON.stringify(customCatalog));
    } catch {
      // ignora
    }
  }, [customCatalog]);

  const showAlert = (type, text) => {
    setStatusMessage({ type, text });
    if (type === 'success') {
      setTimeout(() => setStatusMessage({ type: '', text: '' }), 3500);
    }
  };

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
    if (mode === 'asbuilt') return;
    updatePortCoordinates();
    const timer = setTimeout(updatePortCoordinates, 120);
    window.addEventListener('resize', updatePortCoordinates);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updatePortCoordinates);
    };
  }, [installedItems, rackSize, cables, cableFilter, mode, updatePortCoordinates]);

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
        `Há equipamento instalado no U${highestOccupiedU}. Remova ou mova-o antes de diminuir o rack para ${parsed}U.`
      );
      setRackSizeInput(String(rackSize));
      return;
    }
    setRackSize(parsed);
    setRackSizeInput(String(parsed));
    showAlert('success', `Tamanho do rack atualizado para ${parsed}U.`);
  };

  const handleCatalogDragStart = (e, catalogItem) => {
    setDragData({ source: 'catalog', item: catalogItem });
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleInstalledDragStart = (e, installedItem) => {
    if (mode !== 'rack') {
      e.preventDefault();
      return;
    }
    setDragData({ source: 'installed', item: installedItem, instanceId: installedItem.instanceId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSlotDragOver = (e, uNumber) => {
    e.preventDefault();
    if (hoverU !== uNumber) setHoverU(uNumber);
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
      const count = installedItems.length + 1;
      const newItem = {
        instanceId: newId,
        startU: targetU,
        uSize: dragData.item.uSize,
        category: dragData.item.category,
        brand: dragData.item.defaultBrand,
        model: dragData.item.defaultModel,
        label: `DEV-${String(count).padStart(2, '0')}`,
        type: dragData.item.type,
        hasLcd: dragData.item.hasLcd ?? false,
        hasConsole: dragData.item.hasConsole ?? false,
        rj45Ports: dragData.item.rj45Ports ?? 0,
        sfpPorts: dragData.item.sfpPorts ?? 0,
        watts: dragData.item.watts ?? 0,
        styleId: dragData.item.styleId || 'cisco-dark',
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

  const handleRemoveEquipment = (instanceId) => {
    setInstalledItems(prev => prev.filter(i => i.instanceId !== instanceId));
    setCables(prev =>
      prev.filter(c => c.fromInstanceId !== instanceId && c.toInstanceId !== instanceId)
    );
    if (selectedItemId === instanceId) setSelectedItemId(null);
    if (pendingPort?.instanceId === instanceId) setPendingPort(null);
    if (selectedPort?.instanceId === instanceId) setSelectedPort(null);
    showAlert('success', 'Equipamento e cabos vinculados foram removidos.');
  };

  const updateSelectedItem = (field, value) => {
    setInstalledItems(prev =>
      prev.map(item =>
        item.instanceId === selectedItemId ? { ...item, [field]: value } : item
      )
    );
  };

  const updatePortCount = (portCategory, rawValue) => {
    if (!selectedItemId) return;
    const maxLimit = portCategory === 'rj45' ? 48 : 24;
    const newCount = Math.max(0, Math.min(maxLimit, parseInt(rawValue, 10) || 0));

    setInstalledItems(prev =>
      prev.map(item => {
        if (item.instanceId !== selectedItemId) return item;
        return portCategory === 'rj45'
          ? { ...item, rj45Ports: newCount }
          : { ...item, sfpPorts: newCount };
      })
    );

    setCables(prev =>
      prev.filter(cab => {
        const checkEndpoint = (instId, portKey) => {
          if (instId !== selectedItemId) return true;
          const [prefix, numStr] = portKey.split('-');
          const portIndex = parseInt(numStr, 10);
          if (prefix === portCategory && portIndex > newCount) return false;
          return true;
        };
        return (
          checkEndpoint(cab.fromInstanceId, cab.fromPort) &&
          checkEndpoint(cab.toInstanceId, cab.toPort)
        );
      })
    );
  };

  const handleSavePortConfig = (instanceId, portKey, data) => {
    setPortConfigs(prev => ({
      ...prev,
      [`${instanceId}:${portKey}`]: data
    }));
  };

  // Clique em uma porta: comporta-se conforme o modo ativo ('cable' ou 'port'/'rack')
  const handlePortClick = (e, item, portKey, portLabel) => {
    e.stopPropagation();
    setSelectedItemId(item.instanceId);

    // Se estiver no Modo Configuração de Porta (L2/L3), abre o inspetor lógico da porta
    if (mode === 'port') {
      setSelectedPort({ instanceId: item.instanceId, portKey, portLabel });
      return;
    }

    const existingCable = cables.find(
      c =>
        (c.fromInstanceId === item.instanceId && c.fromPort === portKey) ||
        (c.toInstanceId === item.instanceId && c.toPort === portKey)
    );

    if (existingCable) {
      if (mode === 'cable') {
        setCables(prev => prev.filter(c => c.id !== existingCable.id));
        showAlert('success', `Cabo desconectado de ${item.label} (${portLabel}).`);
      } else {
        // No modo montagem, clicar numa porta abre a configuração lógica dela
        setSelectedPort({ instanceId: item.instanceId, portKey, portLabel });
      }
      return;
    }

    if (mode !== 'cable') {
      setMode('cable');
      setPendingPort({ instanceId: item.instanceId, portKey, portLabel, deviceLabel: item.label });
      showAlert('success', `Origem: ${item.label} [${portLabel}]. Clique na porta destino.`);
      return;
    }

    if (!pendingPort) {
      setPendingPort({ instanceId: item.instanceId, portKey, portLabel, deviceLabel: item.label });
      return;
    }

    if (pendingPort.instanceId === item.instanceId && pendingPort.portKey === portKey) {
      setPendingPort(null);
      showAlert('error', 'Conexão cancelada.');
      return;
    }

    const newCable = {
      id: `cab-${Date.now()}`,
      fromInstanceId: pendingPort.instanceId,
      fromPort: pendingPort.portKey,
      toInstanceId: item.instanceId,
      toPort: portKey,
      cableTypeId: selectedCableType,
      label: cableLabel.trim()
    };

    setCables(prev => [...prev, newCable]);
    setPendingPort(null);
    setCableLabel('');
    showAlert('success', `Conectado: ${pendingPort.deviceLabel} [${pendingPort.portLabel}] ↔ ${item.label} [${portLabel}]`);
  };

  const resetToDefault = () => {
    localStorage.removeItem(STORAGE_KEY);
    setRackName(INITIAL_STATE.rackName);
    setRackBrand(INITIAL_STATE.rackBrand);
    setRackSize(INITIAL_STATE.rackSize);
    setRackSizeInput(String(INITIAL_STATE.rackSize));
    setInstalledItems(INITIAL_STATE.installedItems);
    setCables(INITIAL_STATE.cables);
    setPortConfigs({});
    setPendingPort(null);
    setSelectedPort(null);
    showAlert('success', 'Laboratório restaurado para o padrão.');
  };

  const exportProject = () => {
    const payload = JSON.stringify(
      { rackName, rackBrand, rackSize, installedItems, cables, portConfigs },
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
          setPortConfigs(data.portConfigs || {});
          setPendingPort(null);
          setSelectedPort(null);
          showAlert('success', 'Projeto importado com sucesso!');
        }
      } catch {
        showAlert('error', 'Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
  };

  const selectedItem = installedItems.find(i => i.instanceId === selectedItemId) || null;
  const usedUs = installedItems.reduce((sum, i) => sum + i.uSize, 0);
  const totalWatts = installedItems.reduce((sum, i) => sum + (Number(i.watts) || 0), 0);

  // Dados auxiliares para o painel de configuração da porta selecionada
  const inspectedDevice = selectedPort
    ? installedItems.find(i => i.instanceId === selectedPort.instanceId)
    : null;
  const inspectedCable = selectedPort
    ? cables.find(
        c =>
          (c.fromInstanceId === selectedPort.instanceId && c.fromPort === selectedPort.portKey) ||
          (c.toInstanceId === selectedPort.instanceId && c.toPort === selectedPort.portKey)
      )
    : null;
  const inspectedPeer = inspectedCable
    ? installedItems.find(
        i =>
          i.instanceId ===
          (inspectedCable.fromInstanceId === selectedPort.instanceId
            ? inspectedCable.toInstanceId
            : inspectedCable.fromInstanceId)
      )
    : null;

  const visibleCables = cables.filter(cab => {
    if (cableFilter === 'none') return false;
    if (cableFilter === 'selected') {
      if (!selectedItemId) return false;
      return cab.fromInstanceId === selectedItemId || cab.toInstanceId === selectedItemId;
    }
    return true;
  });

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

  const renderRackSlots = () => {
    const rows = [];
    let u = rackSize;

    while (u >= 1) {
      const item = installedItems.find(i => i.startU === u);

      if (item) {
        rows.push(
          <RealisticChassis
            key={`item-${item.instanceId}`}
            item={item}
            uTop={u}
            isSelected={item.instanceId === selectedItemId}
            mode={mode}
            cables={cables}
            portConfigs={portConfigs}
            selectedPort={selectedPort}
            pendingPort={pendingPort}
            portRefs={portRefs}
            onSelect={setSelectedItemId}
            onDragStart={handleInstalledDragStart}
            onDragEnd={() => {
              setDragData(null);
              setHoverU(null);
            }}
            onPortClick={handlePortClick}
            onRemove={handleRemoveEquipment}
          />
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
            className={`flex items-stretch h-[62px] border-b border-zinc-900 transition-colors ${
              highlight === 'valid'
                ? 'bg-emerald-500/25 border-emerald-400'
                : highlight === 'invalid'
                ? 'bg-red-500/25 border-red-400'
                : 'hover:bg-zinc-900/70'
            }`}
          >
            <div className="w-11 bg-zinc-900 border-r border-zinc-700 flex items-center justify-center text-[11px] font-mono text-zinc-500 select-none">
              U{currentU}
            </div>
            <div className="w-4 bg-zinc-900/90 border-r border-zinc-800 flex flex-col justify-around items-center py-1">
              <span className="w-1.5 h-1.5 bg-black border border-zinc-700" />
              <span className="w-1.5 h-1.5 bg-black border border-zinc-700" />
              <span className="w-1.5 h-1.5 bg-black border border-zinc-700" />
            </div>
            <div className="flex-1 px-4 flex items-center justify-between text-xs text-zinc-600 select-none bg-zinc-950/90">
              <span>
                {highlight === 'valid'
                  ? `Solte aqui para parafusar no U${currentU}`
                  : highlight === 'invalid'
                  ? `Conflito / Espaço insuficiente no U${currentU}`
                  : `Espaço Livre — U${currentU}`}
              </span>
            </div>
            <div className="w-4 bg-zinc-900/90 border-l border-zinc-800 flex flex-col justify-around items-center py-1">
              <span className="w-1.5 h-1.5 bg-black border border-zinc-700" />
              <span className="w-1.5 h-1.5 bg-black border border-zinc-700" />
              <span className="w-1.5 h-1.5 bg-black border border-zinc-700" />
            </div>
          </div>
        );
        u -= 1;
      }
    }
    return rows;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 font-sans print:bg-white print:p-0">
      {/* Cabeçalho Principal (Oculto na impressão do As-Built) */}
      <header className="max-w-[1520px] mx-auto mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-600 rounded-xl shadow-lg shadow-sky-600/20">
            <Server size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              RackFlow Studio
              <span className="text-[11px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-700 rounded-full">
                Fase 2 • Engenharia L1/L2/L3
              </span>
            </h1>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <CheckCircle2 size={12} className="text-emerald-400" /> {lastSavedTime}
            </p>
          </div>
        </div>

        {/* Barra de Modos de Operação */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-900 p-1 rounded-lg border border-slate-700 flex flex-wrap gap-1">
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
              <Move size={14} /> 1. Montagem
            </button>
            <button
              type="button"
              onClick={() => setMode('cable')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                mode === 'cable' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cable size={14} /> 2. Cabeamento ({cables.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('port');
                setPendingPort(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                mode === 'port' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Settings2 size={14} /> 3. Config. Portas (VLAN/IP)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('asbuilt');
                setPendingPort(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                mode === 'asbuilt' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText size={14} /> 4. Relatório As-Built / De-Para
            </button>
          </div>

          <button
            onClick={exportProject}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg border border-slate-700"
          >
            <Download size={14} /> JSON
          </button>
          <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg border border-slate-700 cursor-pointer">
            <Upload size={14} /> Abrir
            <input type="file" accept=".json" onChange={importProject} className="hidden" />
          </label>
          <button
            onClick={resetToDefault}
            className="flex items-center gap-1.5 px-2.5 py-2 bg-slate-900 hover:bg-red-950/60 text-slate-400 hover:text-red-300 text-xs rounded-lg border border-slate-800"
            title="Restaurar padrão"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </header>

      {statusMessage.text && mode !== 'asbuilt' && (
        <div
          className={`max-w-[1520px] mx-auto mb-4 px-4 py-2.5 rounded-lg border text-xs flex items-center justify-between ${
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

      {/* Visualização 4: Relatório Executivo As-Built & Tabela De-Para */}
      {mode === 'asbuilt' ? (
        <AsBuiltReport
          rackName={rackName}
          rackBrand={rackBrand}
          rackSize={rackSize}
          installedItems={installedItems}
          cables={cables}
          portConfigs={portConfigs}
          onBack={() => setMode('rack')}
        />
      ) : (
        /* Grid 3 Colunas Padrão */
        <main className="max-w-[1520px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* COLUNA 1: Patch Cords + Catálogo */}
          <div className="lg:col-span-3 space-y-4">
            <div
              className={`rounded-xl p-4 border transition ${
                mode === 'cable'
                  ? 'bg-amber-950/30 border-amber-500/70'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Cable size={14} /> Patch Cords Reais
                </h2>
                {mode !== 'cable' && (
                  <button onClick={() => setMode('cable')} className="text-[10px] text-sky-400 hover:underline">
                    Ativar cabeamento
                  </button>
                )}
              </div>

              <div className="space-y-1.5 mb-3">
                {CABLE_TYPES.map(ct => {
                  const active = selectedCableType === ct.id;
                  return (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => {
                        setSelectedCableType(ct.id);
                        setMode('cable');
                      }}
                      className={`w-full p-2 rounded-lg border text-left transition flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-slate-800 border-amber-400 ring-1 ring-amber-400/50'
                          : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{ct.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{ct.sub}</div>
                      </div>
                      <PatchCordGraphic kind={ct.graphic} />
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                placeholder="Etiqueta / Tag do Cabo (Ex: TRUNK-01)"
                value={cableLabel}
                onChange={(e) => setCableLabel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
              />

              {pendingPort && (
                <div className="mt-2 p-2 rounded bg-sky-950 border border-sky-500 text-xs text-sky-200 flex items-center justify-between">
                  <span>
                    Origem: <b>{pendingPort.deviceLabel}</b> [{pendingPort.portLabel}]
                  </span>
                  <button onClick={() => setPendingPort(null)} className="text-sky-300 hover:text-white">
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Catálogo de Hardware
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreatorModal(true)}
                  className="flex items-center gap-1 px-2 py-1 bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-medium rounded-md transition"
                >
                  <PlusCircle size={13} /> Criar Novo
                </button>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {fullCatalog.map(eq => {
                  const st = CHASSIS_STYLES.find(s => s.id === eq.styleId) || CHASSIS_STYLES[1];
                  return (
                    <div
                      key={eq.id}
                      draggable
                      onDragStart={(e) => handleCatalogDragStart(e, eq)}
                      onDragEnd={() => {
                        setDragData(null);
                        setHoverU(null);
                      }}
                      className={`p-2.5 rounded-lg bg-gradient-to-r ${st.bg} border-l-4 ${st.accent} border border-slate-700/60 cursor-grab active:cursor-grabbing hover:brightness-110 transition flex items-center justify-between gap-2`}
                    >
                      <div className="min-w-0">
                        <div className={`text-xs font-bold truncate flex items-center gap-1.5 ${st.text}`}>
                          {eq.category}
                        </div>
                        <div className={`text-[10px] truncate ${st.subtext}`}>
                          {eq.defaultBrand} • {eq.rj45Ports ?? 0} RJ45 / {eq.sfpPorts ?? 0} SFP
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/70 text-white">
                          {eq.uSize}U
                        </span>
                        {eq.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCustomCatalog(prev => prev.filter(c => c.id !== eq.id));
                            }}
                            className="p-1 text-slate-400 hover:text-red-400"
                            title="Excluir do catálogo"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* COLUNA 2: Rack Central Realista */}
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                <Filter size={14} className="text-sky-400" /> Cabos Visíveis:
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setCableFilter('all')}
                  className={`px-2.5 py-1 rounded text-xs transition flex items-center gap-1 ${
                    cableFilter === 'all'
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <Eye size={13} /> Todos ({cables.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCableFilter('selected')}
                  className={`px-2.5 py-1 rounded text-xs transition ${
                    cableFilter === 'selected'
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  Só do Selecionado
                </button>
                <button
                  type="button"
                  onClick={() => setCableFilter('none')}
                  className={`px-2.5 py-1 rounded text-xs transition flex items-center gap-1 ${
                    cableFilter === 'none'
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <EyeOff size={13} /> Ocultar
                </button>
              </div>
            </div>

            {mode === 'port' && (
              <div className="bg-cyan-950/60 border border-cyan-500/50 rounded-lg px-3 py-2 text-xs text-cyan-200 flex items-center justify-between">
                <span>
                  <b>Modo Configuração Lógica Ativo:</b> Clique em qualquer porta (RJ45 ou SFP) no rack para definir VLANs, IP e Descrição.
                </span>
              </div>
            )}

            <div
              ref={rackContainerRef}
              className="relative bg-zinc-900 border-4 border-zinc-800 rounded-xl overflow-hidden shadow-2xl"
            >
              <div className="bg-zinc-800 px-4 py-3 flex items-center justify-between border-b border-zinc-700">
                <div>
                  <span className="font-bold text-sm text-white block">{rackName}</span>
                  <span className="text-[11px] text-zinc-400">Gabinete: {rackBrand}</span>
                </div>
                <div className="flex items-center gap-4 text-right font-mono text-xs">
                  <div>
                    <span className="text-amber-400 font-bold flex items-center justify-end gap-1">
                      <Zap size={13} /> {totalWatts}W
                    </span>
                    <span className="block text-[10px] text-zinc-400">
                      ~{Math.round(totalWatts * 3.412)} BTU/h
                    </span>
                  </div>
                  <div>
                    <span className="text-sky-400 font-bold">{rackSize}U</span>
                    <span className="block text-[11px] text-emerald-400">
                      {usedUs}U usados / {rackSize - usedUs}U livres
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-950 relative">{renderRackSlots()}</div>

              <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
                {visibleCables.map(cable => {
                  const start = portCoords[`${cable.fromInstanceId}:${cable.fromPort}`];
                  const end = portCoords[`${cable.toInstanceId}:${cable.toPort}`];
                  if (!start || !end) return null;

                  const style =
                    CABLE_TYPES.find(ct => ct.id === cable.cableTypeId) || CABLE_TYPES[0];
                  const curveOffset = Math.max(40, Math.abs(end.y - start.y) * 0.42);
                  const pathD = `M ${start.x} ${start.y} C ${start.x + curveOffset} ${
                    start.y + 18
                  }, ${end.x + curveOffset} ${end.y + 18}, ${end.x} ${end.y}`;

                  return (
                    <g key={cable.id}>
                      <path d={pathD} fill="none" stroke="#000000" strokeWidth="5" strokeOpacity="0.65" />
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

              <div className="bg-zinc-800 h-4 border-t border-zinc-700" />
            </div>
          </div>

          {/* COLUNA 3: Inspetor de Porta L2/L3 + Configuração do Rack + Editar Equipamento */}
          <div className="lg:col-span-3 space-y-4">
            {/* Painel de Configuração Lógica da Porta (Aparece ao selecionar uma porta) */}
            {selectedPort && inspectedDevice && (
              <PortConfigPanel
                device={inspectedDevice}
                portKey={selectedPort.portKey}
                portLabel={selectedPort.portLabel}
                portConfig={portConfigs[`${selectedPort.instanceId}:${selectedPort.portKey}`]}
                connectedCable={inspectedCable}
                peerDevice={inspectedPeer}
                onSaveConfig={handleSavePortConfig}
                onDisconnectCable={(cabId) => {
                  setCables(prev => prev.filter(c => c.id !== cabId));
                  showAlert('success', 'Cabo desconectado.');
                }}
                onClose={() => setSelectedPort(null)}
              />
            )}

            {/* Configuração do Rack */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Configuração do Rack
              </h2>

              <div className="grid grid-cols-2 gap-2">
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
                  <label className="block text-[11px] text-slate-400 mb-1">Marca Gabinete</label>
                  <input
                    type="text"
                    value={rackBrand}
                    onChange={(e) => setRackBrand(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Tamanho em Us (4 a 60U)</label>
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
              </div>
            </div>

            {/* Inspetor do Equipamento Selecionado */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Edit3 size={14} /> Editar Equipamento
              </h2>

              {selectedItem ? (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Hostname / Identificação</label>
                    <input
                      type="text"
                      value={selectedItem.label}
                      onChange={(e) => updateSelectedItem('label', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Marca</label>
                      <select
                        value={selectedItem.brand}
                        onChange={(e) => updateSelectedItem('brand', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
                      >
                        {BRANDS.map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Modelo</label>
                      <input
                        type="text"
                        value={selectedItem.model}
                        onChange={(e) => updateSelectedItem('model', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  {/* Controle Dinâmico de Portas RJ45 e SFP */}
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5">
                    <span className="text-[11px] font-bold text-sky-400 block">
                      Quantidade de Portas Físicas
                    </span>

                    <div>
                      <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                        <span>Portas RJ45:</span>
                        <span className="font-mono font-bold text-white">{selectedItem.rj45Ports ?? 0}</span>
                      </div>
                      <div className="flex gap-1">
                        {[0, 8, 16, 24, 48].map(n => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => updatePortCount('rj45', n)}
                            className={`flex-1 py-1 text-[10px] font-mono rounded border ${
                              (selectedItem.rj45Ports ?? 0) === n
                                ? 'bg-sky-600 border-sky-400 text-white'
                                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                        <input
                          type="number"
                          min="0"
                          max="48"
                          value={selectedItem.rj45Ports ?? 0}
                          onChange={(e) => updatePortCount('rj45', e.target.value)}
                          className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 text-[11px] font-mono text-center"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                        <span>Portas SFP / PON:</span>
                        <span className="font-mono font-bold text-amber-300">{selectedItem.sfpPorts ?? 0}</span>
                      </div>
                      <div className="flex gap-1">
                        {[0, 2, 4, 8, 16].map(n => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => updatePortCount('sfp', n)}
                            className={`flex-1 py-1 text-[10px] font-mono rounded border ${
                              (selectedItem.sfpPorts ?? 0) === n
                                ? 'bg-amber-600 border-amber-400 text-white'
                                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                        <input
                          type="number"
                          min="0"
                          max="24"
                          value={selectedItem.sfpPorts ?? 0}
                          onChange={(e) => updatePortCount('sfp', e.target.value)}
                          className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 text-[11px] font-mono text-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">IP de Gerência</label>
                      <input
                        type="text"
                        placeholder="10.0.0.1"
                        value={selectedItem.ip}
                        onChange={(e) => updateSelectedItem('ip', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Consumo (Watts)</label>
                      <input
                        type="number"
                        min="0"
                        value={selectedItem.watts ?? 0}
                        onChange={(e) => updateSelectedItem('watts', parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Chassi / Visual</label>
                    <select
                      value={selectedItem.styleId || 'cisco-dark'}
                      onChange={(e) => updateSelectedItem('styleId', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      {CHASSIS_STYLES.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Clique em qualquer equipamento no rack para editar portas RJ45/SFP, marca, modelo e IP.
                </p>
              )}
            </div>

            {/* Enlaces Conectados */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Enlaces Conectados</span>
                <span className="font-mono text-sky-400">{cables.length}</span>
              </h2>

              {cables.length === 0 ? (
                <p className="text-[11px] text-slate-500">Nenhum cabo conectado.</p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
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
                              {devA?.label} [{cab.fromPort.toUpperCase()}] ↔ {devB?.label} [{cab.toPort.toUpperCase()}]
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
      )}

      <EquipmentModal
        isOpen={showCreatorModal}
        onClose={() => setShowCreatorModal(false)}
        onCreate={(created) => {
          setCustomCatalog(prev => [created, ...prev]);
          showAlert('success', `"${created.category}" adicionado ao catálogo!`);
        }}
      />
    </div>
  );
}