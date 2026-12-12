// V9.11 — inventário dos ativos de automação da coleção QElectroTech (CPU, módulos, racks, IHM, acessórios).
// Uso: node scripts/plc-hardware-coverage.mjs [--out dist/qet-lib]
// Lê a biblioteca já importada (dist/qet-lib: index + shards + behavior-report.json) e classifica cada ativo:
//   tipo (CPU, DI, DQ, misto, AI, AO, analógico misto, TC, RTD, contador, comunicação, fonte, rack, IHM, especial),
//   fabricante, família, modelo, parte (símbolos multipartes) e canais.
// Status: VALIDATED · GENERIC_CONFIGURABLE · PARTIAL · UNSUPPORTED · DOCUMENTATION_ONLY.
// Regras de honestidade:
//  - nenhuma especificação de fabricante é inventada: sem ficha técnica acessível, nenhum modelo de fabricante é VALIDATED;
//  - canais vêm dos rótulos do próprio símbolo (bornes/textos) ou do código do modelo, sempre com a base registrada;
//  - identidade de símbolos multipartes nunca é deduzida só pelo nome: o app pede vínculo explícito.
// Saída: <out>/hardware.js (mapa usado pelo app) e <out>/hardware-report.json (inventário completo).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const OUT = arg('--out') || join(ROOT, 'dist/qet-lib');

// carrega índice e shards num contexto isolado (são arquivos de dados gerados por scripts/qet-import.mjs)
const defs = {}; let IDX = null;
const ctx = vm.createContext({ window: { __qetLib: { shard: (n, o) => Object.assign(defs, o.d), index: o => { IDX = o; } } } });
vm.runInContext(readFileSync(join(OUT, 'index.js'), 'utf8'), ctx);
for (const f of readdirSync(OUT)) if (/^shard-\d+\.js$/.test(f)) vm.runInContext(readFileSync(join(OUT, f), 'utf8'), ctx);
const BR = JSON.parse(readFileSync(join(OUT, 'behavior-report.json'), 'utf8'));

const AUTO = /plc|automate|_controllers|logo|et200|twido|telefast|crio|advantys|zelio|unitronics/i;
const up = s => String(s || '').toUpperCase();
const MAKERS = [[/siemens/, 'Siemens'], [/allen_bradley|rockwell/, 'Rockwell Automation (Allen-Bradley)'], [/delta/, 'Delta Electronics'], [/schneider/, 'Schneider Electric'], [/omron/, 'Omron'], [/eaton|moeller/, 'Eaton (Moeller)'],
  [/unitronics/, 'Unitronics'], [/sofrel/, 'Sofrel (Lacroix)'], [/national_instrument/, 'National Instruments'], [/crouzet/, 'Crouzet'], [/wago/, 'WAGO'], [/kinco/, 'Kinco'], [/gce/, 'GCE'], [/knx/, 'KNX']];
function familyOf(path, model) {
  const p = path.toLowerCase(), m = up(model);
  if (/siemens/.test(p)) { if (/6es7-1200|s7-1200|6ES7 ?2[1-4]\d|SM ?12\d\d|CPU ?121\d/.test(p + ' ' + m)) return 's7-1200'; if (/6es7-1500|S7-1500/.test(p + m)) return 's7-1500'; if (/s7_300|6es7-3|6es7-13|CPU ?31/.test(p + m)) return 's7-300';
    if (/6es7-200|S7-200/.test(p + m)) return 's7-200'; if (/logo/.test(p)) return 'logo'; if (/et200/.test(p)) return 'et200s'; if (/6es5/.test(p)) return 's5'; return 'siemens'; }
  if (/allen_bradley/.test(p)) { const x = /\b(17\d\d)/.exec(m); return x ? { 1756: 'controllogix', 1762: 'micrologix', 1769: 'compactlogix', 1794: 'flex-io', 1738: 'point-io', 1734: 'point-io' }[x[1]] || 'rockwell' : 'rockwell'; }
  if (/delta/.test(p)) return /as-series|AS\d/.test(p + m) ? 'delta-as' : /DVP/.test(m) ? 'delta-dvp' : 'delta';
  if (/schneider/.test(p)) { for (const [re, f] of [[/extension_tm3|TM3|m241|m251|m221/i, 'modicon-m2xx'], [/m340|BMX/i, 'modicon-m340'], [/twido|TWD/i, 'twido'], [/tsx/i, 'tsx'], [/advantys/i, 'advantys-stb'], [/zelio/i, 'zelio'], [/telefast/i, 'telefast']]) if (re.test(p + m)) return f; return 'schneider'; }
  const mk = MAKERS.find(([re]) => re.test(p)); return mk ? mk[1].toLowerCase().split(' ')[0] : 'outros';
}
// código do modelo: primeiro token com cara de referência comercial
const modelOf = (name, path) => { const n = String(name).replace(/\s+/g, ' ').trim(); const m = /\b(6E[SPDG]\d[\s-]?\d{3}[\s-]?[0-9A-Z]{4,5}[\s-]?[0-9A-Z]{4}|17\d\d-[A-Z0-9]+|AS\d\d[A-Z]+\d*[A-Z]?-?[A-Z]?|DVP[0-9A-Z]+|TM\d[A-Z0-9]+|BMX[A-Z0-9]+|TWD[A-Z0-9]+|TSX[ A-Z0-9]+|CPU ?\d{3,4}[A-Z]?|SM ?\d{4}|CJ\d[A-Z]-[A-Z0-9]+)/i.exec(n); return m ? m[1].toUpperCase() : n.split(' ').slice(0, 3).join(' ') || path.split('/').pop().replace(/\.elmt$/, ''); };
const partOf = (name, path) => { const t = up(name) + ' ' + up(path.split('/').pop());
  const m = /PART\s*(\d+)\s*\/\s*(\d+)|\(PART\s*(\d+)\s*\/\s*(\d+)\)|__P(\d+)|\b(\d)\s*\/\s*(\d)\b|PART(\d+)\b/.exec(t); if (!m) return null;
  const k = +(m[1] || m[3] || m[5] || m[6] || m[8]), n = +(m[2] || m[4] || m[7] || 0); return { k, n: n || null }; };
