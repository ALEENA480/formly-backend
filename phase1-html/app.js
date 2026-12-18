const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const KEY='formly_forms_v1', RESP='formly_responses_v1', META='formly_backend_meta_v1';
const API_BASE='https://terrific-freedom-production-21e93693.up.railway.app/api';
let forms=JSON.parse(localStorage.getItem(KEY)||'[]'), responses=JSON.parse(localStorage.getItem(RESP)||'[]');
let backendReady=false;
const backendMeta=JSON.parse(localStorage.getItem(META)||'{}');
async function api(path, options={}){
  const response=await fetch(API_BASE+path,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});
  const raw=await response.text();
  let data=null; try{data=raw?JSON.parse(raw):null}catch{data=raw}
  if(!response.ok) throw new Error((data&&data.message)||((typeof data==='string'&&data)||`API error ${response.status}`));
  return data;
}
function parseOptions(value){if(!value)return [];try{const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed:[]}catch{return String(value).split(',').map(x=>x.trim()).filter(Boolean)}}
function toBackendQuestion(q,formId){return {questionText:q.title,questionType:q.type,required:!!q.required,options:JSON.stringify(q.options||[]),form:{id:Number(formId)}}}
async function loadBackendData(){
  try{
    const [serverForms,serverQuestions]=await Promise.all([api('/forms'),api('/questions')]);
    forms=(Array.isArray(serverForms)?serverForms:[]).map(f=>{
      const id=String(f.id); const meta=backendMeta[id]||{};
      const questions=(Array.isArray(serverQuestions)?serverQuestions:[]).filter(q=>String(q.form?.id)===id).map(q=>({id:String(q.id),backendId:q.id,type:q.questionType||'Short Answer',title:q.questionText||'',required:!!q.required,options:parseOptions(q.options)}));
      return {id,backendId:f.id,title:f.title||'',description:f.description||'',status:meta.status||'Draft',created:f.createdAt||new Date().toISOString(),questions};
    });
    backendReady=true; save();
    if(page!=='editor'&&page!=='preview'&&page!=='public')render();
    return true;
  }catch(error){backendReady=false;toast('Backend connection failed: '+error.message);return false}
}
async function syncDraftToBackend(d){
  let savedForm;
  const payload={title:d.title,description:d.description};
  if(d.backendId){savedForm=await api('/forms/'+d.backendId,{method:'PUT',body:JSON.stringify(payload)});}
  else {savedForm=await api('/forms',{method:'POST',body:JSON.stringify(payload)});d.backendId=savedForm.id;d.id=String(savedForm.id);}
  const formId=savedForm?.id||d.backendId;
  const existingIds=new Set(d.questions.filter(q=>q.backendId).map(q=>Number(q.backendId)));
  const serverQuestions=await api('/questions');
  const oldForForm=(Array.isArray(serverQuestions)?serverQuestions:[]).filter(q=>String(q.form?.id)===String(formId));
  for(const old of oldForForm){if(!existingIds.has(Number(old.id))&&!d.questions.some(q=>String(q.backendId)===String(old.id)))await api('/questions/'+old.id,{method:'DELETE'});}
  for(const q of d.questions){
    const questionPayload=toBackendQuestion(q,formId);
    if(q.backendId) await api('/questions/'+q.backendId,{method:'PUT',body:JSON.stringify(questionPayload)});
    else {const created=await api('/questions',{method:'POST',body:JSON.stringify(questionPayload)});q.backendId=created.id;q.id=String(created.id);}
  }
  backendMeta[String(formId)]={...(backendMeta[String(formId)]||{}),status:d.status||'Draft'};
  localStorage.setItem(META,JSON.stringify(backendMeta));
  d.id=String(formId);d.backendId=formId;d.created=savedForm?.createdAt||d.created;
  let index=forms.findIndex(f=>String(f.id)===String(d.id));if(index<0)forms.unshift(d);else forms[index]=d;
  save();
}

