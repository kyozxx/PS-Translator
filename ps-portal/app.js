(() => {
  const guide = document.getElementById('guide');
  const toc = document.getElementById('toc');
  const storageKey = 'qhen-vn-guide-v1-done';
  let completed = new Set();
  try { completed = new Set(JSON.parse(localStorage.getItem(storageKey)||'[]')); } catch {}
  const steps = [];
  const headings = [...guide.querySelectorAll('h1,h2,h3')];
  const navById = new Map();
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const menuToggle = document.getElementById('menuToggle');
  const toast = document.getElementById('toast');
  let toastTimer;
  function showToast(message) {
    toast.textContent=message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),1900);
  }
  function closeMenu(){sidebar.classList.remove('open');overlay.classList.remove('visible');menuToggle.setAttribute('aria-expanded','false')}
  menuToggle.addEventListener('click',()=>{const open=!sidebar.classList.contains('open');sidebar.classList.toggle('open',open);overlay.classList.toggle('visible',open);menuToggle.setAttribute('aria-expanded',String(open))});
  overlay.addEventListener('click',closeMenu);
  function navLink(h,title,cls,stepN){
    const sec=h.closest('section'); const id=h.id||sec?.id;
    if(!id)return;
    const a=document.createElement('a');a.href='#'+id;a.className='nav-link '+cls;
    if(stepN){const mark=document.createElement('span');mark.className='toc-check';mark.textContent=stepN;a.append(mark)}
    const t=document.createElement('span');t.textContent=title;a.append(t);
    a.addEventListener('click',closeMenu);toc.append(a);navById.set(id,a);return a;
  }
  const label=document.createElement('div');label.className='nav-label';label.textContent='Mục lục';toc.append(label);
  headings.forEach(h=>{
    const title=h.textContent.trim();
    const stepMatch=title.match(/^Bước (\d+)\./);
    if(stepMatch&&h.tagName==='H2'){
      const n=Number(stepMatch[1]),sec=h.closest('section');
      sec.classList.add('step');
      const nav=navLink(h,title.replace(/^Bước \d+\.\s*/,''),'step-link',n);
      const wrap=document.createElement('span');wrap.className='step-title';wrap.textContent=title;h.replaceChildren(wrap);
      const check=document.createElement('label');check.className='step-check';
      const box=document.createElement('input');box.type='checkbox';box.checked=completed.has(n);box.setAttribute('aria-label','Hoàn tất bước '+n);
      const txt=document.createElement('span');txt.textContent='Hoàn tất';check.append(box,txt);h.append(check);
      const first=h.nextElementSibling;
      if(first?.tagName==='P'&&/Cửa sổ|Thao tác trực tiếp|PS Portal/.test(first.textContent)){
        first.classList.add('env');
        first.classList.add(first.textContent.includes('🪟')&&first.textContent.includes('🐧')?'mixed':first.textContent.startsWith('🪟')?'win':first.textContent.startsWith('🎮')?'portal':'wsl')
      }
      steps.push({n,sec,nav,box});
      box.addEventListener('change',()=>{box.checked?completed.add(n):completed.delete(n);refresh();});
      return;
    }
    if(h.tagName==='H1'){navLink(h,title.replace(/^PHẦN \d+\s*—\s*/,'').replace(/^ĐỌC TRƯỚC\s*—\s*/,''),'phase');}
    else if(h.tagName==='H2'&&!h.closest('.step'))navLink(h,title,'');
  });
  function refresh(){
    steps.forEach(({n,sec,nav,box})=>{const done=completed.has(n);box.checked=done;sec.classList.toggle('completed',done);nav?.classList.toggle('done',done);const mark=nav?.querySelector('.toc-check');if(mark)mark.textContent=done?'✓':n});
    const count=steps.filter(x=>completed.has(x.n)).length;
    document.getElementById('progressCount').textContent=count+' / '+steps.length;
    document.getElementById('progressBar').style.width=(steps.length?count/steps.length*100:0)+'%';
    document.querySelector('.progress-track').setAttribute('aria-valuenow',count);
    try{localStorage.setItem(storageKey,JSON.stringify([...completed]))}catch{}
  }
  refresh();
  document.getElementById('resetProgress').addEventListener('click',()=>{if(confirm('Đặt lại tất cả bước đã đánh dấu?')){completed.clear();refresh()}});
  document.getElementById('startLink').href='#'+steps[0]?.sec.id;
  const compat=headings.find(h=>h.textContent.includes('Kiểm tra thiết bị tương thích'));if(compat)document.getElementById('compatLink').href='#'+(compat.id||compat.closest('section').id);
  guide.querySelectorAll('pre').forEach(pre=>{
    const code=pre.querySelector('code');const original=code?.textContent||pre.textContent;
    const classes=pre.className+' '+(code?.className||'');
    const lang=classes.includes('powershell')?'PowerShell':classes.includes('bash')?'Ubuntu · Bash':classes.includes('ini')?'Cấu hình INI':'Kết quả / Log';
    const output=lang==='Kết quả / Log';
    const wrap=document.createElement('div');wrap.className='code-wrap'+(output?' output':'');
    const bar=document.createElement('div');bar.className='code-bar';
    const name=document.createElement('span');name.textContent=lang;bar.append(name);
    if(!output){
      const b=document.createElement('button');b.className='copy-btn';b.type='button';b.textContent='Sao chép';
      b.addEventListener('click',async()=>{try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(original);else{const el=document.createElement('textarea');el.value=original;el.style.position='fixed';el.style.opacity='0';document.body.append(el);el.select();if(!document.execCommand('copy'))throw Error();el.remove();}b.textContent='Đã sao chép ✓';b.classList.add('copied');showToast('Đã sao chép lệnh');setTimeout(()=>{b.textContent='Sao chép';b.classList.remove('copied')},1600)}catch{showToast('Không sao chép được. Hãy chọn và copy lệnh thủ công.')}});
      bar.append(b);
    }
    pre.before(wrap);wrap.append(bar,pre);
  });
  guide.querySelectorAll('table').forEach(t=>{const wrap=document.createElement('div');wrap.className='table-wrap';t.before(wrap);wrap.append(t)});
  const dialog=document.getElementById('searchDialog'),input=document.getElementById('searchInput'),results=document.getElementById('searchResults');
  const indexed=[...guide.querySelectorAll('section')].filter(s=>s.querySelector(':scope > h1,:scope > h2,:scope > h3')).map(s=>{const h=s.querySelector(':scope > h1,:scope > h2,:scope > h3'); const copy=[...s.children].filter(el=>el.tagName!=='SECTION').map(el=>el.textContent).join(' ');return {id:s.id,title:h.querySelector('.step-title')?.textContent||h.textContent,body:copy}});
  const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
  function search(){const q=fold(input.value.trim());results.replaceChildren();const matches=q?indexed.filter(item=>fold(item.title+' '+item.body).includes(q)).slice(0,16):indexed.filter(x=>/^Bước/.test(x.title)).slice(0,10);
    if(!matches.length){const e=document.createElement('p');e.className='search-empty';e.textContent='Không tìm thấy kết quả.';results.append(e);return}
    for(const m of matches){const a=document.createElement('a');a.className='result';a.href='#'+m.id;const strong=document.createElement('strong');strong.textContent=m.title;const small=document.createElement('small');const body=m.body.replace(/\s+/g,' ').trim(),i=q?fold(body).indexOf(q):-1;small.textContent=(i>30?'…':'')+body.slice(Math.max(0,i-30),Math.max(0,i-30)+140)+'…';a.append(strong,small);a.addEventListener('click',()=>{dialog.close();closeMenu()});results.append(a)}
  }
  function openSearch(){if(!dialog.open){dialog.showModal();input.value='';search();input.focus()}}
  document.getElementById('searchTrigger').addEventListener('click',openSearch);document.getElementById('closeSearch').addEventListener('click',()=>dialog.close());input.addEventListener('input',search);
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Escape')closeMenu()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  let current=null;
  const observed=[...navById.keys()].map(id=>document.getElementById(id)).filter(Boolean);
  function highlight(){let target=observed[0];for(const node of observed){if(node.getBoundingClientRect().top<130)target=node;else break;}if(target?.id===current)return;current=target?.id;navById.forEach((a,id)=>a.classList.toggle('active',id===current));}
  window.addEventListener('scroll',highlight,{passive:true});highlight();
})();
