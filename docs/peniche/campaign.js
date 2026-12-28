const form = document.querySelector('form');
const status = document.querySelector('#progress');
const button = form.querySelector('button');
const lang = document.documentElement.lang;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  const lead = Object.fromEntries(new FormData(form));
  lead.lang = lang;
  lead.campaign = 'peniche-pilot';
  lead.project = 'Nascente Living';
  lead.id = crypto.randomUUID();
  lead.updates = form.elements.updates.checked;
  const params = new URLSearchParams(location.search);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) lead[key] = (params.get(key) || '').slice(0,100);
  const fit = lead.budget === 'fit' && ['now','six'].includes(lead.timing);
  lead.segment = fit ? 'calendar' : 'shortlist';
  const encoded = btoa(Array.from(new TextEncoder().encode(JSON.stringify(lead)), n => String.fromCharCode(n)).join(''));
  button.disabled = true;
  status.textContent = form.dataset.sending;
  try {
    const response = await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...lead,_subject:'OPD Peniche buyer brief',campaign_record:'OPDSTART'+encoded+'OPDEND'})});
    const result = await response.json();
    if (!response.ok || String(result.success) !== 'true') throw new Error();
    form.hidden = true;
    const panel = document.getElementById(lead.segment);
    panel.hidden = false;
    panel.focus();
    form.reset();
  } catch {
    status.textContent = form.dataset.error;
  } finally { button.disabled = false; }
});
