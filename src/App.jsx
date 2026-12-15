import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Server, Plus, Trash2, Download, Upload, Cable, Edit3,
  X, AlertTriangle, GripVertical, Move, Unplug, Eye, EyeOff,
  Filter, Zap, RotateCcw, PlusCircle, CheckCircle2
} from 'lucide-react';

const STORAGE_KEY = 'rackflow_project_v1';
const CUSTOM_CATALOG_KEY = 'rackflow_custom_catalog_v1';

const BRANDS = [
  'MikroTik', 'Cisco', 'Ubiquiti', 'Huawei', 'Datacom',
  'Intelbras', 'TP-Link', 'Furukawa', 'Dell', 'Optfocus', 'Genérico'
];

const CHASSIS_COLORS = [
  { name: 'Azul (Roteador)', value: 'from-blue-950 to-slate-900 border-blue-500' },
  { name: 'Esmeralda (Switch)', value: 'from-emerald-950 to-slate-900 border-emerald-500' },
  { name: 'Roxo (OLT / Fibra)', value: 'from-purple-950 to-slate-900 border-purple-500' },
  { name: 'Vermelho (Firewall)', value: 'from-red-950 to-slate-900 border-red-500' },
  { name: 'Âmbar (DIO / Energia)', value: 'from-amber-950 to-zinc-900 border-amber-500' },
  { name: 'Índigo (Servidor)', value: 'from-indigo-950 to-slate-900 border-indigo-500' },
  { name: 'Cinza Aço (Patch Panel)', value: 'from-zinc-800 to-zinc-900 border-zinc-400' },
];

const DEFAULT_CATALOG = [
  {
    id: 'router-1u',
    category: 'Roteador de Borda',
    defaultBrand: 'MikroTik',
    defaultModel: 'RB5009 / CCR2004',
    uSize: 1,
    type: 'router',
    rj45Ports: 8,
    sfpPorts: 2,
    watts: 35,
    color: 'from-blue-950 to-slate-900 border-blue-500'
  },
  {
    id: 'switch-24-1u',
    category: 'Switch L2/L3 24P + 4 SFP+',
    defaultBrand: 'Cisco',
    defaultModel: 'Catalyst 2960-X 24P',
    uSize: 1,
    type: 'switch',
    rj45Ports: 24,
    sfpPorts: 4,
    watts: 65,
    color: 'from-emerald-950 to-slate-900 border-emerald-500'
  },
  {
    id: 'switch-48-2u',
    category: 'Switch Core 48P PoE+',
    defaultBrand: 'Ubiquiti',
    defaultModel: 'UniFi Pro 48 PoE',
    uSize: 2,
    type: 'switch',
    rj45Ports: 48,
    sfpPorts: 4,
    watts: 370,
    color: 'from-emerald-950 to-slate-900 border-emerald-500'
  },
  {
    id: 'olt-1u',
    category: 'OLT GPON 8 Portas',
    defaultBrand: 'Huawei',
    defaultModel: 'MA5800-X2 / Mini OLT',
    uSize: 1,
    type: 'olt',
    rj45Ports: 2,
    sfpPorts: 8,
    watts: 75,
    color: 'from-purple-950 to-slate-900 border-purple-500'
  },
  {
    id: 'firewall-1u',
    category: 'Firewall / Appliance',
    defaultBrand: 'Dell',
    defaultModel: 'OPNsense / VyOS 1U',
    uSize: 1,
    type: 'firewall',
    rj45Ports: 6,
    sfpPorts: 2,
    watts: 45,
    color: 'from-red-950 to-slate-900 border-red-500'
  },
  {
    id: 'patch-1u',
    category: 'Patch Panel 24P Cat6',
    defaultBrand: 'Furukawa',
    defaultModel: 'SohoPlus Cat6 24P',
    uSize: 1,
    type: 'patch',
    rj45Ports: 24,
    sfpPorts: 0,
    watts: 0,
    color: 'from-zinc-800 to-zinc-900 border-zinc-400'
  },
  {
    id: 'dio-1u',
    category: 'DIO Fibra Óptica 12FO',
    defaultBrand: 'Furukawa',
    defaultModel: 'DIO B48 LC-APC',
    uSize: 1,
    type: 'dio',
    rj45Ports: 0,
    sfpPorts: 12,
    watts: 0,
    color: 'from-amber-950 to-zinc-900 border-amber-500'
  },
  {
    id: 'organizer-1u',
    category: 'Guia de Cabos Horizontal',
    defaultBrand: 'Genérico',
    defaultModel: 'Calha 1U 19"',
    uSize: 1,
    type: 'organizer',
    rj45Ports: 0,
    sfpPorts: 0,
    watts: 0,
    color: 'from-neutral-900 to-neutral-950 border-neutral-600'
  },
  {
    id: 'server-2u',
    category: 'Servidor Rack 2U',
    defaultBrand: 'Dell',
    defaultModel: 'PowerEdge R740',
    uSize: 2,
    type: 'server',
    rj45Ports: 4,
    sfpPorts: 2,
    watts: 450,
    color: 'from-indigo-950 to-slate-900 border-indigo-500'
  }
];

