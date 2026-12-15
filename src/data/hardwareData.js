export const STORAGE_KEY = 'rackflow_project_v2';
export const CUSTOM_CATALOG_KEY = 'rackflow_custom_catalog_v2';

export const BRANDS = [
  'MikroTik', 'Cisco', 'Ubiquiti', 'Huawei', 'Datacom',
  'Intelbras', 'TP-Link', 'Furukawa', 'Dell', 'Optfocus', 'Genérico'
];

export const CHASSIS_STYLES = [
  { id: 'unifi-silver', name: 'Alumínio Escovado (UniFi / MikroTik)', bg: 'from-slate-300 via-slate-200 to-slate-300', text: 'text-slate-900', subtext: 'text-slate-600', accent: 'border-sky-500', light: true },
  { id: 'cisco-dark', name: 'Aço Grafite Industrial (Cisco / Datacom)', bg: 'from-zinc-800 via-zinc-900 to-zinc-800', text: 'text-slate-100', subtext: 'text-slate-400', accent: 'border-emerald-500', light: false },
  { id: 'mikrotik-blue', name: 'Chassi Azul Marinho (RouterBOARD)', bg: 'from-slate-900 via-blue-950 to-slate-900', text: 'text-white', subtext: 'text-blue-200/80', accent: 'border-blue-400', light: false },
  { id: 'huawei-olt', name: 'Chassi Telecom (Huawei / Optfocus OLT)', bg: 'from-zinc-900 via-purple-950/70 to-zinc-900', text: 'text-white', subtext: 'text-purple-200/80', accent: 'border-purple-400', light: false },
  { id: 'firewall-red', name: 'Appliance Segurança (OPNsense / FortiGate)', bg: 'from-zinc-900 via-red-950/70 to-zinc-900', text: 'text-white', subtext: 'text-red-200/80', accent: 'border-red-500', light: false },
  { id: 'furukawa-black', name: 'Preto Fosco Estruturado (Furukawa / DIO)', bg: 'from-neutral-900 via-neutral-950 to-neutral-900', text: 'text-zinc-100', subtext: 'text-zinc-400', accent: 'border-amber-500', light: false },
  { id: 'dell-server', name: 'Servidor Enterprise (Dell / HP)', bg: 'from-slate-900 via-indigo-950/60 to-slate-900', text: 'text-white', subtext: 'text-indigo-200/80', accent: 'border-indigo-400', light: false },
];

