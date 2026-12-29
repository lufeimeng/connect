'use strict';
// 按原始的 ASCII 主机名精确对照，禁止把用户提供的网址当作可点击链接。
function checkHost(input){
 const raw=input.trim();
 if(!raw||raw.length>2048||/[\s\\@\u0000-\u001f\u007f]/u.test(raw)||raw.startsWith('//'))return ['bad','请粘贴单个完整网址或域名，去掉空格、账号信息和反斜线。'];
 const s=/^https?:\/\//i.test(raw)?raw:'https://'+raw;
 const authority=s.split('://')[1].split(/[/?#]/)[0];
 if(!/^[a-z\d.-]+$/i.test(authority)||authority.includes('..'))return ['bad','仅核对普通域名。不接受端口、编码主机名或其他协议。'];
 let u;
 try{u=new URL(s)}catch{return ['bad','没有识别出有效域名。请重新复制浏览器地址栏中的网址。']}
 if(u.hostname!==authority.toLowerCase()||!u.hostname.includes('.'))return ['bad','请输入一个完整且规范的域名。'];
 const hosts=new Map([['chengrenbaike.com','主站'],['bk1.me','中转页']]);
 if(!hosts.has(u.hostname))return ['other','未匹配 · '+u.hostname+' 不在本页公布域名清单中。请从已知主站重新进入，勿在陌生页面提供账号资料。'];
 if(u.protocol!=='https:')return ['other','域名与'+hosts.get(u.hostname)+'一致，但链接使用 HTTP。请改从页面提供的 HTTPS 主站进入。'];
 return ['match','域名匹配 · '+u.hostname+' 是公告所列'+hosts.get(u.hostname)+'。仅比对了主机名，未检查路径、跳转或页面内容。'];
}
function init(){
 const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
 const menu=$('#menu'),nav=$('#nav');
 function toggle(open){menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'×':'☰';menu.setAttribute('aria-label',open?'收起导航':'展开导航');nav.classList.toggle('open',open)}
 menu.onclick=()=>toggle(!nav.classList.contains('open'));nav.onclick=()=>toggle(false);
 const url=$('#url'),answer=$('#answer'),form=$('#verifyForm');
 const note=answer.textContent;
 url.oninput=()=>{answer.textContent=note;answer.className=''};
 form.onsubmit=e=>{
  e.preventDefault();
  const [state,text]=checkHost(url.value);answer.textContent=text;answer.className=state;
 };
 const devices=[
  ['用 Ctrl + L 或 ⌘ + L 选中浏览器地址，重查主机名。','用 Ctrl + F 或 ⌘ + F 在别名对照页内查找。','把两个词条分开到两个标签页，逐行看来源。','不要在下载弹窗中安装浏览器扩展。','在服务商账户或付款方的订单记录核对。','可复制词条地址，再附上错误字段。'],
  ['将链接复制到 Safari，查看地址栏中的最终域名。','在 Safari 的页面菜单中选“在页面上查找”。','在两个 Safari 标签页中核对品牌全称。','请勿按陌生提示安装描述文件。','通过 Apple 订阅的项目可在设置中的订阅列表核对。','从 Safari 的分享菜单复制词条链接。'],
  ['把主站地址放进系统浏览器，查看最终域名。','在浏览器菜单里使用“在网页中查找”。','分开两个标签页，核对拼写和开发者。','不要为查资料开启未知来源安装权限。','如通过 Google Play 订阅，请核对相应账号的订阅记录。','从浏览器地址栏复制原始页面链接。'],
  ['使用右上角菜单在外部浏览器中打开。','先复制别名，到外部浏览器里查询。','请打开完整网址，避免只根据聊天卡片判断品牌。','不要从聊天窗口或群文件下载所谓必装程序。','在产品方确认的客户端内查询订单，不在私信里传凭证。','复制浏览器里的最终网址，去掉分享追踪参数。']
 ];
 function help(){
 const n=$('#issue').selectedIndex;
 all('#recommend article').forEach((el,i)=>el.hidden=i!==n);
 $('#tip').textContent=devices[$('#device').selectedIndex][n];
 }
 $('#device').onchange=help;$('#issue').onchange=help;help();
 const checks=all('.checklist input');
 function ready(){const n=checks.filter(a=>a.checked).length;$('.checklist progress').value=n;$('.checklist output').textContent=n+' / 4'+(n===4?'　可前往主站填写':'')}
 checks.forEach(el=>el.onchange=ready);ready();
 let timer;
 function toast(t){const box=$('#toast');clearTimeout(timer);box.textContent=t;box.hidden=false;timer=setTimeout(()=>box.hidden=true,2200)}
 for(const b of all('[data-copy]'))b.onclick=async()=>{
 const value=b.dataset.copy;
 try{await navigator.clipboard.writeText(value);toast('已复制 '+value)}
 catch{window.prompt('请手动复制以下内容',value)}
 };
 const results=$('#results'),q=$('#lookup input');
 const index=[
 ['官方入口 官网 地址 主站 登录 主页','成人百科首页','https://chengrenbaike.com/'],
 ['核验 域名 核对 链接 仿冒 安全 检查 地址','比对成人百科域名','#verify'],
 ['收录 提交 推荐 品牌 门槛','品牌收录与提交清单','#submit'],
 ['分类 名字 搜索 词条 目录 查品牌 查询','七大品牌分类','#brands'],
 ['社媒 社交 频道 社群 账号 联系 邮箱 客服 x twitter instagram youtube facebook tiktok','社媒渠道和邮箱','#social'],
 ['纠错 反馈 错误 失效 修改','提交资料纠错','https://chengrenbaike.com/tijiao/?f=jiucuo'],
 ['别名 旧称 简称','品牌别名对照','https://chengrenbaike.com/bieming/'],
 ['官方公告 备用网址 中转页 线路 域名 网址','官方地址公示','https://chengrenbaike.com/go-home/'],
 ['黄果短剧 黄果ai','黄果短剧词条','https://chengrenbaike.com/duanju/huangguo/'],
 ['蓝果短剧 蓝果ai','蓝果短剧词条','https://chengrenbaike.com/ai/languo-ai/'],
 ['黄果漫剧','黄果漫剧词条','https://chengrenbaike.com/ai/huangguoac/'],
 ['使用问题 帮助 诊断 设备 手机 安卓 iphone android ios','产品使用问题排查','#help'],
 ...all('#brands .tile, #portal .tile').map(a=>[a.innerText,a.querySelector('b').textContent,a.href]),
 ...all('#recommend article').map((el,i)=>[el.innerText,el.querySelector('h3').textContent,'#help',i]),
 ...all('summary').map((el,i)=>[el.textContent,el.textContent,'#faq',i])
 ];
 function show(){
 const term=q.value.toLowerCase().trim().replace(/^成人百科\s*/,'');
 results.replaceChildren();results.hidden=false;
 const hits=index.filter(([tags,t])=>term.split(/\s+/).every(s=>(tags+' '+t).toLowerCase().includes(s))).slice(0,6);
 const msg=document.createElement('small');msg.textContent=hits.length?(term?'本页匹配的入口':'常用入口'):'没有匹配项。可在主站继续搜索。';results.append(msg);
 if(!hits.length)hits.push(['','在成人百科查找品牌','https://chengrenbaike.com/']);
 hits.forEach(([,label,href,n])=>{
 const a=document.createElement('a');a.textContent=label+'　↗';a.href=href;
 if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
 a.onclick=()=>{results.hidden=true;
 if(n!=null&&href==='#help'){$('#issue').selectedIndex=n;help()}
 if(n!=null&&href==='#faq'){const item=all('details')[n];item.open=true;requestAnimationFrame(()=>item.scrollIntoView({block:'center'}))}
 };results.append(a)
 })
 }
 q.oninput=()=>q.value.trim()?show():results.hidden=true;
 $('#lookup').onsubmit=e=>{e.preventDefault();show()};
 document.addEventListener('click',e=>{if(!e.target.closest('.lookup'))results.hidden=true;if(!e.target.closest('header'))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){results.hidden=true;toggle(false)}});
}
if(typeof document!=='undefined')init();
