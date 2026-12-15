import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { BRANDS, CHASSIS_STYLES } from '../data/hardwareData';

export default function EquipmentModal({ isOpen, onClose, onCreate }) {
  const [form, setForm] = useState({
    category: '',
    defaultBrand: 'MikroTik',
    defaultModel: '',
    uSize: 1,
    rj45Ports: 16,
    sfpPorts: 2,
    watts: 40,
    hasLcd: true,
    hasConsole: true,
    styleId: CHASSIS_STYLES[0].id
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.category.trim()) return;

    onCreate({
      id: `custom-${Date.now()}`,
      isCustom: true,
      category: form.category.trim(),
      defaultBrand: form.defaultBrand,
      defaultModel: form.defaultModel.trim() || 'Modelo Customizado',
      uSize: Math.max(1, Math.min(12, parseInt(form.uSize, 10) || 1)),
      type: 'custom',
      rj45Ports: Math.max(0, Math.min(48, parseInt(form.rj45Ports, 10) || 0)),
      sfpPorts: Math.max(0, Math.min(24, parseInt(form.sfpPorts, 10) || 0)),
      watts: Math.max(0, parseInt(form.watts, 10) || 0),
      hasLcd: form.hasLcd,
      hasConsole: form.hasConsole,
      styleId: form.styleId
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <PlusCircle size={18} className="text-sky-400" /> Criar Hardware Customizado
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Nome / Tipo do Equipamento *</label>
          <input
            type="text"
            required
            placeholder="Ex: Switch Gerenciável 16P + 2 SFP+"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">Marca</label>
            <select
              value={form.defaultBrand}
              onChange={(e) => setForm({ ...form, defaultBrand: e.target.value })}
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
              value={form.defaultModel}
              onChange={(e) => setForm({ ...form, defaultModel: e.target.value })}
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
              value={form.uSize}
              onChange={(e) => setForm({ ...form, uSize: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-300 mb-1">Portas RJ45</label>
            <input
              type="number"
              min="0"
              max="48"
              value={form.rj45Ports}
              onChange={(e) => setForm({ ...form, rj45Ports: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-300 mb-1">Portas SFP</label>
            <input
              type="number"
              min="0"
              max="24"
              value={form.sfpPorts}
              onChange={(e) => setForm({ ...form, sfpPorts: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-300 mb-1">Watts (W)</label>
            <input
              type="number"
              min="0"
              value={form.watts}
              onChange={(e) => setForm({ ...form, watts: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Acabamento do Chassi</label>
          <select
            value={form.styleId}
            onChange={(e) => setForm({ ...form, styleId: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs"
          >
            {CHASSIS_STYLES.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-300">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.hasLcd}
              onChange={(e) => setForm({ ...form, hasLcd: e.target.checked })}
            />
            Display LCD Frontal
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.hasConsole}
              onChange={(e) => setForm({ ...form, hasConsole: e.target.checked })}
            />
            Porta Console RJ45
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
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
  );
}