// Ilustrações vetoriais realistas dos conectores de Patch Cord
const PatchCordGraphic = ({ kind }) => {
  if (kind === 'rj45-blue' || kind === 'rj45-yellow' || kind === 'rj45-red') {
    const jacket =
      kind === 'rj45-blue' ? '#0284c7' : kind === 'rj45-yellow' ? '#eab308' : '#dc2626';
    const boot =
      kind === 'rj45-blue' ? '#0369a1' : kind === 'rj45-yellow' ? '#ca8a04' : '#991b1b';
    return (
      <svg viewBox="0 0 120 36" className="w-24 h-7 shrink-0">
        {/* Cabo trançado */}
        <path d="M 0 18 Q 22 14, 42 18" stroke={jacket} strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* Capa protetora (Boot) */}
        <path d="M 38 11 L 64 10 L 64 26 L 38 25 Z" fill={boot} rx="2" />
        {/* Corpo cristal RJ45 */}
        <rect x="64" y="9" width="34" height="18" rx="2" fill="#e2e8f0" fillOpacity="0.85" stroke="#94a3b8" strokeWidth="1" />
        {/* Trava superior */}
        <path d="M 68 9 L 84 4 L 87 6 L 73 9 Z" fill="#cbd5e1" />
        {/* 8 Pinos Dourados */}
        {[11, 13, 15, 17, 19, 21, 23, 25].map((y, idx) => (
          <rect key={idx} x="90" y={y} width="7" height="1.2" fill="#f59e0b" />
        ))}
      </svg>
    );
  }

  if (kind === 'fiber-lc') {
    return (
      <svg viewBox="0 0 120 36" className="w-24 h-7 shrink-0">
        {/* Fibra Amarela Monomodo Duplex */}
        <path d="M 0 14 Q 20 12, 42 14" stroke="#facc15" strokeWidth="3.5" fill="none" />
        <path d="M 0 22 Q 20 24, 42 22" stroke="#facc15" strokeWidth="3.5" fill="none" />
        {/* Trava duplex */}
        <rect x="40" y="9" width="14" height="18" rx="1.5" fill="#1e293b" />
        {/* Corpo Verde LC/APC */}
        <rect x="54" y="8" width="32" height="9" rx="1" fill="#16a34a" />
        <rect x="54" y="19" width="32" height="9" rx="1" fill="#16a34a" />
        {/* Ferrolhos cerâmicos brancos */}
        <rect x="86" y="10.5" width="12" height="4" rx="1" fill="#f8fafc" />
        <rect x="86" y="21.5" width="12" height="4" rx="1" fill="#f8fafc" />
      </svg>
    );
  }

  // DAC SFP+ Twinax
  return (
    <svg viewBox="0 0 120 36" className="w-24 h-7 shrink-0">
      {/* Cabo Twinax Grosso Preto */}
      <path d="M 0 18 Q 20 16, 40 18" stroke="#334155" strokeWidth="7" fill="none" />
      {/* Alça de extração azul */}
      <path d="M 38 14 L 26 8 L 28 6 L 42 12 Z" fill="#38bdf8" />
      {/* Carcaça metálica SFP+ */}
      <rect x="40" y="8" width="54" height="20" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
      <rect x="50" y="12" width="24" height="12" fill="#64748b" />
      {/* Conector Edge Gold */}
      <rect x="94" y="11" width="10" height="14" fill="#1e293b" />
      <rect x="96" y="13" width="7" height="10" fill="#fbbf24" />
    </svg>
  );
};