let page='dashboard', editingId=null, previewId=null;
const types=['Short Answer','Long Answer','Email','Dropdown','Radio Buttons','Checkboxes','Number'];
const icons={'Short Answer':'T','Long Answer':'≡','Email':'@','Dropdown':'▾','Radio Buttons':'◉','Checkboxes':'☑','Number':'#'};
function save(){localStorage.setItem(KEY,JSON.stringify(forms));localStorage.setItem(RESP,JSON.stringify(responses));}
function id(){return 'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function go(p){page=p;$('#crumb').textContent=({dashboard:'Dashboard',forms:'My forms',responses:'Responses',editor:'Form builder',preview:'Preview form',submissions:'Submissions'}[p]||p);$$('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===p));render()}
function newForm(){editingId=null;window.draft={id:id(),backendId:null,title:'Untitled form',description:'Add a short description to tell people what this form is about.',status:'Draft',created:new Date().toISOString(),questions:[]};addQuestion('Short Answer');go('editor')}
function editForm(fid){let f=forms.find(x=>String(x.id)===String(fid));if(!f)return;editingId=fid;window.draft=JSON.parse(JSON.stringify(f));go('editor')}
function persistDraft(){let d=window.draft;if(!d)return;let ix=forms.findIndex(x=>x.id===d.id);if(ix<0)forms.unshift(d);else forms[ix]=d;save()}
function addQuestion(type){if(!window.draft)return;window.draft.questions.push({id:id(),type,title:'Untitled question',required:false,options:['Option 1','Option 2']});renderEditor()}
function dashboard(){let total=forms.length,published=forms.filter(f=>f.status==='Published').length,totalResp=responses.length,userName=localStorage.getItem('formly_profile_name')||'Noor Fatima',hour=new Date().getHours(),greeting=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';return `<div class="page-heading"><div><div class="eyebrow">YOUR WORKSPACE</div><h1>${greeting}, ${esc(userName)} <span style="font-size:23px">✦</span></h1><p>Here’s what’s happening with your forms today.</p></div><button class="btn btn-primary" onclick="newForm()">＋ Create new form</button></div>
<div class="stats"><div class="stat-card"><div class="stat-top">Total forms <span class="stat-icon">▤</span></div><div class="stat-value">${total}</div><div class="stat-note">Forms in your workspace</div></div><div class="stat-card"><div class="stat-top">Published forms <span class="stat-icon">↗</span></div><div class="stat-value">${published}</div><div class="stat-note">Ready to collect responses</div></div><div class="stat-card"><div class="stat-top">Total responses <span class="stat-icon">▧</span></div><div class="stat-value">${totalResp}</div><div class="stat-note">Submissions received</div></div></div>
<div class="section-row"><h2>Quick actions</h2></div><div class="quick-grid"><button class="quick-card" onclick="newForm()"><div class="quick-icon">＋</div><strong>Create a new form</strong><small>Start with a blank form and add questions.</small></button><button class="quick-card" onclick="go('forms')"><div class="quick-icon">▤</div><strong>Manage your forms</strong><small>Edit, share or organize your forms.</small></button><button class="quick-card" onclick="go('responses')"><div class="quick-icon">▧</div><strong>View responses</strong><small>Review the answers people submitted.</small></button></div>
<div class="section-row"><h2>Recently created</h2><a class="muted-link" href="#" onclick="go('forms');return false">View all forms →</a></div>${forms.length?`<div class="panel">${forms.slice(0,4).map(formRow).join('')}</div>`:`<div class="panel empty"><div class="empty-icon">▤</div><strong>Your workspace is ready</strong><p>Create your first form to start collecting responses.</p><button class="btn btn-primary" onclick="newForm()">＋ Create your first form</button></div>`}`}
function formRow(f){let n=responses.filter(r=>r.formId===f.id).length;return `<div class="response-card"><div style="display:flex;align-items:center;gap:11px"><div class="form-mini-icon">▤</div><div><strong>${esc(f.title)}</strong><small>${f.questions.length} questions · Updated ${new Date(f.created).toLocaleDateString()}</small></div></div><div style="display:flex;align-items:center;gap:15px"><span class="pill ${f.status==='Draft'?'draft':''}">${f.status}</span><span style="font-size:11px;color:#78867e">${n} responses</span><div class="row-actions"><button class="tiny-btn" onclick="editForm('${f.id}')">Edit</button><button class="tiny-btn" onclick="openShare('${f.id}')">Share</button><button class="tiny-btn" onclick="deleteForm('${f.id}')">⋯</button></div></div></div>`}
function formsPage(){return `<div class="page-heading"><div><div class="eyebrow">WORKSPACE</div><h1>My forms</h1><p>Create, manage and share all your forms in one place.</p></div><button class="btn btn-primary" onclick="newForm()">＋ Create new form</button></div><div class="panel"><div class="table-tools"><div class="search"><input id="formSearch" placeholder="Search forms by name..." oninput="filterForms(this.value)"></div><select class="filter-select" id="formFilter" onchange="filterForms($('#formSearch').value)"><option value="All">All forms</option><option>Published</option><option>Draft</option></select></div><div id="formRows">${forms.length?forms.map(formRow).join(''):`<div class="empty"><div class="empty-icon">▤</div><strong>No forms yet</strong><p>Your forms will appear here once you create one.</p><button class="btn btn-primary" onclick="newForm()">Create a form</button></div>`}</div></div>`}
function filterForms(q){let status=$('#formFilter')?.value||'All';let arr=forms.filter(f=>f.title.toLowerCase().includes(q.toLowerCase())&&(status==='All'||f.status===status));$('#formRows').innerHTML=arr.length?arr.map(formRow).join(''):'<div class="empty">No matching forms found.</div>'}
async function deleteForm(fid){if(!confirm('Delete this form? This cannot be undone.'))return;try{const f=forms.find(x=>String(x.id)===String(fid));if(f?.backendId){const qs=await api('/questions');for(const q of (Array.isArray(qs)?qs:[]).filter(x=>String(x.form?.id)===String(f.backendId)))await api('/questions/'+q.id,{method:'DELETE'});await api('/forms/'+f.backendId,{method:'DELETE'});}forms=forms.filter(f=>String(f.id)!==String(fid));responses=responses.filter(r=>String(r.formId)!==String(fid));delete backendMeta[String(fid)];localStorage.setItem(META,JSON.stringify(backendMeta));save();render();toast('Form deleted from database')}catch(error){toast('Could not delete form: '+error.message)}}
function renderEditor(){let d=window.draft;if(!d)return;$('#content').innerHTML=`<div class="page-heading"><div><div class="eyebrow">FORM BUILDER</div><h1>Build your form</h1><p>Give your form a title, then add the questions you need.</p></div><button class="btn btn-light" onclick="go('forms')">← Back to forms</button></div>
<div class="editor-layout"><div class="editor-main"><div class="editor-cover"><input value="${esc(d.title)}" placeholder="Untitled form" oninput="window.draft.title=this.value"><textarea placeholder="Form description" oninput="window.draft.description=this.value">${esc(d.description)}</textarea></div>
${d.questions.map((q,i)=>questionEditor(q,i)).join('')}
<div class="editor-actions"><button class="btn btn-light" onclick="addQuestion('Short Answer')">＋ Add question</button><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-light" onclick="saveAsDraft()">Save as draft</button><button class="btn btn-primary" onclick="saveAndPublish()">Save & publish →</button></div></div></div>
<aside class="question-side"><h3>Add a question</h3><p>Choose an element to add it to your form.</p><div class="element-list">${types.map(t=>`<button class="element-btn" onclick="addQuestion('${t}')"><span>${icons[t]}</span>${t}</button>`).join('')}</div><hr style="border:0;border-top:1px solid var(--line);margin:17px 0"><small style="color:var(--muted);font-size:10px;line-height:1.6">Tip: Keep questions clear and concise. You can mark any question as required.</small></aside></div>`}
function questionEditor(q,i){let opts=['Dropdown','Radio Buttons','Checkboxes'].includes(q.type);let input=q.type==='Long Answer'?'<div class="question-preview">Respondents will write a longer answer here…</div>':q.type==='Dropdown'?'<div class="question-preview">Respondents will choose from a dropdown list…</div>':q.type==='Radio Buttons'||q.type==='Checkboxes'?`<div class="question-preview">${q.options.map(o=>`${q.type==='Checkboxes'?'☐':'◯'} ${esc(o)}`).join('<br><br>')}</div>`:`<div class="question-preview">${q.type==='Email'?'name@example.com':q.type==='Number'?'Respondents will enter a number…':'Respondents will type their answer here…'}</div>`;
return `<div class="question-card"><div class="question-head"><span class="question-number">QUESTION ${i+1} · ${esc(q.type.toUpperCase())}</span><div class="row-actions"><button class="tiny-btn" onclick="moveQuestion('${q.id}',-1)">↑</button><button class="tiny-btn" onclick="moveQuestion('${q.id}',1)">↓</button><button class="tiny-btn" onclick="removeQuestion('${q.id}')">✕</button></div></div><input class="question-title" type="text" value="${esc(q.title)}" placeholder="Enter your question" oninput="updateQuestion('${q.id}','title',this.value)" style="width:100%;border:0;border-bottom:1px solid var(--line);padding:7px 0;outline:0;font-weight:700;margin-bottom:13px"><div>${input}</div>${opts?`<div style="margin-top:10px">${q.options.map((o,j)=>`<div style="display:flex;gap:7px;margin:7px 0"><input type="text" value="${esc(o)}" oninput="updateOption('${q.id}',${j},this.value)" style="flex:1;border:1px solid var(--line);border-radius:6px;padding:8px;font-size:11px"><button class="tiny-btn" onclick="removeOption('${q.id}',${j})">×</button></div>`).join('')}<button class="text-button" onclick="addOption('${q.id}')">＋ Add option</button></div>`:''}<div style="display:flex;justify-content:flex-end;margin-top:13px"><label style="font-size:10px;color:#75847b;display:flex;gap:7px;align-items:center"><input type="checkbox" ${q.required?'checked':''} onchange="updateQuestion('${q.id}','required',this.checked)"> Required question</label></div></div>`}
function updateQuestion(qid,k,v){let q=window.draft.questions.find(x=>x.id===qid);if(q)q[k]=v}
function updateOption(qid,i,v){let q=window.draft.questions.find(x=>x.id===qid);if(q)q.options[i]=v}
function addOption(qid){let q=window.draft.questions.find(x=>x.id===qid);q.options.push('Option '+(q.options.length+1));renderEditor()}
function removeOption(qid,i){let q=window.draft.questions.find(x=>x.id===qid);if(q.options.length<=1)return toast('Keep at least one option');q.options.splice(i,1);renderEditor()}
function removeQuestion(qid){window.draft.questions=window.draft.questions.filter(q=>q.id!==qid);renderEditor()}
function moveQuestion(qid,dir){let a=window.draft.questions,i=a.findIndex(q=>q.id===qid),j=i+dir;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];renderEditor()}
async function saveAsDraft(){let d=window.draft;if(!d)return;if(!d.title.trim())return toast('Please add a form title');if(!d.questions.length)return toast('Add at least one question');if(d.questions.some(q=>!q.title.trim()))return toast('Please name all questions');d.status='Draft';d.updated=new Date().toISOString();try{await syncDraftToBackend(d);toast('Draft saved to MySQL successfully');await loadBackendData();go('forms')}catch(error){toast('Save failed: '+error.message)}}
async function saveAndPublish(){let d=window.draft;if(!d.title.trim())return toast('Please add a form title');if(!d.questions.length)return toast('Add at least one question');if(d.questions.some(q=>!q.title.trim()))return toast('Please name all questions');d.status='Published';d.updated=new Date().toISOString();try{await syncDraftToBackend(d);toast('Form and questions saved to MySQL');await loadBackendData();go('forms')}catch(error){toast('Publish failed: '+error.message)}}
function openShare(fid){let f=forms.find(x=>x.id===fid);if(!f)return;let url=location.href.split('#')[0]+'#form='+fid;showModal(`<h2>Share your form</h2><p>Anyone with this link can open and submit your form.</p><label>Shareable link</label><div class="share-box"><input id="shareUrl" readonly value="${esc(url)}"><button class="btn btn-primary" onclick="copyShare()">Copy</button></div><div class="modal-actions"><button class="btn btn-light" onclick="closeModal()">Done</button><button class="btn btn-primary" onclick="previewForm('${fid}')">Preview form</button></div>`)}
async function copyShare(){let el=$('#shareUrl');if(!el)return;const link=el.value;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(link)}else{el.focus();el.select();if(!document.execCommand('copy'))throw new Error('Copy failed')}toast('Link copied to clipboard')}catch(error){el.focus();el.select();toast('Copy was blocked. Select the link and copy it manually.')}}
function previewForm(fid){let f=forms.find(x=>x.id===fid);if(!f)return;previewId=fid;closeModal();page='preview';$('#crumb').textContent='Preview form';$('#content').innerHTML=publicForm(f,true)}
function publicForm(f,isPreview=false){return `<div class="page-heading"><div><div class="eyebrow">${isPreview?'PREVIEW':'FORM'}</div><h1>${isPreview?'Preview form':'Complete the form'}</h1><p>${isPreview?'This is how your form will appear to respondents.':'Please fill in the details below.'}</p></div><button class="btn btn-light" onclick="go('forms')">← Back</button></div><form class="public-form" onsubmit="submitForm(event,'${f.id}',${isPreview})"><div class="editor-cover"><div style="font:800 24px Manrope;margin-bottom:10px">${esc(f.title)}</div><div style="color:var(--muted);font-size:12px">${esc(f.description)}</div></div>${f.questions.map((q,i)=>`<div class="public-question"><label>${i+1}. ${esc(q.title)} ${q.required?'<span class="required">*</span>':''}</label>${renderPublicInput(q,i)}</div>`).join('')}<button class="btn btn-primary" type="submit">${isPreview?'Test submission':'Submit response'} →</button></form>`}
function renderPublicInput(q,i){let name='q_'+q.id,req=q.required?'required':'';if(q.type==='Long Answer')return `<textarea name="${name}" ${req} placeholder="Type your answer..." style="width:100%;min-height:90px;border:1px solid var(--line);border-radius:7px;padding:11px"></textarea>`;if(q.type==='Dropdown')return `<select name="${name}" ${req} style="width:100%;padding:11px;border:1px solid var(--line);border-radius:7px"><option value="">Choose an option</option>${q.options.map(o=>`<option>${esc(o)}</option>`).join('')}</select>`;if(q.type==='Radio Buttons'||q.type==='Checkboxes')return q.options.map((o,j)=>`<label class="option"><input type="${q.type==='Radio Buttons'?'radio':'checkbox'}" name="${name}" value="${esc(o)}" ${q.type==='Radio Buttons'?req:''}> ${esc(o)}</label>`).join('');return `<input type="${q.type==='Email'?'email':q.type==='Number'?'number':'text'}" name="${name}" ${req} placeholder="${q.type==='Email'?'name@example.com':'Your answer'}" style="width:100%;padding:11px;border:1px solid var(--line);border-radius:7px">`}

async function submitForm(e, fid, isPreview) {
  e.preventDefault();

  const f = forms.find(x => String(x.id) === String(fid));
  if (!f) return;

  for (const q of f.questions) {
    if (!q.required) continue;

    const els = e.target.elements['q_' + q.id];
    if (!els) continue;

    if (q.type === 'Checkboxes' &&
        ![...els].some(x => x.checked)) {
      toast('Please answer: ' + q.title);
      return;
    }

    if (q.type === 'Radio Buttons' &&
        ![...els].some(x => x.checked)) {
      toast('Please answer: ' + q.title);
      return;
    }
  }

  if (isPreview) {
    toast('Preview test successful');
    return;
  }

  if (!f.backendId || f.questions.some(q => !q.backendId)) {
    toast('Form is not connected to the database. Please reload it.');
    return;
  }

  const answers = {};
  const displayAnswers = {};

  f.questions.forEach(q => {
    const els = e.target.elements['q_' + q.id];
    if (!els) return;

    let value;

    if (els.length && els[0]?.type === 'checkbox') {
      value = [...els]
        .filter(x => x.checked)
        .map(x => x.value)
        .join(', ');
    } else if (els.length && els[0]?.type === 'radio') {
      value = [...els].find(x => x.checked)?.value || '';
    } else {
      value = els.value;
    }

    answers[String(q.backendId)] = value;
    displayAnswers[q.title] = value;
  });

  try {
    await api('/submissions/' + f.backendId, {
      method: 'POST',
      body: JSON.stringify(answers)
    });

    const data = {
      id: id(),
      formId: String(fid),
      formTitle: f.title,
      submitted: new Date().toISOString(),
      answers: displayAnswers
    };

    responses.unshift(data);
    save();

    $('#content').innerHTML = `
      <div class="public-form panel empty">
        <div class="empty-icon">✓</div>
        <strong>Response submitted!</strong>
        <p>Thank you. Your response has been recorded.</p>
      </div>`;

    toast('Response saved successfully!');

  } catch (error) {
    toast('Submission failed: ' + error.message);
  }
}

function viewSubmission(rid){let r=responses.find(x=>x.id===rid);if(!r)return;showModal(`<h2>${esc(r.formTitle)}</h2><p>Submitted ${new Date(r.submitted).toLocaleString()}</p>${Object.entries(r.answers).map(([k,v])=>`<label>${esc(k)}</label><div class="question-preview">${esc(Array.isArray(v)?v.join(', '):v||'—')}</div>`).join('')}<div class="modal-actions"><button class="btn btn-primary" onclick="closeModal()">Close</button></div>`)}
function openProfile(){showModal(`<h2>Profile settings</h2><p>Update the name displayed in your Formly workspace.</p><label>Full name</label><input id="profileName" value="${esc(localStorage.getItem('formly_profile_name')||'Noor Fatima')}" maxlength="45"><label>Workspace role</label><input value="Workspace owner" disabled><div class="modal-actions"><button class="btn btn-light" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveProfile()">Save changes</button></div>`)}
function saveProfile(){let name=$('#profileName').value.trim();if(!name)return toast('Please enter your name');localStorage.setItem('formly_profile_name',name);let initials=name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();if($('.profile strong'))$('.profile strong').textContent=name;if($('.profile .avatar'))$('.profile .avatar').textContent=initials;if($('.top-actions .avatar'))$('.top-actions .avatar').textContent=initials;closeModal();if(page==='dashboard')render();toast('Profile updated')}
function showModal(html){$('#modal').innerHTML=html;$('#modalBackdrop').classList.add('show')}
function closeModal(){$('#modalBackdrop').classList.remove('show')}
function render(){if(page==='editor')return renderEditor();let c=$('#content');c.innerHTML=page==='dashboard'?dashboard():page==='forms'?formsPage():page==='responses'?responsesPage():''}
$('#content').addEventListener('click',e=>{let a=e.target.closest('[data-page]');if(a){e.preventDefault();go(a.dataset.page)}});
$$('.nav-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go(a.dataset.page);$('#sidebar').classList.remove('open')}));
$('#mobileMenu').onclick=()=>$('#sidebar').classList.toggle('open');
$('#modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
$('#helpBtn').onclick=()=>showModal('<h2>Quick form-building tips</h2><p>• Use a clear title and short description.<br>• Keep each question focused on one thing.<br>• Mark important questions as required.<br>• Preview your form before sharing it.</p><div class="modal-actions"><button class="btn btn-primary" onclick="closeModal()">Got it</button></div>');
const profile = $('.profile');
if(profile){profile.style.cursor='pointer';profile.setAttribute('role','button');profile.setAttribute('tabindex','0');profile.setAttribute('aria-label','Open profile settings');profile.addEventListener('click',openProfile);profile.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProfile()}})}
const brand = $('.brand');
if(brand) brand.addEventListener('click',e=>{e.preventDefault();go('dashboard')});
const notificationButton = $('.icon-button');
if(notificationButton) notificationButton.addEventListener('click',()=>showModal('<h2>Notifications</h2><p>You are all caught up. New form activity and responses will appear here.</p><div class="modal-actions"><button class="btn btn-primary" onclick="closeModal()">Close</button></div>'));
$('#profileButton').onclick=()=>showModal(`<h2>Workspace profile</h2><p>Your current workspace account details.</p><div style="display:flex;align-items:center;gap:12px;background:#f6faf7;padding:13px;border-radius:9px;margin:15px 0"><div class="avatar">NF</div><div><strong style="display:block;font-size:13px;color:#26362f">Noor Fatima</strong><small style="color:#7c8984">Workspace owner</small></div></div><label>Workspace</label><div class="question-preview">My Workspace</div><label>Account role</label><div class="question-preview">Owner · Full access</div><div class="modal-actions"><button class="btn btn-primary" onclick="closeModal()">Close</button></div>`);
window.addEventListener('hashchange',()=>{let fid=location.hash.match(/form=(.+)/)?.[1];if(fid){let f=forms.find(x=>x.id===fid);if(f&&f.status==='Published'){$('#content').innerHTML=publicForm(f,false);page='public';$('#crumb').textContent='Fill form'}}});
let shared=location.hash.match(/form=(.+)/)?.[1];let savedProfileName=localStorage.getItem('formly_profile_name');if(savedProfileName){let av=savedProfileName.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();if($('.profile strong'))$('.profile strong').textContent=savedProfileName;if($('.profile .avatar'))$('.profile .avatar').textContent=av;if($('.top-actions .avatar'))$('.top-actions .avatar').textContent=av}
if(shared){let f=forms.find(x=>x.id===shared);if(f&&f.status==='Published'){$('#content').innerHTML=publicForm(f,false);page='public';$('#crumb').textContent='Fill form'}else render()}else render();


// Welcome page + frontend-only demo account flow
const WELCOME_USER_KEY = 'formly_demo_user_v1';
const WELCOME_SESSION_KEY = 'formly_demo_session_v1';
function displayAuth(mode){
  $('#welcomeScreen').hidden=true; $('#authScreen').hidden=false;
  const signup = mode==='signup';
  $('#authContent').innerHTML = signup
    ? `<h1>Create your account</h1><p class="auth-sub">Set up your workspace and start creating forms.</p>
       <form id="authForm"><label>Full name</label><input id="authName" required maxlength="45" placeholder="Your name">
       <label>Email address</label><input id="authEmail" type="email" required placeholder="you@example.com">
       <label>Password</label><input id="authPassword" type="password" minlength="6" required placeholder="At least 6 characters">
       <button class="btn btn-primary auth-submit" type="submit">Create account</button></form>
       <p class="auth-switch">Already have an account? <button id="switchLogin">Log in</button></p>`
    : `<h1>Welcome back</h1><p class="auth-sub">Log in to continue to your Formly workspace.</p>
       <form id="authForm"><label>Email address</label><input id="authEmail" type="email" required placeholder="you@example.com">
       <label>Password</label><input id="authPassword" type="password" required placeholder="Your password">
       <button class="btn btn-primary auth-submit" type="submit">Log in</button></form>
       <p class="auth-switch">New to Formly? <button id="switchSignup">Create an account</button></p>`;
  $('#authForm').addEventListener('submit',e=>{
    e.preventDefault();
    const email=$('#authEmail').value.trim().toLowerCase(), password=$('#authPassword').value;
    if(signup){
      const name=$('#authName').value.trim();
      if(!name)return toast('Please enter your name');
      localStorage.setItem(WELCOME_USER_KEY,JSON.stringify({name,email,password}));
      localStorage.setItem('formly_profile_name',name);
      localStorage.setItem(WELCOME_SESSION_KEY,'yes');
      enterWorkspace();
    } else {
      const user=JSON.parse(localStorage.getItem(WELCOME_USER_KEY)||'null');
      if(!user || user.email!==email || user.password!==password){toast('Account not found or password is incorrect. Please sign up first.');return}
      localStorage.setItem(WELCOME_SESSION_KEY,'yes');
      localStorage.setItem('formly_profile_name',user.name);
      enterWorkspace();
    }
  });
  const sl=$('#switchLogin'), ss=$('#switchSignup');
  if(sl)sl.onclick=()=>displayAuth('login');
  if(ss)ss.onclick=()=>displayAuth('signup');
}
function enterWorkspace(){
  $('#welcomeScreen').hidden=true;$('#authScreen').hidden=true;$('#workspaceApp').hidden=false;
  const name=localStorage.getItem('formly_profile_name')||'Noor Fatima';
  const initials=name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  if($('.profile strong'))$('.profile strong').textContent=name;
  if($('.profile .avatar'))$('.profile .avatar').textContent=initials;
  if($('.top-actions .avatar'))$('.top-actions .avatar').textContent=initials;
  if(page==='public')return;
  go('dashboard');
  loadBackendData();
}
$('#welcomeLogin').onclick=()=>displayAuth('login');
$('#welcomeSignup').onclick=()=>displayAuth('signup');
$('#heroSignup').onclick=()=>displayAuth('signup');
$('#heroLogin').onclick=()=>displayAuth('login');
$('#backHome').onclick=()=>{$('#authScreen').hidden=true;$('#welcomeScreen').hidden=false};
const oldProfileClick=$('#profileButton').onclick;
$('#profileButton').onclick=()=>{
  const name=localStorage.getItem('formly_profile_name')||'Noor Fatima';
  showModal(`<h2>Workspace profile</h2><p>Your current workspace account details.</p><div style="display:flex;align-items:center;gap:12px;background:#f6faf7;padding:13px;border-radius:9px;margin:15px 0"><div class="avatar">${esc(name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())}</div><div><strong style="display:block;font-size:13px;color:#26362f">${esc(name)}</strong><small style="color:#7c8984">Workspace owner</small></div></div><label>Workspace</label><div class="question-preview">My Workspace</div><label>Account role</label><div class="question-preview">Owner · Full access</div><div class="modal-actions"><button class="btn btn-light" onclick="closeModal()">Close</button><button class="btn btn-primary" onclick="localStorage.removeItem('formly_demo_session_v1');closeModal();$('#workspaceApp').hidden=true;$('#welcomeScreen').hidden=false;toast('You have logged out')">Log out</button></div>`);
};
const incomingSharedId=location.hash.match(/form=([^&]+)/)?.[1];
if(incomingSharedId){
  $('#welcomeScreen').hidden=true;$('#authScreen').hidden=true;$('#workspaceApp').hidden=false;
} else if(localStorage.getItem(WELCOME_SESSION_KEY)==='yes'){
  enterWorkspace();
} else {
  $('#workspaceApp').hidden=true;$('#authScreen').hidden=true;$('#welcomeScreen').hidden=false;
}


// Make the top-right NF avatar open the same account/profile panel.
function openFormlyProfile(){
  const name=localStorage.getItem('formly_profile_name')||'Noor Fatima';
  const initials=name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  showModal(`<h2>My Account</h2><p>Manage your Formly workspace session.</p>
    <div style="display:flex;align-items:center;gap:12px;background:#f6faf7;padding:13px;border-radius:9px;margin:15px 0">
      <div class="avatar">${esc(initials)}</div>
      <div><strong style="display:block;font-size:13px;color:#26362f">${esc(name)}</strong><small style="color:#7c8984">Workspace owner</small></div>
    </div>
    <label>Workspace</label><div class="question-preview">My Workspace</div>
    <label>Account role</label><div class="question-preview">Owner · Full access</div>
    <div class="modal-actions">
      <button class="btn btn-light" onclick="closeModal()">Close</button>
      <button class="btn btn-primary" onclick="localStorage.removeItem('formly_demo_session_v1');closeModal();$('#workspaceApp').hidden=true;$('#welcomeScreen').hidden=false;toast('You have logged out')">Log out</button>
    </div>`);
}
const topAvatar=$('.top-actions .avatar');
if(topAvatar){
  topAvatar.style.cursor='pointer';
  topAvatar.setAttribute('role','button');
  topAvatar.setAttribute('tabindex','0');
  topAvatar.setAttribute('aria-label','Open account menu');
  topAvatar.title='Open account';
  topAvatar.addEventListener('click',openFormlyProfile);
  topAvatar.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openFormlyProfile();}});
}

// Load persistent forms/questions from the Spring Boot API after the UI is initialized.
if(location.hash.match(/form=([^&]+)/)?.[1]){loadBackendData().then(()=>{const sharedId=location.hash.match(/form=([^&]+)/)?.[1];const sharedForm=forms.find(f=>String(f.id)===String(sharedId));if(sharedForm&&sharedForm.status==='Published'){$('#content').innerHTML=publicForm(sharedForm,false);page='public';$('#crumb').textContent='Fill form';}})}
else if(localStorage.getItem(WELCOME_SESSION_KEY)==='yes'){loadBackendData();}
