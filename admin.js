'use strict';
const SS_MARK='<!--ss-rich-v1-->';
function ssClean(value){
 const t=document.createElement('template');t.innerHTML=String(value??'');
 const allowed=new Set('P DIV BR B STRONG I EM U S STRIKE H1 H2 H3 H4 UL OL LI BLOCKQUOTE A IMG SPAN FONT'.split(' '));
 const safeUrl=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
 function walk(parent){for(const el of [...parent.children]){
  if(!allowed.has(el.tagName)){if(['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH','TEMPLATE'].includes(el.tagName)){el.remove();continue}walk(el);el.replaceWith(...el.childNodes);continue}
  const href=el.getAttribute('href'),src=el.getAttribute('src'),alt=el.getAttribute('alt'),color=el.getAttribute('color'),size=el.getAttribute('size'),align=el.getAttribute('align');
  const styles={color:el.style.color,fontSize:el.style.fontSize,textAlign:el.style.textAlign,fontWeight:el.style.fontWeight,fontStyle:el.style.fontStyle,textDecoration:el.style.textDecoration};
  for(const at of [...el.attributes])el.removeAttribute(at.name);
  if(styles.color)el.style.color=styles.color;else if(color)el.style.color=color;
  if(/^(?:\d+(?:\.\d+)?)(?:px|pt|em|rem|%)$/.test(styles.fontSize)&&parseFloat(styles.fontSize)<=100)el.style.fontSize=styles.fontSize;
  if(size&&/^[1-7]$/.test(size))el.style.fontSize=({1:'11px',2:'13px',3:'16px',4:'18px',5:'24px',6:'32px',7:'40px'})[size];
  if(['left','center','right','justify'].includes(styles.textAlign||align))el.style.textAlign=styles.textAlign||align;
  if(/^(bold|normal|[1-9]00)$/.test(styles.fontWeight))el.style.fontWeight=styles.fontWeight;
  if(['italic','normal'].includes(styles.fontStyle))el.style.fontStyle=styles.fontStyle;
  if(/^(underline|line-through|underline line-through|none)$/.test(styles.textDecoration))el.style.textDecoration=styles.textDecoration;
  if(el.tagName==='A'&&safeUrl(href)){el.href=safeUrl(href);el.target='_blank';el.rel='noopener noreferrer'}
  if(el.tagName==='IMG'){if(!safeUrl(src)){el.remove();continue}el.src=safeUrl(src);el.alt=alt||'';el.loading='lazy'}
  walk(el);
 }}walk(t.content);return t.innerHTML;
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Render a restricted Markdown subset; all user text is escaped first.
const inlineMD=v=>esc(v).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*\n]+)\*/g,'<em>$1</em>').replace(/__([^_\n]+)__/g,'<u>$1</u>');
function legacyRich(v){const lines=String(v??'').replace(/\r\n?/g,'\n').split('\n');let out='',list='',paragraph=[];const flush=()=>{if(paragraph.length){out+='<p>'+paragraph.map(inlineMD).join('<br>')+'</p>';paragraph=[]}if(list){out+='</'+list+'>';list=''}};for(const line of lines){const h=line.match(/^\s*(#{1,3})\s+(.+)$/),b=line.match(/^\s*[-*]\s+(.+)$/),n=line.match(/^\s*\d+[.)]\s+(.+)$/);if(!line.trim()){flush();continue}if(h){flush();const tag='h'+(h[1].length+2>4?4:h[1].length+2);out+='<'+tag+'>'+inlineMD(h[2])+'</'+tag+'>';continue}if(b||n){const type=b?'ul':'ol';if(list!==type){flush();out+='<'+type+'>';list=type}out+='<li>'+inlineMD((b||n)[1])+'</li>';continue}if(list)flush();paragraph.push(line)}flush();return out}
function rich(v){return String(v??'').startsWith(SS_MARK)?ssClean(String(v).slice(SS_MARK.length)):legacyRich(v)}
function plainRich(v){const t=document.createElement('template');t.innerHTML=rich(v);return t.content.textContent||''}

const $=s=>document.querySelector(s), status=t=>$('#status').textContent=t;
const c=window.SS_CONFIG;let db,d,tab='general';
const tabs={general:'Thông tin chung',announcements:'Thông báo',timeline:'Hành trình',members:'Thành viên',achievements:'Thành tích',articles:'Cẩm nang',memories:'Kỷ niệm',notes:'Duyệt lưu bút'};
const general={name:'Tên tập đoàn',slogan:'Slogan',founded:'Ngày thành lập',story:'Câu chuyện',identity:'Bản sắc',rules:'Nội quy',recruitment:'Tiêu chí gia nhập',contact:'Link liên hệ'};
const schemas={announcements:{title:'Tiêu đề',body:'Nội dung'},timeline:{date:'Mốc thời gian',body:'Nội dung'},members:{name:'Nickname',role:'Vai trò',quote:'Lời giới thiệu',image:'Ảnh'},achievements:{title:'Danh hiệu',date:'Ngày',body:'Mô tả'},articles:{title:'Tiêu đề',category:'Chủ đề',body:'Nội dung'},memories:{title:'Tên ảnh',date:'Ngày',image:'Ảnh'}};
function node(tag,text,parent){const e=document.createElement(tag);if(text)e.textContent=text;if(parent)parent.append(e);return e}function button(p,t,fn){const b=node('button',t,p);b.type='button';b.onclick=fn;return b}
function richEditor(p,obj,k,label){
 const wrap=node('section','',p);wrap.className='ss-editor';node('div',label,wrap).className='ss-label';
 const tools=node('div','',wrap);tools.className='format-tools';tools.setAttribute('role','toolbar');tools.setAttribute('aria-label','Định dạng '+label);
 const area=node('div','',wrap);area.className='ss-editarea richtext';area.contentEditable='true';area.setAttribute('role','textbox');area.setAttribute('aria-multiline','true');area.setAttribute('aria-label',label);area.innerHTML=rich(obj[k]);
 let saved=null;const remember=()=>{const s=getSelection();if(s.rangeCount&&area.contains(s.anchorNode)&&area.contains(s.focusNode))saved=s.getRangeAt(0).cloneRange()};
 for(const ev of ['keyup','mouseup','focus','input'])area.addEventListener(ev,remember);
 const sync=()=>{obj[k]=SS_MARK+ssClean(area.innerHTML)};area.addEventListener('input',sync);
 function focusRange(){area.focus();const s=getSelection();if(saved&&area.contains(saved.commonAncestorContainer)){s.removeAllRanges();s.addRange(saved)}else{const r=document.createRange();r.selectNodeContents(area);r.collapse(false);s.removeAllRanges();s.addRange(r)}}
 function run(cmd,value){focusRange();document.execCommand(cmd,false,value??null);remember();sync()}
 function tool(text,title,cmd,value){const b=button(tools,text,()=>run(cmd,value));b.title=title;b.setAttribute('aria-label',title);b.onmousedown=e=>e.preventDefault();return b}
 tool('B','In đậm','bold').style.fontWeight='900';tool('I','In nghiêng','italic').style.fontStyle='italic';tool('U','Gạch chân','underline').style.textDecoration='underline';tool('S','Gạch ngang','strikeThrough').style.textDecoration='line-through';
 function choose(title,items,cmd){const s=node('select','',tools);s.setAttribute('aria-label',title);for(const [v,t] of items){const o=node('option',t,s);o.value=v} s.onchange=()=>{if(s.value)run(cmd,s.value);s.selectedIndex=0};return s}
 choose('Kiểu đoạn',[['','Kiểu đoạn'],['p','Đoạn văn'],['h2','Tiêu đề lớn'],['h3','Tiêu đề nhỏ']],'formatBlock');choose('Cỡ chữ',[['','Cỡ chữ'],['2','13'],['3','16'],['4','18'],['5','24'],['6','32']],'fontSize');
 const color=node('input','',tools);color.type='color';color.value='#51466d';color.title='Màu chữ';color.setAttribute('aria-label','Màu chữ');color.onchange=()=>run('foreColor',color.value);
 for(const [t,l,c] of [['Trái','Căn trái','justifyLeft'],['Giữa','Căn giữa','justifyCenter'],['Phải','Căn phải','justifyRight'],['Đều','Căn đều','justifyFull'],['• DS','Danh sách','insertUnorderedList'],['1. DS','Đánh số','insertOrderedList'],['↶','Hoàn tác','undo'],['↷','Làm lại','redo'],['Xóa kiểu','Xóa định dạng','removeFormat']])tool(t,l,c);
 for(const [text,cmd] of [['Liên kết','createLink'],['Ảnh URL','insertImage']]){const b=button(tools,text,()=>{const v=prompt('Nhập đường dẫn https:// hoặc http://');if(!v)return;try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol))throw Error();run(cmd,u.href)}catch{status('Đường dẫn không hợp lệ.')}});b.onmousedown=e=>e.preventDefault()}
 area.addEventListener('paste',e=>{e.preventDefault();const h=e.clipboardData.getData('text/html');if(h)run('insertHTML',ssClean(h));else run('insertText',e.clipboardData.getData('text/plain'))});
 node('small','Bôi đen chữ rồi chọn định dạng. Enter để chia đoạn. Nội dung hiển thị trực tiếp.',wrap);
}
function field(p,obj,k,label){if(['body','story','identity','rules','recruitment','note','quote'].includes(k)){richEditor(p,obj,k,label);return}const l=node('label',label,p),e=node('input','',l);e.value=obj[k]||'';e.oninput=()=>obj[k]=e.value;if(k==='image'){const f=node('input','',l);f.type='file';f.accept='image/png,image/jpeg,image/webp,image/gif';f.onchange=async()=>{const file=f.files[0];if(!file)return;if(file.size>5242880){status('Ảnh tối đa 5 MB.');return}const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[file.type];if(!ext){status('Định dạng ảnh không hỗ trợ.');return}const path=crypto.randomUUID()+'.'+ext;const {error}=await db.storage.from('sweetstars-media').upload(path,file);if(error){status(error.message);return}obj[k]=db.storage.from('sweetstars-media').getPublicUrl(path).data.publicUrl;e.value=obj[k];status('Đã tải ảnh; bấm Lưu & công bố để cập nhật web.')}}}
async function render(){const p=$('#editor');p.replaceChildren();if(tab==='general'){const card=node('div','',p);card.className='card';for(const [k,l] of Object.entries(general))field(card,d,k,l);return}if(tab==='notes'){const {data,error}=await db.from('ss_notes').select('*').order('created_at',{ascending:false}).limit(200);if(error){status(error.message);return}if(tab!=='notes')return;for(const n of data){const card=node('article','',p);card.className='card editrow';node('h3',n.name,card);node('p',n.message,card);node('p',n.approved?'Đã duyệt':'Chờ duyệt',card);button(card,n.approved?'Ẩn lời nhắn':'Duyệt',async()=>{const {error}=await db.from('ss_notes').update({approved:!n.approved}).eq('id',n.id);status(error?error.message:'Đã cập nhật');render()});button(card,'Xóa',async()=>{if(!confirm('Xóa lời nhắn?'))return;const {error}=await db.from('ss_notes').delete().eq('id',n.id);status(error?error.message:'Đã xóa');render()})}return}const list=d[tab]||=([]);button(p,'+ Thêm mới',()=>{const a=Object.fromEntries(Object.keys(schemas[tab]).map(k=>[k,'']));list.unshift(a);render()});list.forEach((obj,i)=>{const card=node('article','',p);card.className='card editrow';node('h3','Mục '+(i+1),card);for(const [k,l] of Object.entries(schemas[tab]))field(card,obj,k,l);button(card,'Xóa mục',()=>{if(confirm('Xóa mục này khỏi bản chỉnh sửa?')){list.splice(i,1);render()}})})}
async function enter(){const {data:{user}}=await db.auth.getUser();if(!user)return;const {data,error}=await db.from('ss_admins').select('user_id').eq('user_id',user.id).maybeSingle();if(error||!data){status('Tài khoản chưa được cấp quyền admin.');await db.auth.signOut();return}const r=await db.from('ss_content').select('content').eq('id',1).single();if(r.error){status(r.error.message);return}d=r.data.content;delete d.kpi;$('#login').hidden=true;$('#panel').hidden=false;$('#who').textContent=user.email;$('#tabs').replaceChildren();for(const [k,t] of Object.entries(tabs))button($('#tabs'),t,()=>{tab=k;render()});status('Đã đăng nhập.');render()}
if(!window.supabase||c.url.includes('YOUR-')||c.key.includes('YOUR-')){status('Hãy cấu hình config.js và chạy setup.sql trước.');$('#login').hidden=true}else{db=supabase.createClient(c.url,c.key);$('#login').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),r=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(r.error)status(r.error.message);else{e.target.reset();await enter()}};$('#logout').onclick=async()=>{await db.auth.signOut();location.reload()};$('#save').onclick=async()=>{const {error}=await db.from('ss_content').upsert({id:1,content:d});status(error?error.message:'Đã lưu. Tải lại website để xem nội dung mới.')};enter()}
