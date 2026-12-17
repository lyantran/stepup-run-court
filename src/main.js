import { createClient, isSuccessful } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';
import { TransactionHashVariant } from 'genlayer-js/types';

const $ = (s) => document.querySelector(s);
const form = $('#caseForm'), statusEl = $('#status'), casesEl = $('#cases');
let account = null;
const configured = import.meta.env.VITE_CONTRACT_ADDRESS || localStorage.getItem('stepup-contract') || '0xF3905BfDe34732e364E9Bd24b21DB2250D764970';
$('#contract').value = configured;
form.case_id.value = `case-${Date.now().toString(36)}`;

function client(withWallet=false) {
  return createClient({ chain: studionet, ...(withWallet && account ? { account, provider: window.ethereum } : {}) });
}
function address() {
  const a = $('#contract').value.trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(a)) throw new Error('Enter a valid deployed contract address first.');
  localStorage.setItem('stepup-contract', a); return a;
}
function setStatus(text, kind='') { statusEl.textContent = text; statusEl.className = kind; }
function esc(x='') { return String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function preview() {
  const d = +form.distance_m.value, t = +form.duration_sec.value;
  if (!d || !t) return;
  const pace = t / (d/1000), m = Math.floor(pace/60), s = String(Math.round(pace%60)).padStart(2,'0');
  $('#preview').textContent = `Preview: ${(d/1000).toFixed(2)} km · pace ${m}:${s}/km · ${(d/t*3.6).toFixed(1)} km/h`;
}
form.addEventListener('input', preview); preview();

$('#connect').onclick = async () => {
  try {
    if (!window.ethereum) throw new Error('No EIP-1193 wallet found. Install/connect OKX Wallet or MetaMask.');
    [account] = await window.ethereum.request({ method: 'eth_requestAccounts' });
    $('#connect').textContent = `${account.slice(0,6)}…${account.slice(-4)}`;
    setStatus('Wallet connected. Refresh cases or submit a dispute.', 'ok');
  } catch(e) { setStatus(e.message, 'error'); }
};

async function loadCases() {
  try {
    setStatus('Reading cases from GenLayer Studionet…');
    const c = client(), a = address();
    const [ids, total] = await Promise.all([
      c.readContract({ address:a, functionName:'get_case_ids', args:[], transactionHashVariant:TransactionHashVariant.LATEST_FINAL }),
      c.readContract({ address:a, functionName:'get_total_cases', args:[], transactionHashVariant:TransactionHashVariant.LATEST_FINAL })
    ]);
    $('#total').textContent = String(total);
    const list = Array.from(ids || []).slice(-20).reverse();
    if (!list.length) { casesEl.innerHTML = '<p class="empty">No cases yet. Open the first one.</p>'; setStatus('Contract connected. No cases yet.', 'ok'); return; }
    const records = await Promise.all(list.map(id => c.readContract({ address:a, functionName:'get_case', args:[id], transactionHashVariant:TransactionHashVariant.LATEST_FINAL })));
    casesEl.innerHTML = records.map(raw => {
      const r = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return `<article class="case"><div class="caseTop"><b>${esc(r.case_id)}</b><span class="verdict ${esc(r.verdict)}">${esc(r.verdict.replaceAll('_',' '))}</span></div>
      <p>${esc(r.reasoning)}</p><small>${esc(r.runner)} · ${(r.distance_m/1000).toFixed(2)} km · confidence ${r.confidence}%</small>
      ${r.deterministic_flags?.length ? `<small class="flags">Flags: ${esc(r.deterministic_flags.join('; '))}</small>` : ''}</article>`;
    }).join('');
    setStatus(`Loaded ${list.length} on-chain case(s).`, 'ok');
  } catch(e) { setStatus(e.message || String(e), 'error'); }
}
$('#refresh').onclick = loadCases;
if (configured) loadCases();

form.onsubmit = async (e) => {
  e.preventDefault();
  try {
    if (!account) await $('#connect').onclick();
    if (!account) return;
    const a = address(), c = client(true), f = new FormData(form);
    const args = [f.get('case_id'), f.get('runner'), +f.get('distance_m'), +f.get('duration_sec'), +f.get('cadence_spm')||0, +f.get('avg_heart_rate')||0, f.get('route_evidence'), f.get('dispute_reason')];
    const write = { address:a, functionName:'submit_case', args, value:0n };
    setStatus('Estimating GenLayer transaction fees…');
    let fees;
    try { const est = await c.estimateTransactionFeesForWrite(write); fees = { distribution:est.distribution, feeValue:est.feeValue }; }
    catch { fees = undefined; }
    setStatus('Waiting for wallet signature…');
    const hash = await c.writeContract({ ...write, ...(fees ? { fees } : {}) });
    setStatus(`Transaction ${hash} submitted. Waiting for validator decision…`);
    const tx = await c.waitForDecision({ hash });
    if (!isSuccessful(tx)) throw new Error(`Transaction decided but execution failed: ${tx.statusName || ''} ${tx.txExecutionResultName || ''}`);
    setStatus('Verdict decided by GenLayer consensus.', 'ok');
    form.case_id.value = `case-${Date.now().toString(36)}`;
    await loadCases();
  } catch(err) { setStatus(err.message || String(err), 'error'); }
};
