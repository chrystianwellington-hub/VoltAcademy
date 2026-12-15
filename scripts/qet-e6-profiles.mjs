#!/usr/bin/env node
// Etapa 6 · perfis de simulação por família para símbolos QElectroTech (curadoria símbolo a símbolo).
// O registro V9.9 (behavior.js) liga símbolos a tipos nativos por metadado/nome e confere os bornes num circuito
// mínimo; ele NÃO confere se a função do símbolo é a do tipo (ex.: capacitor ligado a "sensor", contato de força NF
// ligado a "contator NA"). Aqui só entra o que foi revisado pela pasta de origem da coleção e pelo nome do arquivo,
// com o tipo nativo que corresponde à função real. Os bornes são mapeados pelo app (qbMap: número do borne,
// simetria de 2 bornes ou colunas de polos); mapa "por posição" é recusado.
// Uso: node scripts/build-standalone.mjs && node scripts/qet-e6-profiles.mjs [--write]
//   sem --write: confere se a tabela embutida em simulador/comandos-eletricos.html é igual à gerada (sai 1 se não).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

// família → pasta (relativa a 10_electric/) → { arquivo: tipo nativo }. Fora desta lista: não entra.
export const E6_SPEC = [
  ['conexao', '10_allpole/100_folio_referencing', { '01coming_arrow': 'cabo_in', 'm_cable_folio_from_h': 'cabo_in', '02going_arrow': 'cabo_out', 'm_cable_folio_next_h': 'cabo_out' }],
  ['conexao', '10_allpole/130_terminals_terminal_strips', { borne_3: 'borne', borne_31: 'borne', borne_continuite: 'borne', borne_continuite2: 'borne', bornedouble: 'borne', borne_finale: 'juncao', borne_finale1: 'juncao' }],
  ['conexao', '10_allpole/130_terminals_terminal_strips/95_terminals_spring_box', { 'wire-connector-2-port': 'borne' }],
  ['comando', '10_allpole/380_signaling_operating/20_push_buttons', { foot_no: 'botao_na', spin_tlacitko: 'botao_na', foot_nc: 'botao_nf', rozpin_tlacitko: 'botao_nf', foot_no_nc: 'pulsador_na_nf' }],
  ['comando', '91_en_60617/en_60617_07/en_60617_07_07', { en_60617_07_07_06: 'emergencia', en_60617_07_07_04: 'seletora' }],   // principais da Etapa 3
  ['protecao', '10_allpole/200_fuses_protective_gears/11_circuit_breakers', { 'disjonct-m_1f': 'disjuntor', disjonct_m_1f: 'disjuntor', 'disjonct-m_1fn': 'disjuntor_bi', 'disjonct-m_2f': 'disjuntor_bi', 'disjonct-m_2f2': 'disjuntor_bi', disjoncteur2: 'disjuntor_bi',
    'disjonct-m_3f': 'disjuntor_tm3', disjonct_m_3f: 'disjuntor_tm3', disjoncteur4: 'disjuntor_tm3', jistic_3p: 'disjuntor_tm3' }],
  ['protecao', '11_singlepole/200_fuses_protective_gears/11_circuit_breakers', { 'disjonct-m': 'disjuntor', disjoncteur1: 'disjuntor', jistic_1p: 'disjuntor' }],
  ['protecao', '10_allpole/200_fuses_protective_gears/10_fuses', { pojistka1p: 'fusivel', poj_odpinac: 'fusivel', pojistka3p: 'fusiveis_3', poj_odpinac_3p: 'fusiveis_3', sec_fus4: 'fusiveis_3', sectionneur_3_fusibles: 'fusiveis_3' }],
  ['protecao', '11_singlepole/200_fuses_protective_gears/10_fuses', { fusible: 'fusivel', sec_fus1: 'fusivel' }],
  ['protecao', '10_allpole/200_fuses_protective_gears/12_magneto_thermal_circuit_breakers', { fa4202_disjoncteur_moteur_3p: 'disjuntor_motor', gv2p: 'disjuntor_motor', 'dis_mag_term_3f-1': 'disjuntor_tm3', 'dis_mag_term_3f-2': 'disjuntor_tm3', 'disjoncteur_magneto-thermique': 'disjuntor_tm3' }],
  ['protecao', '10_allpole/200_fuses_protective_gears/30_thermal_relays', { relais_therm4: 'rele_termico', relais_therm4_1: 'rele_termico', relais_therm4_1_wide: 'rele_termico', relais_therm4_wide: 'rele_termico' }],
  ['protecao', '10_allpole/310_relays_contactors_contacts/02_contacts_cross_referencing/15_protection_contacts', { act_termique_no_esclave: 'ft_na', act_thermique_nf_esclave: 'ft_nf' }],
  ['protecao', '10_allpole/310_relays_contactors_contacts/03_contacts', { contact_relais_nf: 'ft_nf' }],   // principal da Etapa 3 (equivalência já testada)
  ['contator', '10_allpole/310_relays_contactors_contacts/01_coils', { bobine3: 'bobina', comm_courant_alter: 'bobina', comm_courant_continue: 'bobina', comm_rapides: 'bobina' }],
  ['contator', '10_allpole/310_relays_contactors_contacts/02_contacts_cross_referencing/01_auxiliary_contacts', { con_simple: 'contato_na', con_simple_nf: 'contato_nf', mirror_switch_nc: 'contato_nf' }],
  ['contator', '10_allpole/310_relays_contactors_contacts/02_contacts_cross_referencing/02_power_contacts', { com_puiss1: 'contato_na', com_puiss4: 'contator_forca', com_puiss_3P_inv: 'contator_forca', com_puiss_3P_inv2: 'contator_forca' }],
  ['sinal', '10_allpole/380_signaling_operating/11_optical_signaling', { 'lampara-azul': 'sinaleiro', 'lampara-red': 'sinaleiro', 'lampara-verde': 'sinaleiro', lampe2: 'sinaleiro', voyant_avec_transfo: 'sinaleiro', voyant_flash: 'sinaleiro' }],
  ['sinal', '10_allpole/380_signaling_operating/12_acoustic_signaling', { avertisseur: 'buzina', buzzer: 'buzzer', sirene: 'sirene' }],
  ['sinal', '10_allpole/391_consumers_actuators/60_lightings', { lamp: 'sinaleiro' }],
  ['motor', '10_allpole/391_consumers_actuators/10_engines', { moteur_tri_de: 'motor_6p' }],
  ['sensor', '10_allpole/390_sensors_instruments/01_sensors_capacitive', { capteur_capacitif_no: 'sensor_cap_na', capteur_de_proximite: 'sensor_cap_na', capteur_capacitif_nc: 'sensor_cap_nf' }],
  ['sensor', '10_allpole/390_sensors_instruments/02_sensors_inductive', { capteur_ind_no_2p: 'sensor', capteur_inductif_2: 'sensor', capteur_inductif_no: 'sensor', capteur_ind_nc_2p: 'sensor_ind_nf', capteur_inductif_nc: 'sensor_ind_nf' }],
  ['sensor', '10_allpole/390_sensors_instruments/04_sensors_optical', { capteur_opt_no_2p: 'fotocelula_na', captlumiere: 'fotocelula_na', cellule_photoelectrique_recepteur: 'fotocelula_na' }],
  ['sensor', '10_allpole/390_sensors_instruments/41_limit_switches', { fin_de_course_no: 'fim_curso_na', fin_de_course_came_no: 'fim_curso_na', fin_de_course_came_2_no: 'fim_curso_na',
    fin_de_course_nf: 'fim_curso_nf', fin_course_nc: 'fim_curso_nf', fin_de_course_came_nf: 'fim_curso_nf', fin_de_course_came_2_nf: 'fim_curso_nf' }],
  ['timer', '10_allpole/310_relays_contactors_contacts/01_coils', { bobine_tempo_travail: 'temporizador', comm_travail_retardee: 'temporizador', bobine_tempo_repos: 'temporizador_off', comm_repos_retardee: 'temporizador_off' }],
  ['timer', '10_allpole/310_relays_contactors_contacts/02_contacts_cross_referencing/11_delayed_contacts', { con_simple_tmp_r: 'temp_na', con_simple_tmp_t: 'temp_na', zpozdeny_odpad: 'temp_na', con_simple_nf_tmp_r: 'temp_nf', con_simple_nf_tmp_t: 'temp_nf' }],
];