const rootOf = (name, path) => (up(name).replace(/\(?\s*PART\s*\d+\s*(\/\s*\d+)?\s*\)?/g, '').replace(/\b\d\s*\/\s*\d\b/g, '').replace(/\s+/g, ' ').trim()) || up(path.split('/').pop().replace(/__p\d+\.elmt$|\.elmt$/i, ''));

// canais pelos rótulos do símbolo: números distintos em rótulos de canal (I0+, V1+, CH2, L3+, AI4…) e bits ".0…7" (Siemens)
function labelChannels(tokens, kind) {
  const nums = re => new Set(tokens.map(t => re.exec(t)).filter(Boolean).map(m => m[1])).size;
  if (/^(ai|ao|tc|rtd|aio)$/.test(kind)) return Math.max(nums(/^(?:I|V|VI|L|CH|AI|AQ|AO|IN|Q|VO|IO|T|U)(\d{1,2})[+]?$/), nums(/^(\d)[+]$/));
  const bits = tokens.filter(t => /^\.\d$/.test(t)).length; if (bits) return bits;
  return 0;
}
// tipo do ativo. Ordem: documentação → especial → CPU → comunicação → analógico/temperatura → digital
const SIE = { // Siemens: 3 primeiros dígitos após 6ES7 / 6ES5 / 6ED1 (estrutura das referências comerciais)
  '211': 'cpu', '212': 'cpu', '214': 'cpu', '215': 'cpu', '216': 'cpu', '217': 'cpu', '221': 'di', '222': 'dq', '223': 'mix', '231': 'ai', '232': 'ao', '234': 'aio', '235': 'aio', '241': 'com',
  '312': 'cpu', '313': 'cpu', '314': 'cpu', '315': 'cpu', '316': 'cpu', '317': 'cpu', '318': 'cpu', '319': 'cpu', '321': 'di', '322': 'dq', '323': 'mix', '331': 'ai', '332': 'ao', '334': 'aio', '335': 'aio', '307': 'psu', '390': 'rack', '360': 'com', '361': 'com', '365': 'com', '340': 'com', '341': 'com', '342': 'com', '343': 'com',
  '511': 'cpu', '512': 'cpu', '513': 'cpu', '515': 'cpu', '516': 'cpu', '517': 'cpu', '518': 'cpu', '521': 'di', '522': 'dq', '523': 'mix', '531': 'ai', '532': 'ao', '534': 'aio', '505': 'psu', '507': 'psu', '590': 'rack', '541': 'com', '545': 'com',
  '131': 'di', '132': 'dq', '134': 'ai', '135': 'ao', '138': 'special', '151': 'com', '193': 'acc' };
