const SUPABASE_URL = '';
const SUPABASE_ANON_KEY = '';
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const fallbackTributes = [
  {name:'Adaeze', relationship:'Niece', message:'Aunty Nnenna had a way of making you feel seen. I will always carry her warmth, her laughter, and the way she called my name.', created_at:'2026-11-22'},
  {name:'Chinedu', relationship:'Family friend', message:'May the beautiful memories of her kindness be a blessing to everyone who had the joy of knowing her. Rest well, ma.', created_at:'2026-11-18'},
  {name:'The Al​ichi family', relationship:'With love', message:'She gave generously, listened deeply, and loved without keeping count. Her light is still with us, in every room we enter together.', created_at:'2026-11-12'}
];
let shown = 3;
const list = document.querySelector('#tribute-list');
function formatDate(value){return new Intl.DateTimeFormat('en-NG',{day:'numeric',month:'long',year:'numeric'}).format(new Date(value));}
function renderTributes(tributes){list.innerHTML=tributes.slice(0,shown).map(t=>`<article class="tribute-card"><p>${escapeHtml(t.message)}</p><div class="tribute-meta">${escapeHtml(t.name)} · ${escapeHtml(t.relationship || 'In remembrance')}<br>${formatDate(t.created_at)}</div></article>`).join('');}
function escapeHtml(value){return String(value).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
async function loadTributes(){if(!supabase){renderTributes(fallbackTributes);return;}const {data,error}=await supabase.from('tributes').select('name,relationship,message,created_at').eq('approved',true).order('created_at',{ascending:false});renderTributes(error ? fallbackTributes : (data?.length ? data : fallbackTributes));}
loadTributes();
document.querySelectorAll('[data-scroll]').forEach(button=>button.addEventListener('click',()=>document.querySelector(button.dataset.scroll)?.scrollIntoView({behavior:'smooth'})));
document.querySelector('#load-more').addEventListener('click',()=>{shown+=3;loadTributes();});
document.querySelector('#candle-button').addEventListener('click',async()=>{const count=document.querySelector('#candle-count');count.textContent=Number(count.textContent)+1;document.querySelector('#candle-button').innerHTML='Candle lit <span>✦</span>';document.querySelector('#candle-button').disabled=true;if(supabase) await supabase.from('candles').insert({});});
document.querySelector('#tribute-form-element').addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget;const button=form.querySelector('button');const status=document.querySelector('#form-status');const payload=Object.fromEntries(new FormData(form));button.disabled=true;button.textContent='Sending…';let error=null;if(supabase){({error}=await supabase.from('tributes').insert({...payload,approved:false}));}button.disabled=false;button.textContent='Submit tribute';if(error){status.textContent='Something went wrong. Please try again.';status.style.color='#a45b50';return;}form.reset();status.textContent='Thank you. Your words have been sent to the family for review.';});
