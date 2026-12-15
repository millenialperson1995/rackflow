import React, { useState } from 'react';
import { 
  Server, Router, Network, HardDrive, Plus, Trash2, 
  Download, Upload, Cpu, Shield, Zap, GripVertical, Info 
} from 'lucide-react';

const EQUIPMENT_CATALOG = [
  { id: 'router-1u', name: 'Roteador de Borda (BGP/PPPoE)', uSize: 1, type: 'router', ports: 8, color: 'bg-blue-900 border-blue-500' },
  { id: 'switch-24-1u', name: 'Switch L2/L3 24 Portas + 4 SFP+', uSize: 1, type: 'switch', ports: 24, color: 'bg-emerald-900 border-emerald-500' },
  { id: 'switch-48-2u', name: 'Switch Core 48 Portas PoE+', uSize: 2, type: 'switch', ports: 48, color: 'bg-teal-900 border-teal-500' },
  { id: 'olt-1u', name: 'OLT GPON 8 Portas PON', uSize: 1, type: 'olt', ports: 8, color: 'bg-purple-900 border-purple-500' },
  { id: 'firewall-1u', name: 'Firewall / Appliance de Segurança', uSize: 1, type: 'firewall', ports: 6, color: 'bg-red-900 border-red-500' },
  { id: 'patch-1u', name: 'Patch Panel 24 Portas Cat6', uSize: 1, type: 'patch', ports: 24, color: 'bg-slate-800 border-slate-500' },
  { id: 'organizer-1u', name: 'Guia / Organizador de Cabos', uSize: 1, type: 'organizer', ports: 0, color: 'bg-zinc-900 border-zinc-600' },
  { id: 'server-2u', name: 'Servidor Rack 2U (Linux/Virtualização)', uSize: 2, type: 'server', ports: 4, color: 'bg-indigo-900 border-indigo-500' },
  { id: 'ups-3u', name: 'Nobreak Senoidal Rack 3000VA', uSize: 3, type: 'ups', ports: 0, color: 'bg-amber-900 border-amber-500' },
];