function codeKind(N, path) {
  const p = path.toLowerCase(); N = N.replace(/_/g, ' ').replace(/OMRON[ -]/g, ''); const n = N.replace(/[\s-]/g, '');
  if (/siemens/.test(p) && !/6ES[57]|6ED1/.test(n)) { const m0 = /\b(2[1-3]\d|3[1-3]\d|5[1-3]\d)-\d[A-Z]{2}\d/.exec(N); if (m0 && SIE[m0[1]]) return [SIE[m0[1]], `Siemens 6ES7 ${m0[1]} (prefixo omitido no nome)`]; }
  if (/SIGNALBOARD.*SB ?1221|SB ?1221/.test(N)) return ['di', 'signal board SB1221']; if (/SIGNALBOARD.*SB ?1232|SB ?1232/.test(N)) return ['ao', 'signal board SB1232'];
  if (/PLC S7 ?1500/.test(N)) return ['cpu', 'S7-1500'];
  let m = /6ES7(\d{3})/.exec(n); if (m && SIE[m[1]]) return [SIE[m[1]] === 'special' ? 'special' : SIE[m[1]], `Siemens 6ES7 ${m[1]}`];
  m = /6ES5(\d{2})/.exec(n); if (m) { const k = +m[1]; return [k <= 10 || (k >= 90 && k <= 99) ? 'cpu' : k >= 42 && k <= 43 ? 'di' : k >= 44 && k <= 45 ? 'dq' : k === 46 ? 'ai' : k === 47 ? 'ao' : k >= 95 ? 'psu' : 'special', `Siemens 6ES5 ${m[1]}x`]; }
  m = /6ED1(\d{3})/.exec(n); if (m) return [m[1] === '052' ? 'cpu' : /AM\d|ANALOG/.test(N) ? 'ai' : 'mix', `Siemens LOGO! 6ED1 ${m[1]}`];
  if (/SAFETY|FLEXI ?SOFT|SICHERHEIT|SECURITE/.test(N) || /safety/.test(p)) return ['special', 'controlador/módulo de segurança: sem simulação certificada'];
  for (const [re, k, why] of [[/TSX ?DEY|BMX ?DDI|TWD ?DDI|TM3DI|CJ1W-?ID|IO-?DI\d/, 'di', 'código do modelo'], [/TSX ?DSY|BMX ?DDO|BMX ?DRA|TWD ?D[DR]O|TM3DQ|CJ1W-?O[DCA]|IO-?(?:RO|TO)\d/, 'dq', 'código do modelo'], [/BMX ?DDM|TWD ?DMM|TM3DM|EASY-?E4-.*E1\b|-8RE1|-16RE1/, 'mix', 'código do modelo'],
    [/TSX ?AEY|BMX ?AMI|TWD ?AMI|CJ1W-?AD|CQM1-?AD|IO-?AI\d/, 'ai', 'código do modelo'], [/TSX ?ASY|BMX ?AMO|TWD ?AMO|CJ1W-?DA|IO-?AO\d/, 'ao', 'código do modelo'], [/BMX ?AMM|TWD ?AMM|CJ1W-?MAD/, 'aio', 'código do modelo'], [/BMX ?ART|IO-?ATC|CJ1W-?TC|CJ1W-?PTS/, 'tc', 'código do modelo'],
    [/TSX ?P[45]7|TSX ?37|TSX ?17|BMX ?P34|CJ\d[MH]?[ -]?CPU|EASY ?E4-?[AD]C-?12[RT]C1|EC4P|ZELIO LOGIC|EASY-?E4-.*C1\b|MILLENIUM|\bM3\b|CRIO ?9\d{3}\b.*CONTROLLER/, 'cpu', 'código do modelo'], [/TSX ?PSY|BMX ?CPS|ABL\d|CJ1W ?-?PA/, 'psu', 'código do modelo'], [/BMX ?XBP|TSX ?RKY/, 'rack', 'código do modelo'], [/DRT2-?ID|STB ?DDI/, 'di', 'código do modelo (E/S remota)'], [/DRT2-?OD|STB ?DDO/, 'dq', 'código do modelo (E/S remota)'],
    [/STB ?A[CV]I|CQM1 ?-?AD/, 'ai', 'código do modelo'], [/STB ?A[CV]O/, 'ao', 'código do modelo'], [/TSX ?CTY/, 'cnt', 'código do modelo (contagem)'], [/TSX ?DMY/, 'mix', 'código do modelo'], [/TWD ?AL?M/, 'aio', 'código do modelo'], [/TSX ?CFY|TSX ?PAY|PM ?3200|PMXCDA|EJ1/, 'special', 'passo-a-passo/segurança/medição/controle dedicado: sem modelo'],
    [/IM ?36\d|IM ?153|6ES7 ?153|SCALANCE|CJ1W ?-?ETN/, 'com', 'interface/comunicação'], [/IO-?PT\d|IO-?RTD/, 'rtd', 'código do modelo'], [/IO-?LC\d/, 'special', 'célula de carga: sem modelo'], [/CHANNEL \d TERMINAL|FRONTVIEW|FACADE|FAÇADE/, 'acc', 'borne/vista frontal: documentação'],
    [/EASY-?COM|REMOTE ?TERMINAL|TSX ?(?:REY|ETY|SCY|ETZ|SAY|FPP|IBY)|BMX ?(?:NOE|NOC|NRP|NOM|EIA|CRA|PRA)|CJ1W-?(?:ETN|SCU|CLK|DRM|PRM)|CRIO ?98\d\d|CMM ?EIP|TSX ?ASY ?800/, 'com', 'código do modelo'], [/ABE7|TELEFAST|DISCRET-CONNECTOR|BMXFCW|TSX ?CDP/, 'acc', 'bloco de interface/conector: documentação'],
    [/CJ1W-?NC|EJ1N|E5CN|CQM1-?(?:TC|NC)/, 'special', 'controle de temperatura/posição dedicado: sem modelo']]) if (re.test(N)) return [k, why];
  if (/cartes?_entree|\/input\/|entrees?_tor/.test(p)) return ['di', 'pasta da coleção (entradas)']; if (/cartes?_sortie|\/output\/|sorties?_tor/.test(p)) return ['dq', 'pasta da coleção (saídas)'];
  if (/cartes?_ana|\/ana\//.test(p)) return [/sortie|out/.test(p) ? 'ao' : /entree_sortie/.test(p) ? 'aio' : 'ai', 'pasta da coleção (analógico)']; if (/communication/.test(p)) return ['com', 'pasta da coleção (comunicação)'];
  return null;
}
function classify(e, D) {
  const path = e[3], name = (D.n && (D.n.en || D.n.fr || Object.values(D.n)[0])) || '', texts = (D.p || []).filter(p => p[0] === 't').map(p => p[4]);
  const T = up([name, D.n && D.n.fr, path.split('/').pop(), ...texts].join(' | ')), N = up(name + ' ' + path.split('/').pop()), model = modelOf(name, path), family = familyOf(path, model);
  const maker = (MAKERS.find(([re]) => re.test(path.toLowerCase())) || [0, 'não identificado'])[1], part = partOf(name, path), nT = (D.t || []).length;
  const tokens = texts.flatMap(s => up(s).split(/[\s|,;]+/)).filter(Boolean);
  const out = { id: e._id, path, name, maker, family, model, part, root: part ? rootOf(name, path) : '', nT, kind: 'unknown', status: 'UNSUPPORTED', ch: {}, basis: '', why: '' };
  const set = (kind, status, why, ch = {}, basis = '') => { if (status === 'GENERIC_CONFIGURABLE' && kind !== 'com' && kind !== 'cpu' && nT < 3) { status = 'PARTIAL'; why += ' · símbolo sem bornes de canal (vista resumida)'; } return Object.assign(out, { kind, status, why, ch, basis }); };
  if (e[0] === 'G' || !nT) {
    if (/CHASSIS|RACK|BACKPLANE|BASE ?PLATE|VIDE|EMPTY|RAIL/.test(T)) return set('rack', 'DOCUMENTATION_ONLY', 'rack/chassi/slot vazio: estrutura mecânica (o rack lógico é o campo rack/slot do módulo)');
    return set(/CPU/.test(N) ? 'cpu' : 'doc', 'DOCUMENTATION_ONLY', 'sem bornes (vista de painel/miniatura): só documentação');
  }
  if (/HMI|MAGELIS|HMIET|TOUCH ?PANEL|\bPANEL\b|\bOP ?\d|\bTP ?\d|DISPLAY/.test(N)) return set('hmi', 'DOCUMENTATION_ONLY', 'IHM física: use a IHM VoltAcademy (TAGs compartilhadas)');
  if (/CHASSIS|RACK\b|BACKPLANE|\bBASE\b.*SLOT/.test(N)) return set('rack', 'DOCUMENTATION_ONLY', 'rack/chassi: estrutura mecânica');
  if (/SINUMERIK|NC ?4\d\d|POSITION|AXIS|AXE|SERVO|STEPPER|\bPU-?A\b|AS0\dPU|PULSE|\bLC-?A\b|AS0\dLC|LOAD ?CELL|PESAGE|WEIGH|ENCODER|CODEUR|SSI\b|MOTION|6SE7/.test(T)) return set('special', 'UNSUPPORTED', 'movimento/posicionamento/pesagem/encoder: sem modelo no motor V8');
  if (/\bPM ?12\d\d|POWER ?SUPPLY|ALIMENTATION|\b6EP|PS ?30\d|\bPSU\b|\bPWR\b.*SUPPLY/.test(N)) return set('psu', 'PARTIAL', 'fonte do sistema: use a fonte 24 Vcc nativa (fonte_24) para alimentar CPU e campo');
  // identidade pelo código do modelo (estrutura das referências do fabricante) e pela pasta da coleção
  const code = codeKind(N, path); if (code) { const [k, why] = code;
    if (k === 'special') return set('special', 'UNSUPPORTED', why); if (k === 'psu') return set('psu', 'PARTIAL', why + ': use a fonte 24 Vcc nativa'); if (k === 'rack' || k === 'acc') return set(k, 'DOCUMENTATION_ONLY', why);
    if (k === 'com') return set('com', 'GENERIC_CONFIGURABLE', why + ': perfil genérico de adaptador (estado e latência educacionais; protocolo não simulado)');
    if (k === 'cpu') return set('cpu', 'PARTIAL', why + (part ? ` (parte ${part.k}${part.n ? '/' + part.n : ''})` : '') + ': contagem de canais não verificada; perfil genérico 8 ED/6 SD editável');
    const n = labelChannels(tokens, k), ok = n && nT >= 3; const lab = { di: 'entradas digitais', dq: 'saídas digitais', mix: 'E/S digital mista', ai: 'entradas analógicas', ao: 'saídas analógicas', aio: 'analógico misto', tc: 'termopar', rtd: 'RTD', cnt: 'contador rápido' }[k];
    if (ok && k !== 'mix' && k !== 'aio' && k !== 'cnt') return set(k, 'GENERIC_CONFIGURABLE', `${lab}: perfil genérico (${why}; canais pelos rótulos do símbolo, não verificados em ficha)`, { n }, 'rótulos de canal no símbolo');
    return set(k, 'PARTIAL', `${lab} (${why})${part ? `, parte ${part.k}${part.n ? '/' + part.n : ''}` : ''}: contagem de canais não identificada no símbolo`); }
  if (/PROFIBUS|PROFINET|ETHERNET|SWITCH|\bCSM\b|\bCP ?\d|\bCM ?12|\bCM ?\d|RS ?485|RS ?422|RS ?232|MODBUS|DEVICENET|CANOPEN|\bETN|\bEIP|AS-?I\b|\bIM ?15|INTERFACE MODULE|ADAPTER|COUPLER|COUPLEUR|AS00SCM|\bSCM\b|6GK|6ES7 ?241|COMMUNICATION|\bNET\b.*MODULE/.test(N)) return set('com', 'GENERIC_CONFIGURABLE', 'comunicação/adaptador de E/S remota: perfil genérico de adaptador (estado e latência educacionais; protocolo não simulado)');
  const isCpu = /\bCPU\b|\bLOGO!?\b|CONTROLLER|AUTOMATE|\bS7-1200\b.*12\d\dC|\b121[1-7]C\b|\bAS2\d\d[A-Z]*-?A?\b|DVP\d+S|1762-L|TWD ?L|TM2\d\d|M221|M241|M251|BMX ?P34|CJ\dM?-?CPU|UNITRONICS|VISION|JAZZ|SAMBA|EASY ?\d|S500|S4TH|MICRO ?8\d\d|\bL\d\d[A-Z]{2,3}\b/.test(N);
  if (isCpu && !/\bSM ?12|EXTENSION|EXPANSION|MODULE (D|A)I/.test(N)) {
    const m = /(\d+)\s*(?:DI|ED|E\b|INPUTS?)[^0-9]{0,6}(\d+)\s*(?:DQ|DO|SD|S\b|Q\b|OUTPUTS?)/.exec(T);
    if (m) return set('cpu', 'GENERIC_CONFIGURABLE', 'CPU: perfil genérico configurável com a contagem rotulada no símbolo (não verificada em ficha do fabricante)', { di: +m[1], dq: +m[2] }, 'rótulos do símbolo');
    return set('cpu', 'PARTIAL', part ? `CPU (parte ${part.k}${part.n ? '/' + part.n : ''}): contagem total de canais não está no símbolo; perfil genérico 8 ED/6 SD editável` : 'CPU: contagem de canais não está no símbolo; perfil genérico 8 ED/6 SD editável');
  }
  // analógico / temperatura (identidade pelo nome/código; Siemens 6ES7 231/232/234, Rockwell IF/OF/IE/OE/IT/IR, Delta AD/DA/XA/TC/RTD, Schneider AI/AQ/AM/TI)
  const sie = /6ES7 ?(\d)(\d{2})/.exec(N.replace(/\s/g, ' ')), sie3 = sie ? sie[1] + sie[2] : '';
  const isTc = /THERMOCOUPLE|THERMOCOUPLE|\bTC\b|TC-?A\b|AS0\dTC|AS08TC|1762-IT|1769-IT|\bIT\d\b|SM ?1231 ?TC|TM3TI|THERMO/.test(N) || sie3 === '231' && /TC/.test(T);
  const isRtd = /\bRTD\b|PT ?100|PT ?1000|RESISTANCE|AS0\dRTD|1762-IR|1769-IR|\bIR\d\b/.test(N) || sie3 === '231' && /RTD/.test(T);
  const isAI = /\bAI\b|\d\s*AI\b|ANALOG(UE)? ?IN|ENTREES? ANALOG|ANA_IN|AS0\dAD|AS08AD|-IF\d|IF\d{1,2}\b|-IE\d|\bIE\d|TM3AI|AMI\d|\bSM ?1231\b/.test(N) || sie3 === '231' || /ANALOG INPUTS?/.test(T);
  const isAO = /\bAO\b|\bAQ\b|\d\s*A[OQ]\b|ANALOG(UE)? ?OUT|SORTIES? ANALOG|AS0\dDA|-OF\d|OF\d\b|-OE\d|OE\d\b|TM3AQ|AMO\d|\bSM ?1232\b/.test(N) || sie3 === '232' || /ANALOG OUTPUTS?/.test(T);
  const cnt = k => labelChannels(tokens, k), num = (re) => { const m = re.exec(N); return m ? +m[1] : 0; };
  const codeN = num(/AS(\d\d)(?:AD|DA|TC|RTD|XA)|TM3A[IQ](\d)|-I[FERT](\d{1,2})|-O[FE](\d{1,2})|(\d)\s*AI\b|(\d)\s*A[OQ]\b/);
  const chan = (k, re) => { const L = cnt(k); if (L) return [L, 'rótulos de canal no símbolo']; const m = re && re.exec(N + ' ' + T); if (m) { const v = +(m.slice(1).find(Boolean)); if (v) return [v, 'código/descrição do modelo (não verificada em ficha)']; } return [0, '']; };
  if (isTc || isRtd) { const k = isTc ? 'tc' : 'rtd', [n, b] = chan(k, /AS(\d\d)(?:TC|RTD)|I[TR](\d)\b|(\d)\s*(?:X|×)?\s*(?:TC|RTD)\b|TM3TI(\d)/);
    return n ? set(k, 'GENERIC_CONFIGURABLE', `entradas de ${isTc ? 'termopar' : 'RTD'}: perfil genérico (tipos e faixas IEC educacionais, não do fabricante)`, { n }, b) : set(k, 'PARTIAL', 'temperatura: número de canais não identificado no símbolo'); }
  if (isAI && isAO || /\bXA\b|AS06XA|\bAM\d\b.*ANALOG|TM3AM|1794-IE\dX? ?OE|SM ?1234|6ES7 ?234/.test(N)) {
    const a = /(\d)\s*AI\D{0,4}(\d)\s*A[OQ]/.exec(T) || /IE(\d)X? ?OE(\d)/.exec(N);
    return a ? set('aio', 'GENERIC_CONFIGURABLE', 'analógico misto: perfil genérico AI+AO (não verificado em ficha)', { ai: +a[1], ao: +a[2] }, 'rótulos/código do símbolo') : set('aio', 'PARTIAL', 'analógico misto: canais não identificados no símbolo');
  }
  if (isAI) { const [n, b] = chan('ai', /AS(\d\d)AD|-IF(\d{1,2})|-IE(\d{1,2})|TM3AI(\d)|(\d)\s*AI\b|AMI(\d)/); return n ? set('ai', 'GENERIC_CONFIGURABLE', 'entradas analógicas: perfil genérico (faixas 0–10 V / 4–20 mA educacionais)', { n }, b) : set('ai', 'PARTIAL', part ? `entradas analógicas (parte ${part.k}): canais do dispositivo completo não estão nesta parte` : 'entradas analógicas: canais não identificados'); }
  if (isAO) { const [n, b] = chan('ao', /AS(\d\d)DA|-OF(\d{1,2})|-OE(\d{1,2})|TM3AQ(\d)|(\d)\s*A[OQ]\b|AMO(\d)/); return n ? set('ao', 'GENERIC_CONFIGURABLE', 'saídas analógicas: perfil genérico', { n }, b) : set('ao', 'PARTIAL', part ? `saídas analógicas (parte ${part.k}): canais do dispositivo completo não estão nesta parte` : 'saídas analógicas: canais não identificados'); }
  if (/COUNTER|COMPTEUR|\bHSC\b|HIGH ?SPEED|\bCTR\b|ZAEHL/.test(T)) return set('cnt', 'PARTIAL', 'contador rápido: perfil genérico de 2 canais disponível; canais do modelo não identificados');
  // digital
  const isDI = /\bDI\b|\d+\s*DI\b|\bDI\s*\d|DIGITAL ?IN|ENTREES? (TOR|LOGIQUE|NUMERIQUE)|\bINPUTS?\b|\bENTR|\d+I\b|\d+I DC|-I[BVAQNGM]\d{1,2}|\bI[BV]\d{1,2}\b|AS\d\dAM|TM3DI|DDI\d|6ES7 ?221|SM ?1221/.test(N) || sie3 === '221' || /\bINPUTS?\b|\bDI[AB]\b|ENTREES?/.test(T);
  const isDQ = /\bD[QO]\b|\d+\s*D[QO]\b|\bD[QO]\s*\d|DIGITAL ?OUT|SORTIES? (TOR|LOGIQUE|RELAIS)|\bOUTPUTS?\b|\bRELAY|RELAIS|\d+Q\b|-O[BWAXV]\d{1,2}|\bO[BW]\d{1,2}\b|AS\d\dAN|TM3DQ|DDO\d|DRA\d|6ES7 ?222|SM ?1222/.test(N) || sie3 === '222' || /\bOUTPUTS?\b|\bD[QO][AB]\b|SORTIES?|RELAY/.test(T);
  const mix = isDI && isDQ || sie3 === '223' || /AS\d\dAP|TM3DM|DMM\d|SM ?1223|\d+I[-/ ]\d+Q/.test(N);
  if (mix) { const m = /(\d+)\s*(?:DI|I)\b\D{0,4}(\d+)\s*(?:D[QO]|Q)\b/.exec(N + ' ' + T) || /AS(\d\d)AP/.exec(N); const di = m ? +m[1] : 0, dq = m ? +(m[2] || (m[1] / 2)) : 0;
    if (m && /AS\d\dAP/.test(N)) return set('mix', 'PARTIAL', 'E/S digital mista: divisão entradas/saídas não está no símbolo');
    return di && dq ? set('mix', 'GENERIC_CONFIGURABLE', 'E/S digital mista: perfil genérico (24 Vcc, saídas a relé educacionais)', { di, dq }, 'rótulos/código do símbolo') : set('mix', 'PARTIAL', part ? `E/S mista (parte ${part.k}): contagem total não está nesta parte` : 'E/S digital mista: contagem não identificada'); }
  if (isDI || isDQ) { const k = isDI ? 'di' : 'dq', L = cnt(k), m = (isDI ? /(\d+)\s*(?:X\s*)?(?:DI|I\b|INPUTS?)|DI\s*(\d+)|AS(\d\d)AM|-I[BVAQNGM](\d{1,2})|TM3DI(\d+)|DDI(\d+)/ : /(\d+)\s*(?:X\s*)?(?:D[QO]|Q\b|OUTPUTS?|RELAY)|D[QO]\s*(\d+)|AS(\d\d)AN|-O[BWAXV](\d{1,2})|TM3DQ(\d+)|DDO(\d+)|DRA(\d+)/).exec(N + ' ' + T);
    const n = L || (m ? +(m.slice(1).find(Boolean)) : 0), b = L ? 'rótulos de canal no símbolo' : 'código/descrição do modelo (não verificada em ficha)';
    return n && n <= 64 ? set(k, 'GENERIC_CONFIGURABLE', `${isDI ? 'entradas' : 'saídas'} digitais: perfil genérico (24 Vcc${isDI ? '' : ', saídas a relé'} educacional)`, { n }, b) : set(k, 'PARTIAL', part ? `${isDI ? 'entradas' : 'saídas'} digitais (parte ${part.k}): contagem total não está nesta parte` : 'digital: contagem não identificada'); }
  if (/TELEFAST|BORNIER|INTERFACE ?TERMINAL|SUB-?D|CABLE/.test(T)) return set('acc', 'DOCUMENTATION_ONLY', 'bloco de interface/cabo pré-fabricado: documentação (use bornes nativos)');
  return set('unknown', 'UNSUPPORTED', 'ativo de automação sem tipo identificável pelos metadados, nome ou rótulos');
}

const items = [];
for (const [id, e] of Object.entries(BR.entries)) { if (!AUTO.test(e[3])) continue; const D = defs[id]; if (!D) continue; items.push(classify(Object.assign([...e], { _id: id }), D)); }
// partes de multipartes: o dispositivo é uma instância só; cada parte é uma vista que precisa de vínculo explícito
const roots = {}; for (const x of items) if (x.part) (roots[x.family + '|' + x.root] = roots[x.family + '|' + x.root] || []).push(x);
for (const x of items) if (x.part) x.parts = roots[x.family + '|' + x.root].length;
const count = {}, byKind = {}, byMaker = {};
for (const x of items) { count[x.status] = (count[x.status] || 0) + 1; (byKind[x.kind] = byKind[x.kind] || {})[x.status] = (byKind[x.kind][x.status] || 0) + 1; (byMaker[x.maker] = byMaker[x.maker] || {})[x.status] = (byMaker[x.maker][x.status] || 0) + 1; }
const CODE = { VALIDATED: 'V', GENERIC_CONFIGURABLE: 'C', PARTIAL: 'P', UNSUPPORTED: 'U', DOCUMENTATION_ONLY: 'D' };
const map = {}; for (const x of items) map[x.id] = [CODE[x.status], x.kind, x.ch, x.family, x.maker, x.model, x.part ? [x.part.k, x.part.n || 0, x.root] : 0, x.why, x.basis];
writeFileSync(join(OUT, 'hardware.js'), `window.__qetLib&&window.__qetLib.hardware&&window.__qetLib.hardware(${JSON.stringify({ v: IDX.v, m: map })});\n`);
const report = { source: 'qelectrotech-elements', commit: IDX.commit, libVersion: IDX.v, total: items.length, count, byKind, byMaker, manufacturerDocs: 'indisponível nesta sessão (hosts da Siemens, Rockwell e Delta bloqueados pela rede): nenhum modelo de fabricante marcado VALIDATED', items };
writeFileSync(join(OUT, 'hardware-report.json'), JSON.stringify(report) + '\n');
console.log(JSON.stringify({ total: items.length, count, byKind: Object.fromEntries(Object.entries(byKind).map(([k, v]) => [k, v])) }));
// PLC_HARDWARE_COVERAGE.md (gerado; evidência de teste = blocos V9.11 de tests/simulacao.test.mjs)
{
  const SIM = { cpu: 'CPU mestre nativa (clp~): Ladder, TAGs, HMI', di: 'módulo DI nativo (mod~di)', dq: 'módulo DQ a relé (mod~dq)', ai: 'módulo AI (bruto 0…27648, escala, qualidade)', ao: 'módulo AO (sinal → atuador)', aio: 'módulo AI/AO', mix: 'módulo DI/DQ', tc: 'módulo TC (0,1 °C, faixas IEC, sensor aberto)', rtd: 'módulo RTD (0,1 °C, Pt100/Pt1000)', cnt: 'módulo contador (bordas por passo)', com: 'adaptador COM (nó remoto, latência 20 ms)' };
  const EVID = { cpu: 'V9.11-1, V9.11-2', di: 'V9.11-2, V9.11-3', dq: 'V9.11-2, V9.11-3', ai: 'V9.11-2, V9.11-3', ao: 'V9.11-2, V9.11-3', aio: 'V9.11-2', mix: 'V9.11-2', tc: 'V9.11-2, V9.11-3', rtd: 'V9.11-2, V9.11-3', com: 'V9.11-4 (preset nativo)', cnt: 'sem teste dedicado' };
  const esc = s => String(s ?? '').replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ');
  const chTxt = c => c.n ? `${c.n}` : c.di ? `${c.di} DI / ${c.dq} DQ` : c.ai ? `${c.ai} AI / ${c.ao} AO` : '—';
  const order = ['VALIDATED', 'GENERIC_CONFIGURABLE', 'PARTIAL', 'UNSUPPORTED', 'DOCUMENTATION_ONLY'];
  let md = `# PLC_HARDWARE_COVERAGE — catálogo de automação (V9.11)\n\nGerado por \`node scripts/plc-hardware-coverage.mjs\` a partir de \`dist/qet-lib\` (coleção \`qelectrotech-elements\` @ \`${IDX.commit || '?'}\`, biblioteca \`${IDX.v}\`).\n\n`;
  md += `**Não há cobertura total.** Nenhum modelo comercial está VALIDATED: as fichas técnicas dos fabricantes não puderam ser consultadas nesta sessão (hosts da Siemens, Rockwell e Delta bloqueados pela rede). Contagens de canais vêm só do próprio símbolo (rótulos/código do modelo); quando ausentes, o perfil usa uma contagem **assumida e editável**, marcada no projeto.\n\n`;
  md += `## Resumo\n\n| Status | Ativos |\n|---|---|\n${order.map(s => `| ${s} | ${count[s] || 0} |`).join('\n')}\n| **Total** | **${items.length}** |\n\n`;
  md += `- VALIDATED: perfil conferido em ficha oficial e pinagem (nenhum nesta versão).\n- GENERIC_CONFIGURABLE: tipo e nº de canais identificados no símbolo; simulado com perfil genérico educacional.\n- PARTIAL: tipo identificado, contagem/divisão não identificada (perfil assumido e editável) ou função só parcialmente simulada (fonte).\n- UNSUPPORTED: motion, pesagem, encoder, posicionamento ou tipo não identificável — permanece símbolo gráfico.\n- DOCUMENTATION_ONLY: rack, IHM, acessórios, cabos, símbolos sem bornes — só documentação.\n\n`;
  md += `## Por tipo\n\n| Tipo | ${order.join(' | ')} | Simulação |\n|---|${order.map(() => '---').join('|')}|---|\n${Object.entries(byKind).sort().map(([k, v]) => `| ${k} | ${order.map(s => v[s] || 0).join(' | ')} | ${SIM[k] || 'símbolo gráfico'} |`).join('\n')}\n\n`;
  md += `## Por fabricante\n\n| Fabricante | ${order.join(' | ')} |\n|---|${order.map(() => '---').join('|')}|\n${Object.entries(byMaker).sort().map(([k, v]) => `| ${esc(k)} | ${order.map(s => v[s] || 0).join(' | ')} |`).join('\n')}\n\n`;
  md += `## Compatibilidade\n\nMódulo e CPU precisam da mesma família (ex.: \`s7-1200\`, \`micrologix\`, \`delta-as\`); módulos e CPUs genéricos VoltAcademy só combinam entre si. Família incompatível, slot ocupado, endereço duplicado e nó remoto sem adaptador deixam o módulo inativo com diagnóstico.\n\n`;
  md += `## Lacunas conhecidas do catálogo (testes V9.11-2)\n\n- Rockwell MicroLogix (1762): sem DI, AI e AO na coleção QET.\n- Siemens S7-1200: sem módulo de termopar com bornes; RTD só SM1231 1 canal (PARTIAL); DI/DQ sem contagem no símbolo (PARTIAL, contagem assumida).\n- CPUs: nenhuma CPU traz a contagem de E/S nos bornes do símbolo → todas PARTIAL com 8 ED / 6 SD assumidos e editáveis.\n\n`;
  md += `## Inventário completo\n\n| Modelo | Fabricante | Família | Tipo | Canais | Status | Perfil / simulação | Fonte (caminho QET) | Base | Evidência |\n|---|---|---|---|---|---|---|---|---|---|\n`;
  for (const x of items.slice().sort((a, b) => (a.maker + a.family + a.model).localeCompare(b.maker + b.family + b.model)))
    md += `| ${esc(x.model)}${x.part ? ` (parte ${x.part.k}${x.part.n ? '/' + x.part.n : ''})` : ''} | ${esc(x.maker)} | ${esc(x.family)} | ${x.kind} | ${chTxt(x.ch)} | ${x.status} | ${esc(['GENERIC_CONFIGURABLE', 'PARTIAL'].includes(x.status) && SIM[x.kind] ? SIM[x.kind] + ' — ' + x.why : x.why)} | \`${esc(x.path)}\` | ${esc(x.basis || '—')} | ${['GENERIC_CONFIGURABLE', 'PARTIAL'].includes(x.status) ? EVID[x.kind] || '—' : '—'} |\n`;
  writeFileSync(join(ROOT, 'PLC_HARDWARE_COVERAGE.md'), md);
}