const CABLE_TYPES = [
  {
    id: 'cat6-blue',
    name: 'Patch Cord Cat6',
    sub: 'UTP Azul • Gigabit',
    graphic: 'rj45-blue',
    stroke: '#38bdf8',
    dash: ''
  },
  {
    id: 'cat6-yellow',
    name: 'Patch Cord Cat6A',
    sub: 'Uplink / Trunk Amarelo',
    graphic: 'rj45-yellow',
    stroke: '#facc15',
    dash: ''
  },
  {
    id: 'fiber-sm',
    name: 'Cordão Óptico LC/APC',
    sub: 'Fibra Monomodo • PON/SFP',
    graphic: 'fiber-lc',
    stroke: '#4ade80',
    dash: '6,3'
  },
  {
    id: 'dac-sfp',
    name: 'Cabo DAC SFP+ 10G',
    sub: 'Twinax Direto • Core',
    graphic: 'dac-sfp',
    stroke: '#cbd5e1',
    dash: ''
  },
  {
    id: 'red-wan',
    name: 'Patch Cord WAN',
    sub: 'Link Crítico Vermelho',
    graphic: 'rj45-red',
    stroke: '#f87171',
    dash: ''
  }
];

const INITIAL_STATE = {
  rackName: 'Rack Principal 01 - Sala Técnica',
  rackBrand: 'Furukawa 19"',
  rackSize: 20,
  installedItems: [
    {
      instanceId: 'eq-1',
      startU: 20,
      uSize: 1,
      category: 'DIO Fibra Óptica 12FO',
      brand: 'Furukawa',
      model: 'DIO LC-APC',
      label: 'DIO-ENTRADA-01',
      type: 'dio',
      rj45Ports: 0,
      sfpPorts: 12,
      watts: 0,
      color: 'from-amber-950 to-zinc-900 border-amber-500',
      ip: ''
    },
    {
      instanceId: 'eq-2',
      startU: 19,
      uSize: 1,
      category: 'Roteador de Borda',
      brand: 'MikroTik',
      model: 'RB5009UG+S+',
      label: 'RTR-BORDA-01',
      type: 'router',
      rj45Ports: 8,
      sfpPorts: 2,
      watts: 35,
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
      rj45Ports: 0,
      sfpPorts: 0,
      watts: 0,
      color: 'from-neutral-900 to-neutral-950 border-neutral-600',
      ip: ''
    },
    {
      instanceId: 'eq-4',
      startU: 17,
      uSize: 1,
      category: 'Switch L2/L3 24P + 4 SFP+',
      brand: 'Cisco',
      model: 'Catalyst 2960-X',
      label: 'SW-CORE-01',
      type: 'switch',
      rj45Ports: 24,
      sfpPorts: 4,
      watts: 65,
      color: 'from-emerald-950 to-slate-900 border-emerald-500',
      ip: '10.0.0.2'
    }
  ],
  cables: [
    {
      id: 'cab-init-1',
      fromInstanceId: 'eq-2',
      fromPort: 'sfp-1',
      toInstanceId: 'eq-4',
      toPort: 'sfp-1',
      cableTypeId: 'dac-sfp',
      label: 'Uplink 10G Trunk'
    }
  ]
};

