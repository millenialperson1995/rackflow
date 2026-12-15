import React from 'react';
import { FileSpreadsheet, Printer, ArrowLeft, Server, Cable, Zap, Thermometer } from 'lucide-react';
import { CABLE_TYPES } from '../data/hardwareData';

export default function AsBuiltReport({
  rackName,
  rackBrand,
  rackSize,
  installedItems,
  cables,
  portConfigs,
  onBack
}) {
  const sortedItems = [...installedItems].sort((a, b) => b.startU - a.startU);
  const usedUs = installedItems.reduce((sum, i) => sum + i.uSize, 0);
  const totalWatts = installedItems.reduce((sum, i) => sum + (Number(i.watts) || 0), 0);
  const totalBtu = Math.round(totalWatts * 3.412); // Conversão padrão Watts -> BTU/h

  const getPortMeta = (instanceId, portKey) => {
    return portConfigs[`${instanceId}:${portKey}`] || null;
  };

  // Exporta a Tabela De-Para para arquivo CSV compatível com Excel
  const exportToCsv = () => {
    const headers = [
      'ID Enlace',
      'Equipamento Origem',
      'Posicao U Origem',
      'Porta Origem',
      'Modo/VLAN Origem',
      'IP Origem',
      'Tipo de Cabo',
      'Etiqueta Cabo',
      'Equipamento Destino',
      'Posicao U Destino',
      'Porta Destino',
      'Modo/VLAN Destino'
    ];

    const rows = cables.map((cab, index) => {
      const devA = installedItems.find(i => i.instanceId === cab.fromInstanceId);
      const devB = installedItems.find(i => i.instanceId === cab.toInstanceId);
      const cableObj = CABLE_TYPES.find(c => c.id === cab.cableTypeId);
      const metaA = getPortMeta(cab.fromInstanceId, cab.fromPort);
      const metaB = getPortMeta(cab.toInstanceId, cab.toPort);

      return [
        `LNK-${String(index + 1).padStart(3, '0')}`,
        devA?.label || 'N/A',
        devA ? `U${devA.startU}` : '',
        cab.fromPort.toUpperCase(),
        metaA ? `${metaA.portMode} (VLAN ${metaA.vlans || '-'})` : '-',
        metaA?.ipAddress || '-',
        cableObj?.name || cab.cableTypeId,
        cab.label || '-',
        devB?.label || 'N/A',
        devB ? `U${devB.startU}` : '',
        cab.toPort.toUpperCase(),
        metaB ? `${metaB.portMode} (VLAN ${metaB.vlans || '-'})` : '-'
      ];
    });

    const csvContent =
      '\uFEFF' + // BOM UTF-8 para acentos no Excel
      [headers, ...rows]
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `as-built_${rackName.toLowerCase().replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 print:text-black print:bg-white">
      {/* Barra de Ações (Oculta na impressão) */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg text-white"
        >
          <ArrowLeft size={15} /> Voltar para Edição Visual do Rack
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportToCsv}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow"
          >
            <FileSpreadsheet size={15} /> Exportar Planilha De-Para (.CSV / Excel)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg shadow"
          >
            <Printer size={15} /> Imprimir / Salvar PDF As-Built
          </button>
        </div>
      </div>

      {/* Cabeçalho Técnico do Documento */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 print:bg-white print:border-slate-300">
        <div className="flex flex-wrap justify-between items-start gap-4 border-b border-slate-800 print:border-slate-300 pb-4 mb-5">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-sky-400 print:text-sky-700">
              Documentação Executiva de Infraestrutura (As-Built)
            </span>
            <h2 className="text-2xl font-bold text-white print:text-black mt-1">{rackName}</h2>
            <p className="text-xs text-slate-400 print:text-slate-600 mt-0.5">
              Gabinete: {rackBrand} • Capacidade: {rackSize}U • Gerado em{' '}
              {new Date().toLocaleDateString('pt-BR')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-[10px] text-slate-400 print:text-slate-600 flex items-center gap-1">
                <Server size={12} /> Ocupação Física
              </span>
              <span className="text-base font-bold font-mono text-white print:text-black">
                {usedUs}U / {rackSize}U
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-[10px] text-slate-400 print:text-slate-600 flex items-center gap-1">
                <Cable size={12} /> Enlaces Ativos
              </span>
              <span className="text-base font-bold font-mono text-sky-400 print:text-sky-700">
                {cables.length} cabos
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-[10px] text-slate-400 print:text-slate-600 flex items-center gap-1">
                <Zap size={12} /> Carga Elétrica
              </span>
              <span className="text-base font-bold font-mono text-amber-400 print:text-amber-700">
                {totalWatts} W
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 print:bg-slate-100 print:border-slate-300">
              <span className="text-[10px] text-slate-400 print:text-slate-600 flex items-center gap-1">
                <Thermometer size={12} /> Dissipação Térmica
              </span>
              <span className="text-base font-bold font-mono text-rose-400 print:text-rose-700">
                {totalBtu.toLocaleString('pt-BR')} BTU/h
              </span>
            </div>
          </div>
        </div>

        {/* Tabela 1: Inventário de Equipamentos (BOM) */}
        <div className="mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 print:text-black mb-3">
            1. Inventário de Hardware Instalado (Elevação Frontal)
          </h3>
          <div className="overflow-x-auto rounded-lg border border-slate-800 print:border-slate-300">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950 text-slate-400 print:bg-slate-200 print:text-black border-b border-slate-800 print:border-slate-300">
                  <th className="py-2.5 px-3 font-mono">Posição</th>
                  <th className="py-2.5 px-3">Hostname</th>
                  <th className="py-2.5 px-3">Fabricante / Modelo</th>
                  <th className="py-2.5 px-3">Interfaces</th>
                  <th className="py-2.5 px-3 font-mono">IP Gerência</th>
                  <th className="py-2.5 px-3 font-mono text-right">Consumo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                {sortedItems.map(item => (
                  <tr key={item.instanceId} className="hover:bg-slate-800/40">
                    <td className="py-2 px-3 font-mono font-bold text-sky-400 print:text-black">
                      U{item.startU} {item.uSize > 1 ? `(${item.uSize}U)` : ''}
                    </td>
                    <td className="py-2 px-3 font-bold text-white print:text-black">{item.label}</td>
                    <td className="py-2 px-3 text-slate-300 print:text-slate-800">
                      <span className="font-semibold">{item.brand}</span> — {item.model}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-400 print:text-slate-700">
                      {item.rj45Ports ?? 0} RJ45 / {item.sfpPorts ?? 0} SFP
                    </td>
                    <td className="py-2 px-3 font-mono text-emerald-400 print:text-black">
                      {item.ip || '—'}
                    </td>
                    <td className="py-2 px-3 font-mono text-right text-amber-300 print:text-black">
                      {item.watts ?? 0}W
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tabela 2: Matriz de Cabeamento De-Para (L1 + L2/L3) */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 print:text-black mb-3">
            2. Matriz de Patching & Conectividade Lógica (De-Para)
          </h3>

          {cables.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhum enlace conectado neste rack.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-800 print:border-slate-300">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 print:bg-slate-200 print:text-black border-b border-slate-800 print:border-slate-300">
                    <th className="py-2.5 px-3 font-mono">ID</th>
                    <th className="py-2.5 px-3">Origem (DE)</th>
                    <th className="py-2.5 px-3">Config. Lógica Origem</th>
                    <th className="py-2.5 px-3">Meio Físico / Cabo</th>
                    <th className="py-2.5 px-3">Destino (PARA)</th>
                    <th className="py-2.5 px-3">Config. Lógica Destino</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                  {cables.map((cab, idx) => {
                    const devA = installedItems.find(i => i.instanceId === cab.fromInstanceId);
                    const devB = installedItems.find(i => i.instanceId === cab.toInstanceId);
                    const cableObj = CABLE_TYPES.find(c => c.id === cab.cableTypeId);
                    const metaA = getPortMeta(cab.fromInstanceId, cab.fromPort);
                    const metaB = getPortMeta(cab.toInstanceId, cab.toPort);

                    return (
                      <tr key={cab.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 font-mono text-slate-400 print:text-black">
                          #{String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-2 px-3">
                          <span className="font-bold text-white print:text-black">{devA?.label}</span>
                          <span className="ml-1.5 text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 print:bg-slate-200 print:text-black">
                            {cab.fromPort.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[11px]">
                          {metaA ? (
                            <div className="space-y-0.5">
                              <span className="text-cyan-300 print:text-black font-semibold uppercase">
                                {metaA.portMode}
                              </span>
                              {metaA.vlans && (
                                <span className="block font-mono text-slate-300 print:text-slate-700">
                                  VLAN: {metaA.vlans}
                                </span>
                              )}
                              {metaA.ipAddress && (
                                <span className="block font-mono text-emerald-400 print:text-black">
                                  IP: {metaA.ipAddress}
                                </span>
                              )}
                              {metaA.description && (
                                <span className="block text-slate-400 italic">{metaA.description}</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-500">Não documentada</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: cableObj?.stroke }}
                            />
                            <span className="text-slate-200 print:text-black font-medium">
                              {cableObj?.name}
                            </span>
                          </div>
                          {cab.label && (
                            <span className="text-[10px] text-amber-300 print:text-slate-700 ml-4 block">
                              Tag: {cab.label}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <span className="font-bold text-white print:text-black">{devB?.label}</span>
                          <span className="ml-1.5 text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 print:bg-slate-200 print:text-black">
                            {cab.toPort.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[11px]">
                          {metaB ? (
                            <div className="space-y-0.5">
                              <span className="text-cyan-300 print:text-black font-semibold uppercase">
                                {metaB.portMode}
                              </span>
                              {metaB.vlans && (
                                <span className="block font-mono text-slate-300 print:text-slate-700">
                                  VLAN: {metaB.vlans}
                                </span>
                              )}
                              {metaB.ipAddress && (
                                <span className="block font-mono text-emerald-400 print:text-black">
                                  IP: {metaB.ipAddress}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-500">Não documentada</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}