export default function App() {
  const [rackSize, setRackSize] = useState(24);
  const [rackName, setRackName] = useState('Rack Principal - Lab Redes');
  const [installedItems, setInstalledItems] = useState([
    { instanceId: 1, startU: 24, uSize: 1, name: 'Patch Panel 24 Portas Cat6', label: 'PP-01 (Acesso)', type: 'patch', ports: 24, color: 'bg-slate-800 border-slate-500', ip: '' },
    { instanceId: 2, startU: 23, uSize: 1, name: 'Guia / Organizador de Cabos', label: 'Organizador Frontal', type: 'organizer', ports: 0, color: 'bg-zinc-900 border-zinc-600', ip: '' },
    { instanceId: 3, startU: 22, uSize: 1, name: 'Switch L2/L3 24 Portas + 4 SFP+', label: 'SW-CORE-01', type: 'switch', ports: 24, color: 'bg-emerald-900 border-emerald-500', ip: '10.0.0.2' },
    { instanceId: 4, startU: 20, uSize: 1, name: 'Roteador de Borda (BGP/PPPoE)', label: 'RTR-BORDA-01', type: 'router', ports: 8, color: 'bg-blue-900 border-blue-500', ip: '10.0.0.1' },
  ]);

  const [selectedEquipment, setSelectedEquipment] = useState(EQUIPMENT_CATALOG[0]);
  const [targetU, setTargetU] = useState(1);
  const [customLabel, setCustomLabel] = useState('');
  const [customIp, setCustomIp] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Verifica quais Us estão ocupados (numeração padrão de rack: U1 embaixo, rackSize em cima)
  const isSlotOccupied = (uNumber, ignoreInstanceId = null) => {
    return installedItems.find(item => {
      if (ignoreInstanceId && item.instanceId === ignoreInstanceId) return false;
      const topU = item.startU;
      const bottomU = item.startU - item.uSize + 1;
      return uNumber <= topU && uNumber >= bottomU;
    });
  };

  const handleAddEquipment = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const startU = parseInt(targetU, 10);
    const bottomU = startU - selectedEquipment.uSize + 1;

    if (startU > rackSize || bottomU < 1) {
      setErrorMsg(`O equipamento de ${selectedEquipment.uSize}U não cabe a partir do U${startU} (ultrapassa os limites do rack).`);
      return;
    }

    for (let u = startU; u >= bottomU; u--) {
      const conflict = isSlotOccupied(u);
      if (conflict) {
        setErrorMsg(`Conflito! O espaço U${u} já está ocupado por "${conflict.label}".`);
        return;
      }
    }

    const newItem = {
      instanceId: Date.now(),
      startU,
      uSize: selectedEquipment.uSize,
      name: selectedEquipment.name,
      label: customLabel.trim() || selectedEquipment.name,
      type: selectedEquipment.type,
      ports: selectedEquipment.ports,
      color: selectedEquipment.color,
      ip: customIp.trim()
    };

    setInstalledItems([...installedItems, newItem]);
    setCustomLabel('');
    setCustomIp('');
  };

  const handleRemoveItem = (instanceId) => {
    setInstalledItems(installedItems.filter(item => item.instanceId !== instanceId));
    if (editingItem?.instanceId === instanceId) setEditingItem(null);
  };

  const handleRackSizeChange = (newSize) => {
    const size = Math.max(4, Math.min(60, Number(newSize) || 12));
    setRackSize(size);
  };

  const exportConfig = () => {
    const data = JSON.stringify({ rackName, rackSize, installedItems }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rackName.toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
  };

  const importConfig = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.rackSize && Array.isArray(parsed.installedItems)) {
          setRackName(parsed.rackName || 'Rack Importado');
          setRackSize(parsed.rackSize);
          setInstalledItems(parsed.installedItems);
          setErrorMsg('');
        }
      } catch {
        setErrorMsg('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
  };

  // Renderiza as portas visuais do equipamento
  const renderPorts = (count, type) => {
    if (count === 0) return null;
    const portsArray = Array.from({ length: Math.min(count, 48) });
    return (
      <div className="flex flex-wrap gap-1 max-w-[340px]">
        {portsArray.map((_, idx) => (
          <div 
            key={idx} 
            title={`Porta ${idx + 1}`}
            className={`w-2.5 h-2.5 rounded-[2px] border ${
              type === 'olt' ? 'bg-yellow-500/30 border-yellow-400' : 'bg-slate-950 border-slate-400'
            }`}
          />
        ))}
      </div>
    );
  };

  // Gera os slots do rack de cima (rackSize) para baixo (1)
  const renderRackUnits = () => {
    const rows = [];
    let u = rackSize;

    while (u >= 1) {
      const item = installedItems.find(i => i.startU === u);

      if (item) {
        const heightPx = item.uSize * 44;
        rows.push(
          <div key={u} className="flex items-stretch border-b border-slate-800">
            {/* Coluna de numeração dos Us ocupados */}
            <div className="w-12 bg-slate-900 border-r border-slate-700 flex flex-col justify-between py-1 text-center text-xs font-mono text-slate-400 select-none">
              {Array.from({ length: item.uSize }).map((_, idx) => (
                <span key={idx}>U{u - idx}</span>
              ))}
            </div>

            {/* O Equipamento */}
            <div 
              style={{ height: `${heightPx}px` }}
              onClick={() => setEditingItem(item)}
              className={`flex-1 ${item.color} border-l-4 px-3 py-1.5 flex items-center justify-between cursor-pointer hover:brightness-110 transition-all relative group`}
            >
              {/* Orelhas de fixação do rack */}
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="Power OK" />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Activity" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white tracking-wide">{item.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-300 font-mono">
                      {item.uSize}U
                    </span>
                    {item.ip && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 font-mono border border-sky-700/50">
                        {item.ip}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300/80">{item.name}</p>
                </div>
              </div>

              {/* Portas visuais */}
              <div className="hidden sm:flex items-center gap-4">
                {renderPorts(item.ports, item.type)}
                <button
                  onClick={(e) => { e.stopPropagation(); handleRemoveItem(item.instanceId); }}
                  className="p-1.5 rounded bg-black/30 text-slate-300 hover:bg-red-600 hover:text-white transition-colors"
                  title="Remover equipamento"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        );
        u -= item.uSize;
      } else {
        // Slot vazio (1U)
        const currentU = u;
        rows.push(
          <div 
            key={u} 
            onClick={() => setTargetU(currentU)}
            className={`flex items-center h-[44px] border-b border-slate-800/80 hover:bg-slate-800/40 cursor-pointer transition-colors ${
              Number(targetU) === currentU ? 'bg-sky-950/40 ring-1 ring-inset ring-sky-500/50' : ''
            }`}
          >
            <div className="w-12 h-full bg-slate-900 border-r border-slate-700 flex items-center justify-center text-xs font-mono text-slate-500 select-none">
              U{u}
            </div>
            <div className="flex-1 px-4 flex items-center justify-between text-xs text-slate-600">
              <span>— Espaço Livre (Clique para selecionar U{u}) —</span>
              <span className="font-mono text-[10px]">19"</span>
            </div>
          </div>
        );
        u -= 1;
      }
    }
    return rows;
  };

  const usedUs = installedItems.reduce((acc, item) => acc + item.uSize, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 font-sans">
      {/* Cabeçalho */}
      <header className="max-w-7xl mx-auto mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-600 rounded-lg shadow-lg shadow-sky-600/20">
            <Server size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">RackFlow <span className="text-xs font-normal px-2 py-0.5 bg-sky-900/60 text-sky-300 rounded-full border border-sky-700">Simulador de Racks</span></h1>
            <p className="text-xs text-slate-400">Planejamento físico de infraestrutura, switches, roteadores e topologia em U</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button onClick={exportConfig} className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg border border-slate-700 transition">
            <Download size={15} /> Exportar JSON
          </button>
          <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg border border-slate-700 cursor-pointer transition">
            <Upload size={15} /> Importar JSON
            <input type="file" accept=".json" onChange={importConfig} className="hidden" />
          </label>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Painel Esquerdo: Controles e Catálogo */}
        <div className="lg:col-span-4 space-y-6">
          {/* Configuração do Rack */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">1. Dimensões do Rack</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nome do Rack</label>
                <input 
                  type="text" 
                  value={rackName}
                  onChange={(e) => setRackName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Quantidade de Us (4 a 60)</label>
                  <input 
                    type="number" 
                    min="4" 
                    max="60"
                    value={rackSize}
                    onChange={(e) => handleRackSizeChange(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Atalhos Padrão</label>
                  <div className="flex gap-1.5">
                    {[12, 24, 42, 48].map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleRackSizeChange(size)}
                        className={`flex-1 py-2 text-xs font-mono rounded-lg border ${
                          rackSize === size ? 'bg-sky-600 border-sky-500 text-white' : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {size}U
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Adicionar Equipamento */}
          <form onSubmit={handleAddEquipment} className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">2. Instalar Equipamento</h2>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Tipo de Hardware</label>
              <select 
                value={selectedEquipment.id}
                onChange={(e) => setSelectedEquipment(EQUIPMENT_CATALOG.find(item => item.id === e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              >
                {EQUIPMENT_CATALOG.map(eq => (
                  <option key={eq.id} value={eq.id}>
                    [{eq.uSize}U] {eq.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Posição Superior (U)</label>
                <input 
                  type="number" 
                  min="1" 
                  max={rackSize}
                  value={targetU}
                  onChange={(e) => setTargetU(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">IP de Gerência (Opcional)</label>
                <input 
                  type="text" 
                  placeholder="Ex: 192.168.100.1"
                  value={customIp}
                  onChange={(e) => setCustomIp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Hostname / Identificação</label>
              <input 
                type="text" 
                placeholder="Ex: SW-ACESSO-02 ou OLT-GPON-01"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-red-950/80 border border-red-700 text-red-200 text-xs">
                {errorMsg}
              </div>
            )}

            <button 
              type="submit"
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20 transition"
            >
              <Plus size={18} /> Encaixar no U{targetU}
            </button>
          </form>

          {/* Resumo de Ocupação */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Ocupação do Rack</p>
              <p className="text-lg font-bold font-mono text-white">{usedUs}U <span className="text-slate-500 text-sm">/ {rackSize}U</span></p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Disponível</p>
              <p className="text-lg font-bold font-mono text-emerald-400">{rackSize - usedUs}U livres</p>
            </div>
          </div>
        </div>

        {/* Painel Direito: Visualização do Rack 19" */}
        <div className="lg:col-span-8">
          <div className="bg-slate-900 border-4 border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            {/* Topo do Gabinete */}
            <div className="bg-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-700">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-600" />
                <span className="font-bold text-sm text-slate-200">{rackName}</span>
              </div>
              <span className="text-xs font-mono text-slate-400">Padrão 19" • {rackSize}U</span>
            </div>

            {/* Trilhos e Equipamentos */}
            <div className="divide-y divide-slate-800 bg-slate-950">
              {renderRackUnits()}
            </div>

            {/* Base do Gabinete */}
            <div className="bg-slate-800 h-4 border-t border-slate-700" />
          </div>
        </div>
      </main>
    </div>
  );
}