export default function App() {
  // Carrega projeto salvo automaticamente do localStorage
  const loadSavedProject = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignora erro de parse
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
  const [customCatalog, setCustomCatalog] = useState(loadCustomCatalog);

  // Controles de Interface
  const [mode, setMode] = useState('rack'); // 'rack' | 'cable'
  const [cableFilter, setCableFilter] = useState('all'); // 'all' | 'selected' | 'none'
  const [selectedCableType, setSelectedCableType] = useState(CABLE_TYPES[0].id);
  const [cableLabel, setCableLabel] = useState('');
  const [pendingPort, setPendingPort] = useState(null); // { instanceId, portKey, portLabel, deviceLabel }
  const [selectedItemId, setSelectedItemId] = useState(saved.installedItems[1]?.instanceId || null);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [lastSavedTime, setLastSavedTime] = useState('Salvo localmente');

  // Modal de Criação de Equipamento Customizado
  const [showCreatorModal, setShowCreatorModal] = useState(false);
  const [newEq, setNewEq] = useState({
    category: '',
    defaultBrand: 'MikroTik',
    defaultModel: '',
    uSize: 1,
    rj45Ports: 16,
    sfpPorts: 2,
    watts: 40,
    color: CHASSIS_COLORS[0].value
  });

  // Drag & Drop State
  const [dragData, setDragData] = useState(null);
  const [hoverU, setHoverU] = useState(null);

  // Refs para desenhar cabos SVG
  const rackContainerRef = useRef(null);
  const portRefs = useRef({});
  const [portCoords, setPortCoords] = useState({});

  const fullCatalog = [...customCatalog, ...DEFAULT_CATALOG];

  // Auto-save sempre que houver alteração no projeto
  useEffect(() => {
    try {
      const payload = { rackName, rackBrand, rackSize, installedItems, cables };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastSavedTime(`Auto-salvo às ${now}`);
    } catch {
      // ignora quota excedida
    }
  }, [rackName, rackBrand, rackSize, installedItems, cables]);

  // Salva catálogo customizado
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

  // Recalcula coordenadas das portas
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
    const timer = setTimeout(updatePortCoordinates, 120);
    window.addEventListener('resize', updatePortCoordinates);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updatePortCoordinates);
    };
  }, [installedItems, rackSize, cables, cableFilter, updatePortCoordinates]);

  // Valida encaixe no U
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

  // Criar equipamento customizado e salvar no catálogo
  const handleCreateCustomEquipment = (e) => {
    e.preventDefault();
    if (!newEq.category.trim()) {
      showAlert('error', 'Informe o nome/categoria do equipamento.');
      return;
    }
    const created = {
      id: `custom-${Date.now()}`,
      isCustom: true,
      category: newEq.category.trim(),
      defaultBrand: newEq.defaultBrand,
      defaultModel: newEq.defaultModel.trim() || 'Modelo Customizado',
      uSize: Math.max(1, Math.min(12, parseInt(newEq.uSize, 10) || 1)),
      type: 'custom',
      rj45Ports: Math.max(0, Math.min(48, parseInt(newEq.rj45Ports, 10) || 0)),
      sfpPorts: Math.max(0, Math.min(24, parseInt(newEq.sfpPorts, 10) || 0)),
      watts: Math.max(0, parseInt(newEq.watts, 10) || 0),
      color: newEq.color
    };

    setCustomCatalog(prev => [created, ...prev]);
    setShowCreatorModal(false);
    setNewEq({
      category: '',
      defaultBrand: 'MikroTik',
      defaultModel: '',
      uSize: 1,
      rj45Ports: 16,
      sfpPorts: 2,
      watts: 40,
      color: CHASSIS_COLORS[0].value
    });
    showAlert('success', `"${created.category}" adicionado ao seu catálogo! Arraste-o para o rack.`);
  };

  const handleDeleteCustomCatalogItem = (e, id) => {
    e.stopPropagation();
    setCustomCatalog(prev => prev.filter(item => item.id !== id));
    showAlert('success', 'Item removido do catálogo customizado.');
  };

  // Drag & Drop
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
        rj45Ports: dragData.item.rj45Ports ?? dragData.item.ports ?? 0,
        sfpPorts: dragData.item.sfpPorts ?? 0,
        watts: dragData.item.watts ?? 0,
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

  const handleRemoveEquipment = (instanceId) => {
    setInstalledItems(prev => prev.filter(i => i.instanceId !== instanceId));
    setCables(prev =>
      prev.filter(c => c.fromInstanceId !== instanceId && c.toInstanceId !== instanceId)
    );
    if (selectedItemId === instanceId) setSelectedItemId(null);
    if (pendingPort?.instanceId === instanceId) setPendingPort(null);
    showAlert('success', 'Equipamento e cabos vinculados foram removidos.');
  };

  const updateSelectedItem = (field, value) => {
    setInstalledItems(prev =>
      prev.map(item =>
        item.instanceId === selectedItemId ? { ...item, [field]: value } : item
      )
    );
  };

  // Conexão de Cabos entre Portas (RJ45 ou SFP)
  const handlePortClick = (e, item, portKey, portLabel) => {
    e.stopPropagation();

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
        showAlert('error', `${portLabel} já está ocupada. Ative o "Modo Cabeamento" para remover o cabo.`);
      }
      return;
    }

    if (mode !== 'cable') {
      setMode('cable');
      setPendingPort({ instanceId: item.instanceId, portKey, portLabel, deviceLabel: item.label });
      showAlert('success', `Origem: ${item.label} [${portLabel}]. Escolha um Patch Cord e clique na porta destino.`);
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
    setPendingPort(null);
    showAlert('success', 'Laboratório restaurado para o estado inicial.');
  };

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

  // Filtra os cabos visíveis conforme escolha do usuário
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

  // Renderiza portas RJ45 e SFP do equipamento
  const renderInteractivePorts = (item) => {
    const rj45Count = item.rj45Ports ?? item.ports ?? 0;
    const sfpCount = item.sfpPorts ?? 0;

    if (rj45Count === 0 && sfpCount === 0) {
      return (
        <div className="flex items-center gap-1 opacity-40">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="w-3 h-4 bg-black/60 rounded-sm border border-neutral-700" />
          ))}
        </div>
      );
    }

    const renderSinglePort = (portKey, displayNum, label, isSfp) => {
      const refKey = `${item.instanceId}:${portKey}`;
      const connectedCable = cables.find(
        c =>
          (c.fromInstanceId === item.instanceId && c.fromPort === portKey) ||
          (c.toInstanceId === item.instanceId && c.toPort === portKey)
      );
      const isPending =
        pendingPort?.instanceId === item.instanceId && pendingPort?.portKey === portKey;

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
          onClick={(e) => handlePortClick(e, item, portKey, label)}
          title={
            connectedCable
              ? `${label} [CONECTADA] - Clique no modo cabeamento para desligar`
              : `${label} (Livre) - Clique para conectar cabo`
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
              : isSfp
              ? 'bg-amber-950/90 border-amber-400/80 text-amber-200 hover:border-white'
              : 'bg-slate-950 border-slate-500 text-slate-400 hover:border-sky-400'
          }`}
        >
          {displayNum}
        </button>
      );
    };

    return (
      <div className="flex items-center gap-2 bg-black/45 p-1.5 rounded border border-white/10">
        {rj45Count > 0 && (
          <div className="flex flex-wrap items-center gap-1 max-w-[290px]" title="Portas RJ45">
            {Array.from({ length: rj45Count }).map((_, idx) =>
              renderSinglePort(`rj45-${idx + 1}`, idx + 1, `RJ45-${idx + 1}`, false)
            )}
          </div>
        )}
        {rj45Count > 0 && sfpCount > 0 && <div className="w-[1px] h-5 bg-slate-700" />}
        {sfpCount > 0 && (
          <div className="flex flex-wrap items-center gap-1 max-w-[130px]" title="Portas SFP / Fibra">
            {Array.from({ length: sfpCount }).map((_, idx) =>
              renderSinglePort(`sfp-${idx + 1}`, `S${idx + 1}`, `SFP-${idx + 1}`, true)
            )}
          </div>
        )}
      </div>
    );
  };

  const renderRackSlots = () => {
    const rows = [];
    let u = rackSize;

    while (u >= 1) {
      const item = installedItems.find(i => i.startU === u);

      if (item) {
        const heightPx = item.uSize * 56;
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
            <div className="w-12 bg-slate-900 border-r border-slate-700 flex flex-col justify-between py-1.5 text-center text-xs font-mono text-slate-300">
              {Array.from({ length: item.uSize }).map((_, idx) => (
                <span key={idx}>U{u - idx}</span>
              ))}
            </div>

            <div
              style={{ height: `${heightPx}px` }}
              className={`flex-1 bg-gradient-to-r ${item.color} border-l-4 px-3 flex items-center justify-between gap-2 cursor-pointer transition-all relative`}
            >
              <div className="flex items-center gap-2 min-w-0">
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
                  <div className="flex items-center gap-1.5">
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
                    {item.watts > 0 && (
                      <span className="font-mono text-amber-300/90 text-[10px]">{item.watts}W</span>
                    )}
                  </div>
                </div>
              </div>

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
            className={`flex items-center h-[56px] border-b border-slate-800/70 transition-colors ${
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
      <header className="max-w-[1480px] mx-auto mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-600 rounded-xl shadow-lg shadow-sky-600/20">
            <Server size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              RackFlow Studio
              <span className="text-[11px] font-mono px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700 rounded-full">
                Fase 1 • Pro
              </span>
            </h1>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <CheckCircle2 size={12} className="text-emerald-400" /> {lastSavedTime}
            </p>
          </div>
        </div>

        {/* Modos e Ações */}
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
              <Move size={14} /> Montagem (Drag & Drop)
            </button>
            <button
              type="button"
              onClick={() => setMode('cable')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                mode === 'cable' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cable size={14} /> Cabeamento ({cables.length})
            </button>
          </div>

          <button
            onClick={exportProject}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg border border-slate-700"
          >
            <Download size={14} /> Exportar JSON
          </button>
          <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg border border-slate-700 cursor-pointer">
            <Upload size={14} /> Importar
            <input type="file" accept=".json" onChange={importProject} className="hidden" />
          </label>
          <button
            onClick={resetToDefault}
            className="flex items-center gap-1.5 px-2.5 py-2 bg-slate-900 hover:bg-red-950/60 text-slate-400 hover:text-red-300 text-xs rounded-lg border border-slate-800"
            title="Limpar armazenamento local e restaurar padrão"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </header>

      {/* Alertas */}
      {statusMessage.text && (
        <div
          className={`max-w-[1480px] mx-auto mb-4 px-4 py-2.5 rounded-lg border text-xs flex items-center justify-between ${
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

      {/* Grid Principal */}
      <main className="max-w-[1480px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* COLUNA 1: Catálogo + Seletor Visual de Patch Cords */}
        <div className="lg:col-span-3 space-y-4">
          {/* Seletor Visual de Patch Cords (Sempre visível ou destacado no modo cabo) */}
          <div
            className={`rounded-xl p-4 border transition ${
              mode === 'cable'
                ? 'bg-amber-950/30 border-amber-500/70 shadow-lg shadow-amber-950/20'
                : 'bg-slate-900 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Cable size={14} /> Escolha o Patch Cord
              </h2>
              {mode !== 'cable' && (
                <button
                  onClick={() => setMode('cable')}
                  className="text-[10px] text-sky-400 hover:underline"
                >
                  Ativar modo cabo
                </button>
              )}
            </div>

            <div className="space-y-2 mb-3">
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
              placeholder="Etiqueta / VLAN (Ex: VLAN 100)"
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

          {/* Catálogo de Hardware + Botão Criar Customizado */}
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

            <p className="text-[11px] text-slate-500 mb-3">
              Arraste qualquer hardware para o rack:
            </p>

            <div className="space-y-2 max-h-[430px] overflow-y-auto pr-1">
              {fullCatalog.map(eq => (
                <div
                  key={eq.id}
                  draggable
                  onDragStart={(e) => handleCatalogDragStart(e, eq)}
                  onDragEnd={() => {
                    setDragData(null);
                    setHoverU(null);
                  }}
                  className={`p-2.5 rounded-lg bg-gradient-to-r ${eq.color} border-l-4 border border-slate-700/60 cursor-grab active:cursor-grabbing hover:brightness-110 transition flex items-center justify-between gap-2`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                      {eq.category}
                      {eq.isCustom && (
                        <span className="text-[9px] px-1 rounded bg-sky-500/30 text-sky-200 border border-sky-400/40">
                          Custom
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {eq.defaultBrand} • {eq.rj45Ports ?? eq.ports ?? 0} RJ45 / {eq.sfpPorts ?? 0} SFP • {eq.watts ?? 0}W
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/50 text-white">
                      {eq.uSize}U
                    </span>
                    {eq.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteCustomCatalogItem(e, eq.id)}
                        className="p-1 text-slate-400 hover:text-red-400"
                        title="Excluir do catálogo"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* COLUNA 2: Rack Central + Filtro de Cabos + SVG */}
        <div className="lg:col-span-6 space-y-3">
          {/* Barra de Filtro de Visualização de Cabos */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <Filter size={14} className="text-sky-400" /> Visualização de Cabos:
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
                className={`px-2.5 py-1 rounded text-xs transition flex items-center gap-1 ${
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
                <EyeOff size={13} /> Ocultar Linhas
              </button>
            </div>
          </div>

          {/* Gabinete 19" */}
          <div
            ref={rackContainerRef}
            className="relative bg-slate-900 border-4 border-slate-800 rounded-xl overflow-hidden shadow-2xl"
          >
            <div className="bg-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-700">
              <div>
                <span className="font-bold text-sm text-white block">{rackName}</span>
                <span className="text-[11px] text-slate-400">Gabinete: {rackBrand}</span>
              </div>
              <div className="flex items-center gap-4 text-right font-mono text-xs">
                <div>
                  <span className="text-amber-400 font-bold flex items-center justify-end gap-1">
                    <Zap size={13} /> {totalWatts}W
                  </span>
                  <span className="block text-[10px] text-slate-400">Consumo Total</span>
                </div>
                <div>
                  <span className="text-sky-400 font-bold">{rackSize}U</span>
                  <span className="block text-[11px] text-emerald-400">
                    {usedUs}U usados / {rackSize - usedUs}U livres
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 relative">{renderRackSlots()}</div>

            {/* Camada SVG de Cabos */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
              {visibleCables.map(cable => {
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
                      strokeOpacity="0.65"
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

        {/* COLUNA 3: Configuração do Rack, Inspetor e Lista de Enlaces */}
        <div className="lg:col-span-3 space-y-4">
          {/* Configuração do Rack */}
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
              <label className="block text-[11px] text-slate-400 mb-1">Marca / Modelo Gabinete</label>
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
              <div className="space-y-2.5">
                <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex justify-between">
                  <span>Posição: U{selectedItem.startU} ({selectedItem.uSize}U)</span>
                  <span>
                    {selectedItem.rj45Ports ?? selectedItem.ports ?? 0} RJ45 / {selectedItem.sfpPorts ?? 0} SFP
                  </span>
                </div>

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
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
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
                Clique em qualquer equipamento no rack para editar marca, modelo, nome e IP.
              </p>
            )}
          </div>

          {/* Lista de Conexões */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Enlaces Conectados</span>
              <span className="font-mono text-sky-400">{cables.length}</span>
            </h2>

            {cables.length === 0 ? (
              <p className="text-[11px] text-slate-500">Nenhum cabo conectado.</p>
            ) : (
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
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

      {/* MODAL: Criador de Equipamento Customizado */}
      {showCreatorModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCustomEquipment}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle size={18} className="text-sky-400" /> Criar Equipamento Customizado
              </h3>
              <button
                type="button"
                onClick={() => setShowCreatorModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Nome / Tipo do Equipamento *</label>
              <input
                type="text"
                required
                placeholder="Ex: Switch Gerenciável 16P PoE"
                value={newEq.category}
                onChange={(e) => setNewEq({ ...newEq, category: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Marca Padrão</label>
                <select
                  value={newEq.defaultBrand}
                  onChange={(e) => setNewEq({ ...newEq, defaultBrand: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs"
                >
                  {BRANDS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Modelo</label>
                <input
                  type="text"
                  placeholder="Ex: CRS326-24G-2S+"
                  value={newEq.defaultModel}
                  onChange={(e) => setNewEq({ ...newEq, defaultModel: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Altura (U)</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={newEq.uSize}
                  onChange={(e) => setNewEq({ ...newEq, uSize: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Portas RJ45</label>
                <input
                  type="number"
                  min="0"
                  max="48"
                  value={newEq.rj45Ports}
                  onChange={(e) => setNewEq({ ...newEq, rj45Ports: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Portas SFP</label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={newEq.sfpPorts}
                  onChange={(e) => setNewEq({ ...newEq, sfpPorts: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Watts (W)</label>
                <input
                  type="number"
                  min="0"
                  value={newEq.watts}
                  onChange={(e) => setNewEq({ ...newEq, watts: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Cor do Chassi</label>
              <select
                value={newEq.color}
                onChange={(e) => setNewEq({ ...newEq, color: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs"
              >
                {CHASSIS_COLORS.map(c => (
                  <option key={c.value} value={c.value}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreatorModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg"
              >
                Salvar no Catálogo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}