export const DEFAULT_CATALOG = [
  {
    id: 'router-mikrotik',
    category: 'Roteador de Borda CCR/RB',
    defaultBrand: 'MikroTik',
    defaultModel: 'RB5009UG+S+IN',
    uSize: 1,
    type: 'router',
    hasLcd: true,
    hasConsole: true,
    rj45Ports: 8,
    sfpPorts: 2,
    watts: 35,
    styleId: 'mikrotik-blue'
  },
  {
    id: 'switch-24-cisco',
    category: 'Switch L2/L3 24P + 4 SFP+',
    defaultBrand: 'Cisco',
    defaultModel: 'Catalyst 2960-X 24TS',
    uSize: 1,
    type: 'switch',
    hasLcd: false,
    hasConsole: true,
    rj45Ports: 24,
    sfpPorts: 4,
    watts: 65,
    styleId: 'cisco-dark'
  },
  {
    id: 'switch-24-unifi',
    category: 'Switch PoE+ 24P (Alumínio)',
    defaultBrand: 'Ubiquiti',
    defaultModel: 'USW-Pro-24-PoE',
    uSize: 1,
    type: 'switch',
    hasLcd: true,
    hasConsole: false,
    rj45Ports: 24,
    sfpPorts: 2,
    watts: 220,
    styleId: 'unifi-silver'
  },
  {
    id: 'switch-48-2u',
    category: 'Switch Core 48P PoE+ (2U)',
    defaultBrand: 'Cisco',
    defaultModel: 'Catalyst 9300-48P',
    uSize: 2,
    type: 'switch',
    hasLcd: false,
    hasConsole: true,
    rj45Ports: 48,
    sfpPorts: 4,
    watts: 390,
    styleId: 'cisco-dark'
  },
  {
    id: 'olt-gpon',
    category: 'OLT GPON 8 Portas PON',
    defaultBrand: 'Optfocus',
    defaultModel: 'Mini OLT 8 PON C+++',
    uSize: 1,
    type: 'olt',
    hasLcd: false,
    hasConsole: true,
    rj45Ports: 4,
    sfpPorts: 8,
    watts: 75,
    styleId: 'huawei-olt'
  },
  {
    id: 'firewall-1u',
    category: 'Firewall / Roteador x86',
    defaultBrand: 'Dell',
    defaultModel: 'OPNsense / VyOS 1U',
    uSize: 1,
    type: 'firewall',
    hasLcd: true,
    hasConsole: true,
    rj45Ports: 6,
    sfpPorts: 2,
    watts: 45,
    styleId: 'firewall-red'
  },
  {
    id: 'patch-panel-24',
    category: 'Patch Panel 24P Cat6',
    defaultBrand: 'Furukawa',
    defaultModel: 'SohoPlus 24P',
    uSize: 1,
    type: 'patch',
    hasLcd: false,
    hasConsole: false,
    rj45Ports: 24,
    sfpPorts: 0,
    watts: 0,
    styleId: 'furukawa-black'
  },
  {
    id: 'dio-12fo',
    category: 'DIO Fibra Óptica 12FO',
    defaultBrand: 'Furukawa',
    defaultModel: 'DIO B48 LC-APC',
    uSize: 1,
    type: 'dio',
    hasLcd: false,
    hasConsole: false,
    rj45Ports: 0,
    sfpPorts: 12,
    watts: 0,
    styleId: 'furukawa-black'
  },
  {
    id: 'organizer-1u',
    category: 'Guia de Cabos Horizontal',
    defaultBrand: 'Furukawa',
    defaultModel: 'Organizador 1U',
    uSize: 1,
    type: 'organizer',
    hasLcd: false,
    hasConsole: false,
    rj45Ports: 0,
    sfpPorts: 0,
    watts: 0,
    styleId: 'furukawa-black'
  },
  {
    id: 'server-2u',
    category: 'Servidor Rack 2U',
    defaultBrand: 'Dell',
    defaultModel: 'PowerEdge R740',
    uSize: 2,
    type: 'server',
    hasLcd: true,
    hasConsole: false,
    rj45Ports: 4,
    sfpPorts: 2,
    watts: 450,
    styleId: 'dell-server'
  }
];

export const CABLE_TYPES = [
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

export const INITIAL_STATE = {
  rackName: 'Rack Principal 01 - POP / Lab',
  rackBrand: 'Furukawa 19"',
  rackSize: 20,
  installedItems: [
    {
      instanceId: 'eq-1',
      startU: 20,
      uSize: 1,
      category: 'DIO Fibra Óptica 12FO',
      brand: 'Furukawa',
      model: 'DIO B48 LC-APC',
      label: 'DIO-ENTRADA-01',
      type: 'dio',
      hasLcd: false,
      hasConsole: false,
      rj45Ports: 0,
      sfpPorts: 12,
      watts: 0,
      styleId: 'furukawa-black',
      ip: ''
    },
    {
      instanceId: 'eq-2',
      startU: 19,
      uSize: 1,
      category: 'Roteador de Borda CCR/RB',
      brand: 'MikroTik',
      model: 'RB5009UG+S+IN',
      label: 'RTR-BORDA-01',
      type: 'router',
      hasLcd: true,
      hasConsole: true,
      rj45Ports: 8,
      sfpPorts: 2,
      watts: 35,
      styleId: 'mikrotik-blue',
      ip: '10.0.0.1'
    },
    {
      instanceId: 'eq-3',
      startU: 18,
      uSize: 1,
      category: 'Guia de Cabos Horizontal',
      brand: 'Furukawa',
      model: 'Organizador 1U',
      label: 'ORG-01',
      type: 'organizer',
      hasLcd: false,
      hasConsole: false,
      rj45Ports: 0,
      sfpPorts: 0,
      watts: 0,
      styleId: 'furukawa-black',
      ip: ''
    },
    {
      instanceId: 'eq-4',
      startU: 17,
      uSize: 1,
      category: 'Switch PoE+ 24P (Alumínio)',
      brand: 'Ubiquiti',
      model: 'USW-Pro-24-PoE',
      label: 'SW-CORE-01',
      type: 'switch',
      hasLcd: true,
      hasConsole: false,
      rj45Ports: 24,
      sfpPorts: 2,
      watts: 220,
      styleId: 'unifi-silver',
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