const write = process.argv.includes('--write');
const LIB = 'dist/qet-lib', SRC = 'simulador/comandos-eletricos.html';
const rep = JSON.parse(readFileSync(join(LIB, 'behavior-report.json'), 'utf8'));
const byPath = new Map(Object.entries(rep.entries).map(([id, e]) => [e[3], id]));
const want = [], miss = [];
for (const [fam, dir, files] of E6_SPEC) for (const [f, type] of Object.entries(files)) {
  const path = `10_electric/${dir}/${f}.elmt`, id = byPath.get(path); if (!id) { miss.push(path); continue; } want.push({ id, fam, type, path });
}
if (miss.length) { console.error('Símbolos ausentes na coleção:\n- ' + miss.join('\n- ')); process.exit(1); }
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(); const page = await browser.newPage(); const errs = [];
page.on('pageerror', e => errs.push(String(e)));
await page.goto(pathToFileURL(join(process.cwd(), 'dist/VoltAcademy-Comandos-Eletricos.html')).href);
await page.waitForFunction(() => window.__va && window.__va.qbMap);
const res = await page.evaluate(async W => {
  const va = window.__va, L = va.QetLib; await L.ensure(W.map(w => w.id));
  return W.map(w => { const D = L.defs.get(w.id), r = va.qbMap(D, w.type); const keys = Object.keys(va.TYPES_BASE[w.type].terms);
    return { ...w, st: r.st, conf: r.conf, why: r.why, smap: r.smap ? keys.map(k => r.smap[k]) : null }; });
}, want);
await browser.close();
const bad = res.filter(r => r.st !== 'VALIDATED_SIMULATABLE' || !r.smap);
if (bad.length || errs.length) { console.error('Mapa de bornes recusado:\n- ' + bad.map(b => `${b.path} → ${b.type}: ${b.why}`).join('\n- ') + (errs.length ? '\n' + errs.join('\n') : '')); process.exit(1); }
const table = Object.fromEntries(res.sort((a, b) => a.id < b.id ? -1 : 1).map(r => [r.id, [r.type, r.smap, r.fam, r.conf]]));
const js = `/*E6:BEGIN gerado por scripts/qet-e6-profiles.mjs — não editar à mão*/const E6_SYM = ${JSON.stringify(table)};/*E6:END*/`;
const html = readFileSync(SRC, 'utf8'), re = /\/\*E6:BEGIN[\s\S]*?\/\*E6:END\*\//;
if (!re.test(html)) { console.error('Marcadores E6 ausentes em ' + SRC); process.exit(1); }
const cur = html.match(re)[0];
const byFam = {}; for (const r of res) byFam[r.fam] = (byFam[r.fam] || 0) + 1;
console.log(JSON.stringify({ total: res.length, byFam, conf: res.reduce((o, r) => (o[r.conf] = (o[r.conf] || 0) + 1, o), {}) }));
if (write) { writeFileSync(SRC, html.replace(re, () => js)); console.log('tabela gravada em ' + SRC); }
else if (cur !== js) { console.error('Tabela embutida difere da gerada (rode com --write)'); process.exit(1); }
else console.log('Tabela embutida confere com a curadoria');
