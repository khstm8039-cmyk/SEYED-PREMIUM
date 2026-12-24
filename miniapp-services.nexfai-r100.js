/* === NXF GLOBAL ENGLISH DIGITS NORMALIZER === */
(function(){
 function nxfEnDigits(s){
  return String(s==null?'':s)
   .replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0);})
   .replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660);})
   .replace(/[\u066B]/g,'.')
   .replace(/[\u066C\u060C]/g,',');
 }
 window.nxfToEnDigits=nxfEnDigits;
 document.addEventListener('input',function(e){
  if(e.target&&e.target.id==='nxf-ad-emj-inp'){state.adsV3EmojiInput=e.target.value;return}
  var el=e&&e.target;
  if(!el||!(el.tagName==='INPUT'||el.tagName==='TEXTAREA')) return;
  var orig=String(el.value||'');
  var hasNonEn=/[\u06F0-\u06F9\u0660-\u0669\u066B\u066C\u060C]/.test(orig);
  var im=(el.getAttribute('inputmode')||'').toLowerCase();
  var isEn=el.getAttribute('data-en-digits')==='1'||im==='numeric'||im==='decimal'||el.type==='number';
  if(!hasNonEn && !isEn) return;
  var fixed=nxfEnDigits(orig);
  if(isEn){
   if(im==='decimal') fixed=fixed.replace(/\//g,'.').replace(/[^0-9.]/g,'');
   else if(im==='numeric'||el.type==='number') fixed=fixed.replace(/[^0-9]/g,'');
  }
  if(fixed!==orig){
   var pos=null;
   try{ pos=el.selectionStart; }catch(_){}
   el.value=fixed;
   try{ if(typeof pos==='number') el.setSelectionRange(pos,pos); }catch(_){}
  }
 },true);
})();

/* === NXF MOBILE KEYBOARD & INPUT PERF ENGINE === */
(function(){
 if(window.__NXF_KB_PERF_INIT__) return;
 window.__NXF_KB_PERF_INIT__=true;
 var root=document.documentElement;
 var kbTimer=null;
 var baseH=window.innerHeight||0;

 function isTextField(el){
  if(!el||!el.tagName) return false;
  var t=el.tagName.toUpperCase();
  if(t==='TEXTAREA') return true;
  if(t==='INPUT'){
   var tp=(el.type||'text').toLowerCase();
   return tp!=='checkbox'&&tp!=='radio'&&tp!=='button'&&tp!=='submit'&&tp!=='range'&&tp!=='file';
  }
  return !!el.isContentEditable;
 }

 function setKbOpen(open){
  clearTimeout(kbTimer);
  if(open){
   root.classList.add('nxf-kb-open');
  }else{
   kbTimer=setTimeout(function(){
    if(!isTextField(document.activeElement)) root.classList.remove('nxf-kb-open');
   },140);
  }
 }

 document.addEventListener('focusin',function(e){
  if(isTextField(e.target)){
   setKbOpen(true);
   var el=e.target;
   if(!el.getAttribute('enterkeyhint')) el.setAttribute('enterkeyhint','done');
   requestAnimationFrame(function(){
    setTimeout(function(){
     try{ if(document.activeElement===el) el.scrollIntoView({block:'nearest',behavior:'auto'}); }catch(_){}
    },220);
   });
  }
 },true);

 document.addEventListener('focusout',function(e){
  if(isTextField(e.target)) setKbOpen(false);
 },true);

 if(window.visualViewport){
  var vvRaf=0;
  window.visualViewport.addEventListener('resize',function(){
   if(vvRaf) return;
   vvRaf=requestAnimationFrame(function(){
    vvRaf=0;
    var h=window.visualViewport.height||window.innerHeight;
    if(baseH>0 && (baseH - h) > 130){
     root.classList.add('nxf-kb-open');
    }else if(!isTextField(document.activeElement)){
     root.classList.remove('nxf-kb-open');
     if(h>baseH) baseH=h;
    }
   });
  },{passive:true});
 }
})();


window.__nxfCopyText=function(val,msg){try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(String(val)).catch(()=>{});}else{const ta=document.createElement('textarea');ta.value=String(val);ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}}catch(_){}try{showToast(msg||'کپی شد')}catch(_){}};
(()=>{'use strict';
try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(_){}
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const services=[
 {key:'premium',title:'تلگرام پرمیوم',desc:'اشتراک ویژه تلگرام',img:'reference/home-premium.webp',aliases:['premium','پرمیوم','telegram_premium']},
 {key:'stars',title:'استارز تلگرام',desc:'خرید استارز تلگرام',img:'reference/home-stars.webp',aliases:['stars','استارز','star','telegram_stars']},
 {key:'gifts',title:'گیفت تلگرام',desc:'ارسال هدیه به دوستان',img:'reference/home-gift.webp',aliases:['gift','gifts','گیفت','هدیه']},
 {key:'boost',title:'بوست تلگرام',desc:'ارتقای سطح کانال و استوری',img:'reference/home-boost.webp',aliases:['boost','بوست']},
 {key:'members',title:'ممبر تلگرام',desc:'افزایش اعضای کانال و گروه',img:'reference/home-members.webp',aliases:['members','member','ممبر','اعضا']},
 {key:'reactions',title:'ری‌اکشن تلگرام',desc:'عادی · پرمیوم · استارزی',img:'reference/home-reactions.webp',aliases:['reaction','reactions','reactions_premium','reactions_star','ری‌اکشن','واکنش']},
 {key:'views',title:'ویو تلگرام',desc:'افزایش بازدید پست‌های تلگرام',img:'reference/home-views.webp',aliases:['view','views','ویو','بازدید']},
 {key:'ads',title:'تبلیغات تلگرام',desc:'معرفی و تبلیغ کانال و گروه',img:'reference/home-ads.webp',aliases:['ads','advertising','تبلیغات','تبلیغ']}
];
const specialServices=[
 {key:'crypto',title:'خرید رمز ارز',desc:'خرید فوری و امن ارزهای دیجیتال',img:'special/crypto-coins.webp',kind:'manual-ton',categories:['ton','tons'],aliases:['ton','tons','crypto','cryptocurrency','رمزارز','رمز ارز']},
 {key:'numbers',title:'خرید شماره مجازی',desc:'شماره‌های مجازی ثبت‌شده در فروشگاه',img:'special/virtual-number.webp',categories:['numbers','virtual_numbers','virtual_number','phone_numbers'],aliases:['numbers','virtual numbers','شماره مجازی']},
 {key:'configs',title:'خرید کانفیگ',desc:'پلن‌های فعال کانفیگ و VPN',img:'special/config-router.webp',categories:['configs','config','vpn','v2ray','wireguard','vpn_configs'],aliases:['configs','config','vpn','کانفیگ']},
 {key:'social',title:'خدمات شبکه‌های اجتماعی',desc:'خدمات ثبت‌شده شبکه‌های اجتماعی',img:'special/social-platforms.webp',categories:['instagram','instagram_followers','instagram_likes','youtube','tiktok','facebook'],aliases:['social','social_media','instagram','instagram_followers','instagram_likes','youtube','tiktok','facebook','شبکه اجتماعی']},
 {key:'youtube',title:'خدمات یوتیوب',desc:'خدمات مجاز و شفاف کانال و ویدئوی یوتیوب',img:'special/social-youtube.webp',categories:['youtube','youtube_views','youtube_subscribers','youtube_likes','youtube_comments','youtube_shorts','youtube_promotion'],aliases:['youtube','یوتیوب','youtube_views','youtube_subscribers','youtube_likes','youtube_comments','youtube_shorts','youtube_promotion']},
 {key:'ai_subscriptions',title:'اشتراک‌های هوش مصنوعی',desc:'ChatGPT، Gemini، Claude و Grok · بسته‌های 1، 4 و 8 نفره',img:'special/ai-assistant.webp',categories:['ai_subscriptions','chatgpt','gemini','claude','grok'],aliases:['ai','ai_subscriptions','chatgpt','openai','gemini','claude','anthropic','grok','هوش مصنوعی']}
];
const aiBrandMarks=[['openai','OpenAI'],['gemini','Gemini'],['claude','Claude'],['grok','Grok']];
const navItems=[
 {page:'account',label:'حساب کاربری',icon:'user'},
 {page:'orders',label:'سفارش‌ها',icon:'clipboard'},
 {page:'home',label:'خانه',icon:'home'},
 {page:'wallet',label:'کیف پول',icon:'wallet'},
 {page:'earnings',label:'دعوت',icon:'users'}
];
const state={page:'home',category:null,productId:null,bootstrap:null,products:null,productsPromise:null,toastTimer:null,apiReady:false,startupWarmPromise:null,cart:null,cartPromise:null,cartPaymentMethod:'card_to_card',cartBusy:false,cartReturn:null,ordersFilter:'all',ordersSearch:'',ordersPage:1,ordersPages:1,ordersTotal:0,ordersToken:0,ordersDetailToken:0,ordersSearchTimer:null,walletData:null,walletDataPromise:null,walletStep:'home',walletMethod:null,walletAmount:'',walletTopup:null,walletReceiptFile:null,walletReceiptPreviewUrl:'',walletReceiptResult:null,walletRequestKey:null,walletBusy:false,walletHistoryType:'transactions',walletHistoryData:null,walletHistoryLoading:false,walletHistoryError:'',walletHomeRequests:null,walletHomeRequestsAt:0,selectedProductByService:{},serviceFormDrafts:{},serviceFormErrors:{},socialPlatform:'instagram',socialSubcat:'all',starsTier:'all',numbersPlatform:'all',supportTicketId:null,supportTicketData:null,supportBusy:false,adminTab:'catalog',adminSearch:'',adminCatFilter:'all',adminCreateOpen:false,walletTransferBusy:false,walletTransferResult:null,settingsData:null,addressesData:null,securityCases:null,securityCaseDetail:null,premBuying:false,premCalmMotion:false,premSuccess:null,catAnchor:'hero-crown',catPhase:'hidden',catStep:0,catMood:'idle',catBubble:'',catTyping:false,catTimer:null,catTimers:[],catRunToken:0,starsBuying:false,starsCalmMotion:false,starsSuccess:null,starsQty:'',starsQtyDirty:false,starsQuote:{loading:false,data:null,error:'',qty:0,token:0},starsQuoteTimer:null,starlingMood:'idle',starlingBubble:'آماده انتخاب استارز هستی؟',gxPeekSlot:'qty-behind',gxPeekMode:'',gxPeekBubble:'',gxPeekTimer:null,gxPeekHideTimer:null,boostTargetType:'channel',gxPeekStep:0,gxPeekToken:0,giftsBuying:false,giftsCalmMotion:false,giftsSuccess:null,giftsBoxOpening:false,giftsBoxTimer:null,giftsFilter:'all',giftyMood:'idle',giftyBubble:'یه هدیه خاص برای یه آدم خاص ✦',giftyPeekSlot:'box-behind',giftyPeekMode:'',giftyPeekBubble:'',giftyPeekTimer:null,giftyHideTimer:null,giftyPeekStep:0,giftyPeekToken:0,boostBuying:false,boostCalmMotion:false,boostSuccess:null,boosterMood:'idle',boosterBubble:'آماده ارتقای قدرت کانال و گروهت هستم ✦',boosterTimer:null,boosterHideTimer:null,boosterStep:0,boosterToken:0,membersBuying:false,membersCalmMotion:false,membersSuccess:null,membersServiceType:'real',membersTargetType:'channel',membersTargetUrl:'',membersTopic:'tech',nexusMood:'idle',nexusBubble:'فرمانده شبکه اعضای نکس‌فای آماده است ✦',nexusPeekSlot:'svc-behind',nexusPeekMode:'',nexusPeekBubble:'',nexusPeekTimer:null,nexusHideTimer:null,nexusPeekStep:0,nexusPeekToken:0,rxBuying:false,rxCalmMotion:false,rxSuccess:null,rxServiceTier:'normal',rxDestType:'channel',rxPostUrl:'',rxSelectedEmoji:'',reactorMood:'idle',reactorBubble:'احساسات پستت رو زنده کن ✦',rxPeekSlot:'pkg-behind',rxPeekMode:'',rxPeekBubble:'',rxPeekTimer:null,rxHideTimer:null,rxPeekStep:0,rxPeekToken:0,rxFilter:'all',rxSort:'admin',rxCustomQty:'',rxQuote:{loading:false,data:null,error:'',pid:0,qty:0,token:0},rxQuoteTimer:null,adminRxData:null,adminRxDiscovered:null,adminRxBusy:false,viewsBuying:false,viewsCalmMotion:false,viewsSuccess:null,viewsLinkInput:'',sentinelMood:'idle',sentinelBubble:'سرویس مناسب خودت رو انتخاب کن ✦',sentinelPeekSlot:'catalog-behind',sentinelPeekMode:'',sentinelPeekBubble:'',sentinelPeekTimer:null,sentinelHideTimer:null,sentinelPeekStep:0,sentinelPeekToken:0,adsConfig:null,adsConfigLoading:false,adsConfigError:'',adsCampaigns:[],adsDestType:'channel',adsMode:'customer_managed',adsDestLink:'',adsTitle:'',adsText:'',adsTone:'رسمی',adsTargets:[],adsTargetInput:'',adsBudget:'500000',adsQuote:null,adsValidationError:'',adsSuggesting:false,adsSuggestions:[],adsSubmitting:false,adsTermsAccepted:false,adsSuccess:null,adsFilterStatus:'all',adsIdemKey:'',adveraMood:'idle',bulk:{openBySvc:{},configs:{},itemsBySvc:{},draftInputBySvc:{},batchInputBySvc:{},quotesBySvc:{},payMethod:'wallet',terms:false,busy:false,result:null,error:''},vnCatalog:null,vnCatalogLoaded:false,vnCatalogLoading:false,vnCountryIso:'',vnServiceCode:'',vnQualityType:'standard',vnSpecialId:0,vnCountryQuery:'',vnQuote:null,vnQuoteLoading:false,vnQuoteError:'',vnOrders:[],vnOrdersLoaded:false,vnBuying:false,vnSuccess:null,numiMood:'welcome',numiBubble:'کشور و سرویس دلخواهت رو انتخاب کن',vnTab:'buy',vnQty:1,vnCartItems:[],vnMultiQuote:null,vnMultiQuoteError:'',vnActiveOrderId:0,vnActiveInbox:null,vnAutoPollTimer:null,vnAutoPollOn:false,vnSessionInfo:null,vnAdminData:null,vnAdminBusy:false,vpnTab:'store',vpnCatalog:null,vpnCatalogLoaded:false,vpnCatalogLoading:false,vpnCatalogError:'',vpnCountry:'all',vpnProtocol:'all',vpnCart:[],vpnDetailPlanId:0,vpnSubs:[],vpnSubsLoaded:false,vpnNotifs:[],vpnBuying:false,vpnSuccess:'',vpnError:'',vpnRevealSubId:0,vpnQrSubId:0,vpnGuideSubId:0,vpnGuideOs:'android',vpnAdminData:null,vpnAdminBusy:false,vpnCalmMotion:false,vyraState:'welcome',vyraBubble:'سلام! آماده انتخاب پلن اتصال امن هستی؟',igTab:'services',igCatalog:null,igCatalogLoading:false,igCatalogError:'',igSelectedKey:'',igItems:[{destination:'',quantity:'100'}],igQuote:null,igQuoteError:'',igOrders:[],igOrdersLoaded:false,igBuying:false,igSuccess:'',igError:'',pixoraPose:'welcome',igCalmMotion:false,igCatFilter:'all',igAdminData:null,igAdminBusy:false,ytServiceKey:'all',ytBuying:false,ytSuccess:null,tubexMood:'idle',fbCatalog:null,fbCatalogLoading:false,fbCatalogError:'',fbSelectedKey:'',fbPlan:'',fbTargetUrl:'',fbAdAccountId:'',fbBudget:'',fbDays:'7',fbNote:'',fbQuote:null,fbQuoteError:'',fbBuying:false,fbOrders:[],fbSuccess:'',fbMood:'welcome',tkCatalog:null,tkCatalogLoading:false,tkCatalogError:'',tkCategory:'all',tkSelectedKey:'',tkStep:1,tkPlanName:'',tkAmount:'',tkUrl:'',tkCountry:'',tkAudience:'',tkBrief:'',tkQuote:null,tkQuoteError:'',tkQuoteLoading:false,tkBuying:false,tkOrders:[],tkOrdersLoaded:false,tkSuccess:'',tkError:'',tkCalmMotion:false,tikoraPose:'welcome',tkIdemKey:'',aiUniverse:null,aiLoading:false,aiError:'',aiBrand:'all',aiTab:'plans',aiMemberFilter:'all',aiSelectedPlanId:0,aiEmail:'',aiMemberEmails:[],aiConfirmTerms:false,aiBusy:false,aiOrderResult:null,aiMood:'welcome',aiCalmMotion:false,aiIdemKey:'',aiTicketOrderId:0,aiTicketCategory:'مشکل دسترسی / دعوت‌نامه',aiTicketMsg:''};
const icons={
 cart:'<img class="nxf-3d-hdr-icon is-cart" src="/miniapp/assets/icons/inlined/nxf_3a81aed0db19.webp?v=20261222-v1" alt="سبد خرید"><span class="nxf-hdr-badge is-cart-badge">2</span>',
 bell:'<span class="nxf-hdr-wave is-bell-wave"></span><img class="nxf-3d-hdr-icon is-bell" src="/miniapp/assets/icons/inlined/nxf_33884e3ecd93.webp?v=20261222-v1" alt="اعلان‌ها">',
 headset:'<span class="nxf-hdr-wave is-support-wave"></span><img class="nxf-3d-hdr-icon is-support" src="/miniapp/assets/icons/inlined/nxf_d9e21e936cc8.webp?v=20261222-v1" alt="پشتیبانی"><i class="nxf-online-dot"></i>',
 home:'<img class="nxf-3d-nav-icon is-home" src="/miniapp/assets/icons/inlined/nxf_4f982250f1be.webp?v=20261222-v1" alt="خانه">',
 user:'<img class="nxf-3d-nav-icon" src="/miniapp/assets/icons/inlined/nxf_902420a3ed36.webp?v=20261222-v1" alt="حساب کاربری">',
 clipboard:'<img class="nxf-3d-nav-icon" src="/miniapp/assets/icons/inlined/nxf_f6f7750701a5.webp?v=20261222-v1" alt="سفارش‌ها">',
 wallet:'<img class="nxf-3d-nav-icon" src="/miniapp/assets/icons/inlined/nxf_95cbeb7dfc0d.webp?v=20261222-v1" alt="کیف پول">',
 trophy:'<svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4"/></svg>',
 users:'<img class="nxf-3d-nav-icon" src="/miniapp/assets/icons/inlined/nxf_d77079a47e35.webp?v=20261222-v1" alt="دعوت">',
 chevron:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
 back:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
 arrow:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
 gift:'<svg viewBox="0 0 64 64"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe9a4"/><stop offset=".55" stop-color="#c58b2f"/><stop offset="1" stop-color="#8b5815"/></linearGradient></defs><rect x="9" y="24" width="46" height="34" rx="6" fill="#29212f" stroke="url(#gg)" stroke-width="2"/><rect x="6" y="19" width="52" height="11" rx="4" fill="url(#gg)"/><path d="M30 19C13 20 12 4 22 5c7 0 9 8 10 14 2-7 6-14 13-13 9 2 3 16-15 13z" fill="url(#gg)" stroke="#9b671d" stroke-width="1.5"/><path d="M29 20h7v38h-7z" fill="#d5a14f"/><path d="M14 37h10" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/></svg>'
};
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=value=>String(value??'').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s_\-]+/g,'').trim();
const formatNumber=value=>{const n=Number(value||0);return Number.isFinite(n)?new Intl.NumberFormat('en-US').format(n):'—'};
const formatMoney=(value,currency='تومان')=>`${formatNumber(value)} ${escapeHtml(currency||'تومان')}`;
const imagePath=name=>{const clean=String(name||'').replace(/^\/+/, '').replace(/^icons\//, '');return `/miniapp/assets/icons/${clean}?v=20261224-v35`;};
function initData(){try{return window.__SEYED_MINIAPP_TMA?.getInitData?.()||window.Telegram?.WebApp?.initData||''}catch(_){return ''}}
async function api(path,options={}){
 const method=String(options.method||'GET').toUpperCase();
 const headers={'Accept':'application/json'};
 const init=initData();if(init)headers['X-Telegram-Init-Data']=init;
 if(options.body!==undefined){headers['Content-Type']='application/json'}
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const response=await fetch(path,{method,headers,body:options.body===undefined?undefined:JSON.stringify(options.body),credentials:'same-origin',cache:'no-store',signal:controller.signal});
  let data={};try{data=await response.json()}catch(_){}
  if(!response.ok||data.ok===false)throw new Error(data.error||`خطا در دریافت اطلاعات (${response.status})`);
  return data;
 }catch(error){
  if(error?.name==='AbortError')throw new Error('پاسخ سرور در زمان مجاز دریافت نشد. دوباره تلاش کنید.');
  throw error;
 }finally{clearTimeout(timeout)}
}
function showToast(message){const el=$('#nxf-toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove('show'),2800)}
function serviceFor(category){const key=normalize(category);if(!key)return null;return [...services,...specialServices].find(s=>[s.key,...(s.aliases||[]),...(s.categories||[])].some(a=>key===normalize(a)||key.includes(normalize(a))||normalize(a).includes(key)))||null}
function storeServiceForKey(key){return [...services,...specialServices].find(s=>s.key===String(key||''))||null}
function productMatchesService(product,service){if(!service)return true;const values=[product?.category,product?.category_label].filter(Boolean).map(normalize);const candidates=[service.key,...(service.aliases||[]),...(service.categories||[])].map(normalize).filter(Boolean);return values.some(value=>candidates.some(candidate=>value===candidate||value.includes(candidate)||candidate.includes(value)))}
function setActiveNav(page){$$('.nxf-nav-item').forEach(btn=>btn.classList.toggle('active',btn.dataset.page===page))}
function headerTitle(title,subtitle=''){return `<div class="nxf-page-head"><button class="nxf-back" data-action="back" aria-label="بازگشت">${icons.back}</button><div class="nxf-page-title"><h1>${escapeHtml(title)}</h1>${subtitle?`<small>${escapeHtml(subtitle)}</small>`:''}</div></div>`}
window.__NXF_NAV_STACK__=window.__NXF_NAV_STACK__||[];
window.r100SyncTgBack=function(){
 try{
  const tg=window.Telegram&&window.Telegram.WebApp;
  if(!tg||!tg.BackButton) return;
  const onRoot=(state.page==='home'&&!state.category);
  if(onRoot) tg.BackButton.hide();
  else tg.BackButton.show();
 }catch(_){}
};
window.r100SmartBack=function(){
 // 1. Close open quick-buy bottom sheet if present
 const sheet=document.getElementById('nxf-px-sheet-root');
 if(sheet){
  if(typeof r100ClosePremSheet==='function') r100ClosePremSheet();
  else sheet.remove();
  return;
 }
 // 2. Close cart overlay/page
 if(state.page==='cart'){
  if(typeof closeCart==='function'){closeCart();return;}
 }
 // 3. Step back inside multi-step Boost page (3 -> 2 -> 1)
 if(state.page==='store'&&state.category==='boost'&&Number(state.boostStep||1)>1){
  state.boostStep=Number(state.boostStep)-1;
  renderStore();
  window.r100SyncTgBack();
  return;
 }
 // 4. Inside product page -> return to its store category
 if(state.page==='product'){
  setPage('store',{category:state.category||null,push:false});
  return;
 }
 // 5. Inside any store service subpage (premium, stars, gifts, boost, etc.) -> pop stack or store
 if(state.page==='store'&&state.category){
  const prev=window.__NXF_NAV_STACK__.length?window.__NXF_NAV_STACK__.pop():null;
  if(prev&&(prev.page!=='store'||prev.category!==state.category)){
   setPage(prev.page||'store',{category:prev.category||null,productId:prev.productId||null,push:false});
   return;
  }
  setPage('store',{category:null,push:false});
  return;
 }
 // 6. Wallet subpages -> wallet
 if(['wallet-transactions','wallet-topup','wallet-requests','wallet-transfer'].includes(state.page)){
  setPage('wallet',{push:false});
  return;
 }
 // 7. Admin subpages -> admin-dashboard
 if(['admin-catalog','admin-orders','admin-support','admin-referrals','admin-wallet','wallet-admin'].includes(state.page)){
  setPage('admin-dashboard',{push:false});
  return;
 }
 // 8. Account subpages -> account
 if(['settings','security','loyalty','favorites','notifications','missions'].includes(state.page)){
  const prev=window.__NXF_NAV_STACK__.length?window.__NXF_NAV_STACK__.pop():null;
  if(prev&&prev.page&&prev.page!==state.page){
   setPage(prev.page,{category:prev.category||null,productId:prev.productId||null,push:false});
   return;
  }
  setPage('account',{push:false});
  return;
 }
 // 9. Pop navigation history stack
 while(window.__NXF_NAV_STACK__.length){
  const prev=window.__NXF_NAV_STACK__.pop();
  if(prev&&prev.page&&(prev.page!==state.page||(prev.category||null)!==(state.category||null))){
   setPage(prev.page,{category:prev.category||null,productId:prev.productId||null,push:false});
   return;
  }
 }
 // 10. Ultimate safe fallback -> home
 if(state.page!=='home'||state.category){
  setPage('home',{category:null,push:false});
 }
};
try{
 const _tg=window.Telegram&&window.Telegram.WebApp;
 if(_tg&&_tg.BackButton&&typeof _tg.BackButton.onClick==='function'&&!window.__NXF_TG_BACK_BOUND__){
  window.__NXF_TG_BACK_BOUND__=true;
  _tg.BackButton.onClick(()=>window.r100SmartBack());
 }
}catch(_){}
function setPage(page,{category=null,productId=null,push=true}={}){if(!(page==='store'&&category==='stars')){if(state.starsQuoteTimer){clearTimeout(state.starsQuoteTimer);state.starsQuoteTimer=null;}}if(!(page==='store'&&category==='numbers')){if(state.vnAutoPollTimer){clearInterval(state.vnAutoPollTimer);state.vnAutoPollTimer=null;state.vnAutoPollOn=false;}}
 if(page!=='wallet'){state.walletStep='home';state.walletAmount='';state.walletReceiptFile=null;if(state.walletReceiptPreviewUrl){try{URL.revokeObjectURL(state.walletReceiptPreviewUrl)}catch(_){ }state.walletReceiptPreviewUrl=''}}
 if(push!==false&&(state.page!==page||(state.category||null)!==(category||null))){
  try{
   window.__NXF_NAV_STACK__.push({page:state.page||'home',category:state.category||null,productId:state.productId||null});
   if(window.__NXF_NAV_STACK__.length>30) window.__NXF_NAV_STACK__.shift();
  }catch(_){}
 }
 state.page=page;state.category=category;state.productId=productId;
 try{window.r100SyncTgBack();}catch(_){}
 const currentView=$('#view');if(currentView)currentView.scrollTop=0;
 let routePage=page==='home'?'home':page==='product'?'store':page==='earnings'?'referrals':page;let path='/miniapp/'+routePage;
 const query=new URLSearchParams();if(category)query.set('category',category);if(productId)query.set('product_id',String(productId));
 if(query.toString())path+='?'+query.toString();
 if(push){try{history.pushState({page,category,productId},'',path)}catch(_){}}
 setActiveNav(['account','orders','home','wallet','earnings'].includes(page)?page:'');
 render();
 const nextView=$('#view');if(nextView)nextView.scrollTop=0;
}
function homeMarkup(){return `<section class="nxf-home" aria-label="خانه NEXFAI">
 <div class="nxf-package-banner" role="group" aria-label="معرفی بسته‌های ویژه NEXFAI">
  <img class="nxf-package-art" src="${imagePath('reference/home-package-art.webp')}" alt="" decoding="async" fetchpriority="high">
  <span class="nxf-package-copy"><strong>بسته خود را انتخاب کنید</strong><small>تجربه‌ای متفاوت، با امکانات ویژه</small></span>
 </div>
 <div class="nxf-service-grid">${services.map(s=>`<button class="nxf-service-card" data-action="service" data-category="${s.key}" aria-label="${s.title}">
  <span class="nxf-service-art-wrap" data-svc="${s.key}"><img class="nxf-service-art" src="${imagePath(s.img)}" alt="${s.title}" decoding="async" loading="eager"></span>
  <span class="nxf-service-copy"><strong>${s.title}</strong><small>${s.desc}</small></span><span class="nxf-card-arrow">${icons.arrow}</span>
 </button>`).join('')}</div>
 <section class="nxf-special-section" aria-labelledby="nxf-special-title">
  <header class="nxf-special-head"><h2 id="nxf-special-title">سایر خدمات ویژه</h2><small>خدمات متنوع NEXFAI</small></header>
  <div class="nxf-special-grid">${specialServices.filter(s=>s.key!=='youtube').map(s=>`<button class="nxf-special-card" data-action="special-service" data-category="${s.key}" aria-label="${s.title}">
   <span class="nxf-special-art-wrap"><img class="nxf-special-art" src="${imagePath(s.img)}" alt="" decoding="async" loading="lazy"></span>
   <span class="nxf-special-copy"><strong>${s.title}</strong><small>${s.desc}</small>${(function(k){
  if(k==='crypto'){
    const coins=[
      ['TON','mini/mini-coin-ton.webp'],
      ['USDT','mini/mini-coin-usdt.webp'],
      ['DOGS','mini/mini-coin-dogs.webp'],
      ['TRX','mini/mini-coin-trx.webp']
    ];
    return `<span class="nxf-sp-mini-row" aria-label="ارزها">${coins.map(([n,p])=>`<span class="nxf-sp-mini-3d" title="${n}"><img src="${imagePath(p)}" alt="${n}" loading="lazy"></span>`).join('')}</span>`;
  }
  if(k==='ai_subscriptions'){
    const ais=[
      ['ChatGPT','mini/mini-ai-chatgpt.webp'],
      ['Gemini','mini/mini-ai-gemini.webp'],
      ['Claude','mini/mini-ai-claude.webp'],
      ['Grok','mini/mini-ai-grok.webp']
    ];
    return `<span class="nxf-sp-mini-row" aria-label="مدل‌های هوش مصنوعی">${ais.map(([n,p])=>`<span class="nxf-sp-mini-3d" title="${n}"><img src="${imagePath(p)}" alt="${n}" loading="lazy"></span>`).join('')}</span>`;
  }
  if(k==='numbers'){
    const flags=[
      ['US','<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#fff"/><g fill="#b22234"><rect y="0" width="24" height="2.2"/><rect y="4.2" width="24" height="2.2"/><rect y="8.4" width="24" height="2.2"/><rect y="12.6" width="24" height="2.2"/><rect y="16.8" width="24" height="2.2"/><rect y="21" width="24" height="3"/></g><rect width="11" height="12.6" fill="#3c3b6e"/><circle cx="3" cy="3" r=".9" fill="#fff"/><circle cx="6" cy="3" r=".9" fill="#fff"/><circle cx="9" cy="3" r=".9" fill="#fff"/><circle cx="4.5" cy="6" r=".9" fill="#fff"/><circle cx="7.5" cy="6" r=".9" fill="#fff"/><circle cx="3" cy="9" r=".9" fill="#fff"/><circle cx="6" cy="9" r=".9" fill="#fff"/><circle cx="9" cy="9" r=".9" fill="#fff"/></svg>'],
      ['CA','<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#fff"/><rect width="6" height="24" fill="#d80621"/><rect x="18" width="6" height="24" fill="#d80621"/><path d="M12 5l1.3 3.2 2.7-.8-.9 2.7 2.4 1.3-2.1 1.4.5 1.8-3.1-.4v3.8h-1.6v-3.8l-3.1.4.5-1.8-2.1-1.4 2.4-1.3-.9-2.7 2.7.8z" fill="#d80621"/></svg>'],
      ['GB','<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#012169"/><path d="M0 0l24 24M24 0L0 24" stroke="#fff" stroke-width="4.2"/><path d="M0 0l24 24M24 0L0 24" stroke="#c8102e" stroke-width="2.2"/><path d="M12 0v24M0 12h24" stroke="#fff" stroke-width="6"/><path d="M12 0v24M0 12h24" stroke="#c8102e" stroke-width="3.6"/></svg>'],
      ['DE','<svg viewBox="0 0 24 24"><rect width="24" height="8" fill="#111"/><rect y="8" width="24" height="8" fill="#dd0000"/><rect y="16" width="24" height="8" fill="#ffce00"/></svg>'],
      ['TR','<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#e30a17"/><circle cx="10.2" cy="12" r="5.5" fill="#fff"/><circle cx="11.6" cy="12" r="4.4" fill="#e30a17"/><polygon points="15.5,12 17.6,12.7 16.3,10.9 16.3,13.1 17.6,11.3" fill="#fff"/></svg>']
    ];
    return `<span class="nxf-sp-mini-row" aria-label="کشورها">${flags.map(([c,svg])=>`<span class="nxf-sp-mini-flag" title="${c}">${svg}</span>`).join('')}</span>`;
  }
  if(k==='configs'){
    return `<span class="nxf-sp-mini-row nxf-sp-cfg-row" aria-label="پروتکل‌ها">
      <span class="nxf-sp-cfg-pill"><svg class="nxf-cfg-bolt" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#0ea5e9"/></svg>V2Ray</span>
      <span class="nxf-sp-cfg-pill"><svg class="nxf-cfg-shield" viewBox="0 0 24 24"><path d="M12 2l8 3.5v6c0 5-3.4 9.3-8 10.5-4.6-1.2-8-5.5-8-10.5v-6L12 2z" fill="#2563eb"/><path d="M9.5 12.2l1.8 1.8 3.5-3.8" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>WireGuard</span>
      <span class="nxf-sp-cfg-pill"><svg class="nxf-cfg-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#0284c7" stroke-width="2"/><ellipse cx="12" cy="12" rx="4.2" ry="9" fill="none" stroke="#0284c7" stroke-width="1.6"/><line x1="3" y1="12" x2="21" y2="12" stroke="#0284c7" stroke-width="1.6"/></svg>پرسرعت</span>
    </span>`;
  }
  return '';
})(s.key)}</span>
   <span class="nxf-special-arrow" aria-hidden="true">${icons.arrow}</span>
  </button>`).join('')}</div>
 </section>
 </section>`}

try {
  Object.assign(icons, {
    cart: `<img class="nxf-ui-3d nxf-ui-cart" src="${imagePath('ui/ui-cart.webp')}" alt="" decoding="async">`,
    bell: `<img class="nxf-ui-3d nxf-ui-bell" src="${imagePath('ui/ui-bell.webp')}" alt="" decoding="async">`,
    headset: `<img class="nxf-ui-3d nxf-ui-support" src="${imagePath('ui/ui-support.webp')}" alt="" decoding="async">`,
    users: `<img class="nxf-ui-3d nxf-ui-invite" src="${imagePath('ui/ui-nav-invite.webp')}" alt="" decoding="async">`,
    wallet: `<img class="nxf-ui-3d nxf-ui-wallet" src="${imagePath('ui/ui-nav-wallet.webp')}" alt="" decoding="async">`,
    home: `<img class="nxf-ui-3d nxf-ui-home" src="${imagePath('ui/ui-nav-home.webp')}" alt="" decoding="async">`,
    clipboard: `<img class="nxf-ui-3d nxf-ui-orders" src="${imagePath('ui/ui-nav-orders.webp')}" alt="" decoding="async">`,
    user: `<img class="nxf-ui-3d nxf-ui-account" src="${imagePath('ui/ui-nav-account.webp')}" alt="" decoding="async">`
  });
} catch(_e){}

function shell(){return `<header class="nxf-header" aria-label="سربرگ NEXFAI">
 <div class="nxf-header-side"><button class="nxf-action" data-action="cart" aria-label="فروشگاه">${icons.cart}</button></div>
 <div class="nxf-brand"><img class="nxf-brand-logo" src="${imagePath('nexfai-crystal-mark-transparent.webp')}" width="56" height="58" alt="NEXFAI"><div class="nxf-brand-copy"><strong>NEXFAI</strong><span>PREMIUM BOT</span></div></div>
 <div class="nxf-header-side right"><button class="nxf-action" data-action="notifications" aria-label="اعلان‌ها">${icons.bell}<i class="nxf-notice-dot"></i></button><button class="nxf-action" data-action="support" aria-label="پشتیبانی">${icons.headset}</button></div>
 </header><main id="view" tabindex="-1" aria-live="polite"></main>
 <nav class="nxf-bottom-nav" aria-label="ناوبری اصلی">${navItems.map(n=>`<button class="nxf-nav-item" data-page="${n.page}" aria-label="${n.label}">${icons[n.icon]}<span>${n.label}</span></button>`).join('')}</nav>
`}
function showRuntimeError(error){
 console.error('NEXFAI Mini App runtime error:',error);
 let view=$('#view');
 if(!view){const app=$('#app');if(!app)return;app.innerHTML='<main id="view" tabindex="-1"></main>';view=$('#view')}
 view.innerHTML='<section class="nxf-runtime-error" role="alert"><strong>بارگذاری فروشگاه کامل نشد</strong><p>یک خطای فنی موقت رخ داده است. اطلاعات حساب و سفارش‌ها تغییری نکرده‌اند. دوباره تلاش کنید.</p><button type="button" data-action="retry">تلاش دوباره</button></section>';
 view.scrollTop=0;try{if(!window.__NXFAI_ENTRY_APP_READY)window.dispatchEvent(new Event('nxf:app-failed'))}catch(_){}
}
function render(){try{const app=$('#app');if(app)app.classList.toggle('nxf-cart-mode',state.page==='cart');const view=$('#view');if(!view)return;
 if(state.page==='home'){view.innerHTML=homeMarkup();return}
 if(state.page==='cart'){renderCart();return}
 if(state.page==='store'){renderStore();return}
 if(state.page==='product'){renderProduct();return}
 if(state.page==='orders'){renderOrders();return}
 if(state.page==='wallet'){renderWallet();return}
 if(state.page==='account'){renderAccount();return}
 if(state.page==='loyalty'){renderLoyalty();return}
 if(state.page==='favorites'){renderFavorites();return}
 if(state.page==='earnings'){renderEarnings();return}
 if(state.page==='admin-referrals'){renderAdminReferrals();return}
 if(state.page==='missions'){renderMissions();return}
 if(state.page==='notifications'){renderNotifications();return}
 if(state.page==='support'){renderSupport();return}
 if(state.page==='admin-catalog'){renderAdminHub('catalog');return}
 if(state.page==='admin-orders'){renderAdminHub('orders');return}
 if(state.page==='admin-support'){renderAdminHub('support');return}
 if(state.page==='admin-dashboard'){renderAdminHub('dashboard');return}
 if(state.page==='wallet-admin'||state.page==='admin-wallet'){renderAdminHub('wallet');return}
 if(state.page==='settings'){renderSettings();return}
 if(state.page==='security'){renderSecurity();return}
 if(state.page==='wallet-transactions'){state.walletStep='history';state.walletHistoryType='transactions';renderWallet();return}
 if(state.page==='wallet-requests'){state.walletStep='history';state.walletHistoryType='requests';renderWallet();return}
 if(state.page==='wallet-topup'){state.walletStep='amount';state.walletMethod=state.walletMethod||'card_to_card';renderWallet();return}
 if(state.page==='wallet-transfer'){renderWalletTransfer();return}
 view.innerHTML=`<section class="nxf-page">${headerTitle('بخش موردنظر')}<div class="nxf-empty">این مسیر یافت نشد. از خانه می‌توانید به تمام خدمات دسترسی داشته باشید.</div></section>`;
}catch(error){showRuntimeError(error)}}
function loading(title,sub){if(title==='حساب کاربری'||title==='دعوت دوستان')return;$('#view').innerHTML=`<section class="nxf-page">${headerTitle(title,sub)}<div class="nxf-loading">در حال دریافت اطلاعات…</div></section>`}
function errorBox(error){const msg=String(error?.message||error||'خطای نامشخص');return `<div class="nxf-error">${escapeHtml(msg)}${!initData()?'<br>برای مشاهده اطلاعات حساب، Mini App را از داخل ربات تلگرام باز کنید.':''}</div>`}
async function getProducts(){
 if(state.products)return state.products;
 if(!state.productsPromise){state.productsPromise=api('/api/miniapp/products').then(data=>{state.products=Array.isArray(data.products)?data.products:[];return state.products}).catch(error=>{state.productsPromise=null;throw error})}
 return state.productsPromise;
}
function renderTonInfo(){const view=$('#view');if(!view)return;view.innerHTML=`<section class="nxf-page">${headerTitle('خرید رمز ارز','درخواست خرید TON')}<div class="nxf-ton-panel"><div class="nxf-ton-panel-title">درخواست خرید TON</div><p>در نسخه فعلی، درخواست خرید TON از طریق منوی اصلی ربات انجام می‌شود. قیمت زنده، پرداخت و انتقال خودکار فعال نیست و درخواست‌ها پس از ثبت، به‌صورت دستی توسط مدیر بررسی می‌شوند.</p><div class="nxf-ton-status-grid"><div><small>قیمت زنده</small><strong>فعال نیست</strong></div><div><small>پرداخت و انتقال</small><strong>دستی</strong></div><div><small>بررسی درخواست</small><strong>توسط مدیر</strong></div></div><button class="nxf-primary" data-action="return-to-bot">بازگشت به ربات برای ثبت درخواست</button><small class="nxf-ton-footnote">پس از بستن مینی‌اپ، از منوی ربات گزینه «خرید رمز ارز» را انتخاب کنید.</small></div></section>`}
function premiumMonths(product){
 const value=String(product?.name||product?.button_text||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
 const match=value.match(/(?:^|\D)(1|3|6|12)\s*(?:ماه(?:ه)?|months?|mo\b)/i);
 return match?Number(match[1]):0;
}
function isAiCatalogProduct(product){return ['ai_subscriptions','chatgpt','gemini','claude','grok'].includes(String(product?.category||'').trim().toLowerCase())}
async function renderProduct(){loading('جزئیات محصول','اطلاعات و قیمت از کاتالوگ فروشگاه دریافت می‌شود');try{
 const data=await api('/api/miniapp/products/'+encodeURIComponent(state.productId));const p=data.product||{};if(isAiCatalogProduct(p)){throw new Error('این بخش فعلاً غیرفعال است.')}const svc=serviceFor(p.category);const view=$('#view');if(!view)return;
 const allProducts=await getProducts();
 const premiumPlans=String(p.category||'').toLowerCase()==='premium'?allProducts.filter(x=>String(x.category||'').toLowerCase()==='premium'&&premiumMonths(x)>0).sort((a,b)=>premiumMonths(a)-premiumMonths(b)):[];
 const selectedMonths=premiumMonths(p);
 const planPicker=premiumPlans.length?`<section class="nxf-panel nxf-product-plans"><h2 class="nxf-panel-title">انتخاب مدت اشتراک</h2><div class="nxf-product-plan-grid" style="display:grid;grid-template-columns:repeat(${Math.min(3,premiumPlans.length)},minmax(0,1fr));gap:8px">${premiumPlans.map(plan=>`<button type="button" data-action="premium-plan" data-id="${Number(plan.id)||0}" aria-pressed="${Number(plan.id)===Number(p.id)?'true':'false'}" class="${Number(plan.id)===Number(p.id)?'nxf-primary':'nxf-secondary'}" style="min-width:0;padding:10px 5px"><strong>${formatNumber(premiumMonths(plan))} ماهه</strong><small style="display:block;font-size:10px;margin-top:5px">${plan.price_available?formatMoney(plan.price,plan.currency):'پس از تأیید قیمت'}</small></button>`).join('')}</div><small style="display:block;margin-top:9px;color:#777">فقط بسته‌هایی قابل خرید هستند که قیمت و امکان ارائه آن‌ها توسط فروشگاه تأیید شده باشد.</small></section>`:'';
 const schema=Array.isArray(p.form_schema)?p.form_schema:[];
 const features=Array.isArray(p.features)?p.features:[];
 const specifications=Array.isArray(p.specifications)?p.specifications:[];
 const faqs=Array.isArray(p.faq)?p.faq:[];
 const formPreview=schema.length?`<section class="nxf-panel"><h2 class="nxf-panel-title">اطلاعات موردنیاز برای تحویل</h2><div class="nxf-product-requirements">${schema.map(field=>`<div class="nxf-info-row"><span>${escapeHtml(field.label||'اطلاعات سفارش')}</span><strong>${field.required?'الزامی':'اختیاری'}${field.type==='choice'&&Array.isArray(field.choices)?` · ${escapeHtml(field.choices.join('، '))}`:''}</strong></div>`).join('')}</div><small style="display:block;margin-top:8px;color:#777">فرم نهایی هنگام ثبت سفارش نمایش داده می‌شود و اطلاعات در سمت سرور اعتبارسنجی خواهند شد.</small></section>`:'';
 const featureMarkup=features.length?`<section class="nxf-panel nxf-product-features"><h2 class="nxf-panel-title">امکانات و مزایا</h2><div class="nxf-product-feature-grid">${features.map((f,i)=>`<div class="nxf-product-feature"><i aria-hidden="true">✦</i><span>${escapeHtml(f)}</span></div>`).join('')}</div></section>`:'';
 const specsMarkup=specifications.length?`<section class="nxf-panel"><h2 class="nxf-panel-title">مشخصات محصول</h2><div class="nxf-product-specs">${specifications.map(s=>`<div class="nxf-info-row"><span>${escapeHtml(s.label||'')}</span><strong>${escapeHtml(s.value||'')}</strong></div>`).join('')}</div></section>`:'';
 const faqMarkup=faqs.length?`<section class="nxf-panel nxf-product-faq"><h2 class="nxf-panel-title">سوالات متداول</h2>${faqs.map((f,i)=>`<details class="nxf-product-faq-item"><summary>${escapeHtml(f.question||'سوال')}</summary><p>${escapeHtml(f.answer||'')}</p></details>`).join('')}</section>`:'';
 const priceText=p.price_available?formatMoney(p.price,p.currency):'قیمت هنوز تأیید نشده';
 const draftBlocked=!!p.activation_required;
 const canBuy=!!(p.available&&p.price_available&&p.active&&!draftBlocked);
 view.innerHTML=`<section class="nxf-page">${headerTitle(p.name||'جزئیات محصول',svc?.title||'فروشگاه')}
 <div class="nxf-product-detail"><div class="nxf-product-hero"><img src="${imagePath(svc?.img||'telegram-premium.webp')}" alt=""><div><strong>${escapeHtml(p.name||'محصول')}</strong><small>${escapeHtml(p.short_description||p.description||'اطلاعات محصول از کاتالوگ فروشگاه')}</small></div></div>
 ${planPicker}
 <div class="nxf-panel"><div class="nxf-info-row"><span>قیمت نهایی</span><strong>${priceText}</strong></div><div class="nxf-info-row"><span>وضعیت سفارش</span><strong class="nxf-status ${canBuy?'':'unavailable'}">${canBuy?'قابل سفارش':'فعلاً غیرقابل سفارش'}</strong></div>${p.inventory_enabled?`<div class="nxf-info-row"><span>موجودی ثبت‌شده</span><strong>${formatNumber(p.stock_quantity??0)}</strong></div>`:''}${selectedMonths?`<div class="nxf-info-row"><span>مدت اشتراک</span><strong>${formatNumber(selectedMonths)} ماه</strong></div>`:''}</div>
 ${p.subtitle?`<div class="nxf-product-subtitle">${escapeHtml(p.subtitle)}</div>`:''}
 ${p.description?`<div class="nxf-panel"><h2 class="nxf-panel-title">معرفی محصول</h2><div style="font-size:12px;line-height:2.1;color:#69636c;white-space:pre-line">${escapeHtml(p.description)}</div></div>`:''}
 ${featureMarkup}${specsMarkup}${formPreview}
 ${p.delivery_notes?`<section class="nxf-panel"><h2 class="nxf-panel-title">نحوه تحویل</h2><p class="nxf-product-rich-text">${escapeHtml(p.delivery_notes)}</p></section>`:''}
 ${p.terms_text?`<section class="nxf-panel"><h2 class="nxf-panel-title">شرایط و قوانین</h2><p class="nxf-product-rich-text">${escapeHtml(p.terms_text)}</p></section>`:''}
 ${faqMarkup}
 <div class="nxf-product-actions" style="display:grid;gap:10px;margin-top:14px"><button type="button" class="nxf-primary" data-action="buy-now" data-id="${Number(p.id)||0}" ${canBuy?'':'disabled'}>پرداخت و خرید مستقیم ${icons.cart}</button><button type="button" class="nxf-secondary" data-action="cart-add" data-id="${Number(p.id)||0}" ${canBuy?'':'disabled'}>افزودن به سبد خرید</button>${!canBuy?`<small class="nxf-product-unavailable-note">${draftBlocked?'این محصول هنوز در مرحله آماده‌سازی است و تا تأیید تأمین، قیمت و تحویل قابل خرید نیست.':`خرید زمانی فعال می‌شود که قیمت، وضعیت و روش تحویل معتبر توسط فروشگاه تأیید شده باشد.`}</small>`:''}</div>
 </div></section>`;
 }catch(e){$('#view').innerHTML=`<section class="nxf-page">${headerTitle('جزئیات محصول')}${errorBox(e)}</section>`}}
function orderStatusPresentation(raw){
 const value=String(raw||'').trim();const key=normalize(value).replace(/[\u200c\u200f]/g,'');
 if(['تحویلشده','تکمیلشده','تکمیلشد','completed','delivered','fulfilled','success'].some(x=>key.includes(normalize(x))))return ['تکمیل‌شده','success'];
 if(['ردشد','ردشده','تاییدنشد','تاییدنشده','عدمتایید','ناموفق','rejected','notapproved','failed'].some(x=>key.includes(normalize(x))))return ['تأییدنشده','danger'];
 if(['لغو','باطل','cancelled','canceled'].some(x=>key.includes(normalize(x))))return ['لغوشده','muted'];
 if(['درانتظار','درحال','نیازمندبررسی','pending','waiting','review','processing'].some(x=>key.includes(normalize(x))))return ['در حال پردازش','processing'];
 return [value||'در انتظار بررسی','processing'];
}
function orderDateText(raw){
 const value=String(raw||'').trim();if(!value)return 'زمان ثبت نشده';
 let iso=value.replace(' ','T');if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(iso)&&!/(Z|[+-]\d{2}:?\d{2})$/i.test(iso))iso+='Z';
 const date=new Date(iso);if(!Number.isFinite(date.getTime()))return 'زمان ثبت نشده';
 try{
  const parts=new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date);
  const p={};for(const item of parts)if(item.type!=='literal')p[item.type]=item.value;
  return `${p.year}/${p.month}/${p.day} · ${p.hour}:${p.minute}:${p.second}`;
 }catch(_){return date.toLocaleString('en-US',{timeZone:'Asia/Tehran'})}
}
function orderArtFor(item){
 const name=String(item?.product_name||'');const category=String(item?.product_category||'');
 const svc=serviceFor(category)||serviceFor(name);
 return imagePath(svc?.img||'reference/home-package-art.webp');
}
function orders3dIconMarkup(extraClass=''){
 return `<div class="nxf-orders-3d-widget ${extraClass}" aria-hidden="true"><img class="nxf-orders-3d-img" src="${imagePath('special/orders-icon-3d.webp')}" alt="" width="88" height="102" decoding="async" fetchpriority="high"></div>`;
}
function bindDiamondButtons(root=document){
 root.querySelectorAll('.nxf-diamond-btn,.nxf-orders-filters button,.nxfw-suggestions button,.nxfw-history-tabs button').forEach(btn=>{
  if(btn.dataset.diaBound)return;btn.dataset.diaBound='1';
  const setPos=e=>{const r=btn.getBoundingClientRect(),pt=e.touches?e.touches[0]:e;if(!pt||!r.width)return;btn.style.setProperty('--mx',Math.max(0,Math.min(100,((pt.clientX-r.left)/r.width)*100)).toFixed(1)+'%');btn.style.setProperty('--my',Math.max(0,Math.min(100,((pt.clientY-r.top)/r.height)*100)).toFixed(1)+'%');};
  btn.addEventListener('pointermove',setPos);
  btn.addEventListener('pointerdown',e=>{setPos(e);btn.classList.add('is-pressed')});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>btn.classList.remove('is-pressed')));
 });
}
function orderCardMarkup(o){
 const id=Number(o.id)||0,type=String(o.item_type||'order');const [label,cls]=orderStatusPresentation(o.status);
 const number=Number(o.display_number)||id;const amount=type==='ton'?`${formatNumber(o.price)} TON`:formatMoney(o.price,o.currency||'تومان');
 const date=orderDateText(o.created_at);const img=orderArtFor(o);
 const stIcon=cls==='success'?'✓':cls==='processing'?'◷':cls==='danger'?'!':'•';
 return `<article class="nxf-order-card" data-order-id="${id}" data-order-type="${escapeHtml(type)}">
  <div class="nxf-order-top">
   <div class="nxf-order-thumb"><img src="${img}" alt="" width="44" height="44" loading="lazy" decoding="async"></div>
   <div class="nxf-order-title-col">
    <strong class="nxf-order-name">${escapeHtml(o.product_name||'سفارش')}</strong>
    <div class="nxf-order-sub">${escapeHtml(date)}${o.payment_method?` · ${escapeHtml(o.payment_method)}`:''}</div>
   </div>
   <span class="nxf-order-status ${cls}">${stIcon} ${escapeHtml(label)}</span>
  </div>
  <div class="nxf-order-bottom">
   <button type="button" class="nxf-order-id-chip" data-action="orders-copy" data-copy="#${number}" title="برای کپی شناسه لمس کنید" aria-label="کپی شناسه سفارش #${number}">
    <span dir="ltr">#${formatNumber(number)}</span>
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 3.5H4a1.5 1.5 0 0 0-1.5 1.5v6.5"/></svg>
   </button>
   <div class="nxf-order-amount-pill"><small>مبلغ:</small><strong>${amount}</strong></div>
   <button type="button" class="nxf-order-detail-btn is-orders-cta" data-action="order-detail" data-id="${id}" data-type="${escapeHtml(type)}">جزئیات ${icons.chevron}</button>
  </div>
 </article>`;
}
function ordersFilterMarkup(){
 const svgs={
  all:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2" y="2" width="5" height="5" rx="1.2"/><rect x="9" y="2" width="5" height="5" rx="1.2"/><rect x="2" y="9" width="5" height="5" rx="1.2"/><rect x="9" y="9" width="5" height="5" rx="1.2"/></svg>',
  in_progress:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="8" r="5.8"/><path d="M8 4.8V8l2.2 1.4"/></svg>',
  completed:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.8"/><path d="m5.5 8.1 1.7 1.7 3.4-3.5"/></svg>',
  unconfirmed:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="8" cy="8" r="5.8"/><path d="M8 5v3.4M8 10.9h.01"/></svg>'
 };
 const items=[['all','همه'],['in_progress','در حال انجام'],['completed','تکمیل‌شده'],['unconfirmed','تأییدنشده']];
 return `<div class="nxf-orders-filters" role="tablist" aria-label="فیلتر وضعیت سفارش‌ها">${items.map(([key,label])=>`<button type="button" role="tab" aria-selected="${state.ordersFilter===key?'true':'false'}" data-action="orders-filter" data-filter="${key}" class="${state.ordersFilter===key?'active':''}"><span>${svgs[key]}</span>${label}</button>`).join('')}</div>`;
}

function adminChecklist(id){const result={};$$(`[data-admin-check][data-id="${id}"]`).forEach(el=>{result[el.dataset.adminCheck]=!!el.checked});return result}
function adminJsonValue(id,key){const el=$(`[data-admin-json="${key}"][data-id="${id}"]`);if(!el)return undefined;try{return JSON.parse(el.value||'[]')}catch(_){throw new Error(`JSON بخش ${key} معتبر نیست.`)}}

async function nxfStripWhiteBgFromFile(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('خطا در خواندن تصویر'));
  reader.onload=()=>{
   const img=new Image();
   img.onerror=()=>reject(new Error('فرمت تصویر معتبر نیست'));
   img.onload=()=>{
    const size=128;
    const c=document.createElement('canvas');c.width=size;c.height=size;
    const ctx=c.getContext('2d');
    const scale=Math.min(118/img.width,118/img.height);
    const nw=Math.max(1,Math.round(img.width*scale)),nh=Math.max(1,Math.round(img.height*scale));
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(img,Math.round((size-nw)/2),Math.round((size-nh)/2),nw,nh);
    const imd=ctx.getImageData(0,0,size,size);
    const d=imd.data;
    const isWhite=idx=>d[idx]>=238&&d[idx+1]>=238&&d[idx+2]>=238;
    const vis=new Uint8Array(size*size);
    const q=[];
    for(let x=0;x<size;x++){
     if(isWhite(x*4)){vis[x]=1;q.push(x);}
     const b=(size-1)*size+x;if(isWhite(b*4)&&!vis[b]){vis[b]=1;q.push(b);}
    }
    for(let y=0;y<size;y++){
     const l=y*size;if(isWhite(l*4)&&!vis[l]){vis[l]=1;q.push(l);}
     const r=y*size+size-1;if(isWhite(r*4)&&!vis[r]){vis[r]=1;q.push(r);}
    }
    for(let head=0;head<q.length;head++){
     const p=q[head];d[p*4+3]=0;
     const px=p%size,py=(p-px)/size;
     if(px>0){const n=p-1;if(!vis[n]&&isWhite(n*4)){vis[n]=1;q.push(n);}}
     if(px<size-1){const n=p+1;if(!vis[n]&&isWhite(n*4)){vis[n]=1;q.push(n);}}
     if(py>0){const n=p-size;if(!vis[n]&&isWhite(n*4)){vis[n]=1;q.push(n);}}
     if(py<size-1){const n=p+size;if(!vis[n]&&isWhite(n*4)){vis[n]=1;q.push(n);}}
    }
    ctx.putImageData(imd,0,0);
    resolve(c.toDataURL('image/png'));
   };
   img.src=String(reader.result||'');
  };
  reader.readAsDataURL(file);
 });
}
function nxfSmartDetectCategoryAndForm(nameText,catText){
 const s=`${nameText||''} ${catText||''}`.toLowerCase();
 if(/استارز|stars/.test(s))return {cat:'stars',unit:'per_unit',preset:'buy_stars',schema:[{key:'recipient_username',label:'آیدی تلگرام گیرنده',type:'username',required:true,placeholder:'@username'},{key:'quantity',label:'تعداد استارز',type:'number',required:true}]};
 if(/بوست|boost/.test(s))return {cat:'boost',unit:'per_unit',preset:'buy_boost',schema:[{key:'target_link',label:'لینک کانال تلگرام',type:'url',required:true,placeholder:'https://t.me/...'},{key:'quantity',label:'تعداد بوست',type:'number',required:true}]};
 if(/پرمیوم|پریمیوم|premium/.test(s))return {cat:'premium',unit:'item',preset:'activate_id',schema:[{key:'recipient_username',label:'آیدی تلگرام گیرنده',type:'username',required:true,placeholder:'@username'}]};
 if(/گیفت|gift/.test(s))return {cat:'gifts',unit:'item',preset:'send_gift',schema:[{key:'recipient_username',label:'آیدی تلگرام گیرنده',type:'username',required:true,placeholder:'@username'}]};
 if(/ویو|ممبر|ری.?اکشن|view|member|reaction/.test(s))return {cat:'services',unit:'item',preset:'channel_order',schema:[{key:'target_link',label:'لینک کانال یا پست',type:'url',required:true,placeholder:'https://t.me/...'}]};
 if(/vpn|فیلتر|وی.?پی.?ان|اشتراک/.test(s))return {cat:'vpn',unit:'item',preset:'buy_sub',schema:[{key:'email',label:'ایمیل یا آیدی تحویل',type:'text',required:false,placeholder:'اختیاری'}]};
 if(/هوش|gpt|gemini|claude|ai/.test(s))return {cat:'ai_subscriptions',unit:'item',preset:'buy_sub',schema:[{key:'email',label:'ایمیل اکانت شما',type:'text',required:true,placeholder:'name@gmail.com'}]};
 return {cat:catText||'services',unit:'item',preset:'auto',schema:[{key:'recipient_username',label:'آیدی یا اطلاعات تحویل',type:'text',required:false,placeholder:'@username یا لینک'}]};
}

async function adminSaveProduct(id){
 const g=(sel1,sel2)=>$(sel1)||$(sel2);
 const sub=g(`#nxf-adm-sub-${id}`,`[data-admin-subtitle="${id}"]`);
 const price=g(`#nxf-adm-price-${id}`,`[data-admin-price="${id}"]`);
 const desc=g(`#nxf-adm-desc-${id}`,`[data-admin-description="${id}"]`);
 const delivery=g(`#nxf-adm-deliv-${id}`,`[data-admin-delivery="${id}"]`);
 const terms=g(`#nxf-adm-terms-${id}`,`[data-admin-terms="${id}"]`);
 const cost=g(`#nxf-adm-cost-${id}`,`[data-admin-cost="${id}"]`);
 const ovr=g(`#nxf-adm-ovr-${id}`,`[data-admin-ovr="${id}"]`);
 const direct=g(`#nxf-adm-direct-${id}`,`[data-admin-direct="${id}"]`);
 const fee=g(`#nxf-adm-fee-${id}`,`[data-admin-fee="${id}"]`);
 const discChk=$(`#nxf-adm-disc-${id}`);
 const stock=$(`[data-admin-stock="${id}"]`),inventory=$(`[data-admin-inventory="${id}"]`);
 const body={subtitle:sub?.value||'',description:desc?.value||'',delivery_notes:delivery?.value||'',terms_text:terms?.value||''};
 if(price&&price.value.trim()!==''&&!price.readOnly)body.price=Number(walletDigits(price.value));
 if(cost)body.purchase_cost_toman=cost.value.trim()===''?'':Number(walletDigits(cost.value));
 if(ovr)body.loyalty_cost_override_toman=ovr.value.trim()===''?'':Number(walletDigits(ovr.value));
 if(direct&&direct.value.trim()!=='')body.direct_cost_toman=Number(walletDigits(direct.value));
 if(fee&&fee.value.trim()!=='')body.supplier_fee_toman=Number(walletDigits(fee.value));
 if(discChk)body.discount_enabled=!!discChk.checked;
 const pMode=$(`#nxf-adm-pmode-${id}`),cUsd=$(`#nxf-adm-usd-${id}`),pPct=$(`#nxf-adm-pct-${id}`),pUnit=$(`#nxf-adm-punit-${id}`),cIcon=$(`#nxf-adm-icon-${id}`),bPreset=$(`#nxf-adm-bpreset-${id}`);
 if(pMode)body.pricing_mode=pMode.value||'toman';
 if(cUsd)body.cost_usd=walletDigits(cUsd.value||'').replace('.','.');
 if(pPct&&pPct.value.trim()!=='')body.profit_percent=Number(walletDigits(pPct.value).replace('.','.'))||0;
 if(pUnit)body.pricing_unit=pUnit.value||'item';
 if(cIcon&&cIcon.value.trim()!=='')body.custom_icon_data=cIcon.value.trim();
 if(bPreset)body.button_preset=bPreset.value||'auto';
 if(stock&&stock.value.trim()!=='')body.stock_quantity=Number(walletDigits(stock.value));
 if(inventory)body.inventory_enabled=!!inventory.checked;
 try{await api(`/api/miniapp/admin/products/${id}`,{method:'PATCH',body});showToast('تنظیمات و سود محصول ذخیره شد.');await renderAdminHub('catalog')}catch(e){showToast(e.message||'ذخیره محصول انجام نشد.')}
}
async function adminMarkProductReady(id){
 try{
  const checks=adminChecklist(id);
  await api(`/api/miniapp/admin/products/${id}`,{method:'PATCH',body:{activation_checklist:checks,activation_status:'ready'}});
  showToast('آماده‌سازی تجاری محصول تأیید شد.');await renderAdminCatalog();
 }catch(e){showToast(e.message||'محصول هنوز شرایط آماده‌سازی را ندارد.')}
}
async function adminToggleProduct(id,active){
 try{
  if(!active) await api(`/api/miniapp/admin/products/${id}`,{method:'PATCH',body:{active:true}});
  else await api(`/api/miniapp/admin/products/${id}`,{method:'PATCH',body:{active:false}});
  showToast(active?'محصول غیرفعال شد.':'محصول فعال شد.');await renderAdminCatalog();
 }catch(e){showToast(e.message||'تغییر وضعیت محصول انجام نشد.')}
}

async function renderOrders(){
 const token=++state.ordersToken;const query=state.ordersSearch||'';const filter=state.ordersFilter||'all';const page=state.ordersPage||1;const view=$('#view');if(!view)return;
 if(!$('.nxf-orders-root',view))view.innerHTML=`<section class="nxf-page nxf-orders-page nxf-orders-root"><div class="nxf-orders-hero"><div class="nxf-orders-hero-copy"><span>پنل مدیریت سفارش‌ها</span><h1>سفارش‌های من</h1><p>مدیریت سریع و آسان سفارش‌های شما</p></div><div class="nxf-orders-crest">${orders3dIconMarkup()}</div></div>${ordersFilterMarkup()}<div class="nxf-orders-search"><span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg></span><input type="search" data-orders-search value="${escapeHtml(query)}" placeholder="جست‌وجو با شناسه، کد یا نام خدمت" aria-label="جست‌وجوی سفارش"><button type="button" data-action="orders-search">جست‌وجو</button></div><div class="nxf-orders-summary" data-orders-summary></div><div class="nxf-orders-list" data-orders-list><div class="nxf-orders-skeleton"><i></i><i></i></div></div><div class="nxf-orders-pagination" data-orders-pagination></div></section>`;
 const list=$('[data-orders-list]',view),summary=$('[data-orders-summary]',view),pagination=$('[data-orders-pagination]',view);
 if(!list)return;
 list.innerHTML=`<div class="nxf-orders-skeleton"><i></i><i></i></div>`;
 try{
  const d=await api(`/api/miniapp/orders?page=${page}&category=${encodeURIComponent(filter)}&q=${encodeURIComponent(query)}`);
  if(token!==state.ordersToken||state.page!=='orders')return;
  const items=Array.isArray(d.orders)?d.orders:[];const pg=d.pagination||{};state.ordersPages=Math.max(1,Number(pg.pages)||1);state.ordersTotal=Math.max(0,Number(pg.total)||0);state.ordersPage=Math.max(1,Number(pg.page)||page);
  const filterBox=$('.nxf-orders-filters',view);if(filterBox)filterBox.outerHTML=ordersFilterMarkup();
  if(summary)summary.innerHTML=`<span>سفارش‌های ثبت‌شده</span><b>${formatNumber(state.ordersTotal)}</b><small>${filter==='all'?'جدیدترین سفارش‌ها در ابتدای فهرست قرار دارند.':'فهرست بر اساس وضعیت انتخاب‌شده فیلتر شده است.'}</small>`;
  const rootEl=$('.nxf-orders-root',view);
  const trulyEmpty=!items.length&&filter==='all'&&!query;
  if(rootEl)rootEl.classList.toggle('is-truly-empty',trulyEmpty);
  if(items.length)list.innerHTML=items.map(orderCardMarkup).join('');
  else if(trulyEmpty)list.innerHTML=`<div class="nxf-orders-empty"><div class="nxf-orders-empty-badge" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2-3 2V5a2 2 0 0 1 2-2z"/><path d="M9.5 8.5h5M9.5 12h5M9.5 15.5h3"/></svg></div><b>هنوز سفارشی ثبت نکرده‌اید</b><small>پس از ثبت اولین سفارش، وضعیت و جزئیات آن همین‌جا نمایش داده می‌شود.</small><button type="button" class="nxf-diamond-btn" data-action="nav" data-page="home"><span class="nxf-diamond-facet-top" aria-hidden="true"></span><span class="nxf-diamond-label">مشاهده سرویس‌ها</span></button></div>`;
  else list.innerHTML=`<div class="nxf-orders-empty is-filtered-empty"><b>${query?'سفارشی با این مشخصات پیدا نشد':'در این وضعیت سفارشی وجود ندارد'}</b><small>${query?'عبارت جست‌وجو را تغییر دهید یا فیلتر را بازنشانی کنید.':'برای دیدن بقیه سفارش‌ها، فیلتر «همه» را انتخاب کنید.'}</small><button type="button" class="nxf-diamond-btn" data-action="orders-filter" data-filter="all"><span class="nxf-diamond-facet-top" aria-hidden="true"></span><span class="nxf-diamond-label">نمایش همه سفارش‌ها</span></button></div>`;
  if(pagination)pagination.innerHTML=state.ordersPages>1?`<button type="button" data-action="orders-page" data-page="${Math.max(1,state.ordersPage-1)}" ${state.ordersPage<=1?'disabled':''}>قبلی</button><span>صفحه ${formatNumber(state.ordersPage)} از ${formatNumber(state.ordersPages)}</span><button type="button" data-action="orders-page" data-page="${Math.min(state.ordersPages,state.ordersPage+1)}" ${state.ordersPage>=state.ordersPages?'disabled':''}>بعدی</button>`:'';
  bindDiamondButtons(view);
 }catch(error){if(token!==state.ordersToken)return;list.innerHTML=`<div class="nxf-orders-error"><b>دریافت سفارش‌ها انجام نشد</b><span>${escapeHtml(error.message||'خطای ارتباط با سرور')}</span><button type="button" data-action="orders-retry">تلاش دوباره</button></div>`;if(summary)summary.textContent='';if(pagination)pagination.textContent=''}
}
function renderOrderDetailMarkup(order){
 const [label,cls]=orderStatusPresentation(order.status);
 const number=Number(order.display_number)||Number(order.id)||0;
 const trackingCode=String(order.tracking_code||order.order_code||('NXF-'+number)).trim();
 const amount=order.item_type==='ton'?`${formatNumber(order.amount_ton||order.price)} TON`:formatMoney(order.price,order.currency||'تومان');
 const img=orderArtFor(order);
 const rows=[
  ['تاریخ ثبت',orderDateText(order.created_at)],
  ['روش پرداخت',order.payment_method||'کیف پول نکس‌فای'],
  ['گیرنده / مقصد',order.recipient_username?('@'+String(order.recipient_username).replace(/^@/,'')):(order.target||'')],
  ['نسبت گیرنده',order.recipient_relation||''],
  ['روش تحویل',order.delivery_mode||'تحویل خودکار'],
  ['آدرس کیف پول',order.wallet_address||''],
  ['توضیحات',order.order_details||order.notes||'']
 ];
 const history=Array.isArray(order.status_history)?order.status_history:[];
 return `<div class="nxf-od-wrap">
  <div class="nxf-od-head">
   <div class="nxf-od-thumb"><img src="${img}" alt="" width="44" height="44" decoding="async"></div>
   <div class="nxf-od-title-col">
    <span class="nxf-od-kicker">رسید رسمی سفارش</span>
    <h2 class="nxf-order-detail-title">${escapeHtml(order.product_name||'سفارش')}</h2>
   </div>
   <span class="nxf-order-status ${cls}">${escapeHtml(label)}</span>
  </div>
  <div class="nxf-od-summary-card">
   <div class="nxf-od-amount-row">
    <small>مبلغ پرداختی</small>
    <strong>${amount}</strong>
   </div>
   <div class="nxf-od-codes">
    <button type="button" class="nxf-od-code-pill" data-action="orders-copy" data-copy="#${number}" title="کپی شناسه">
     <small>شناسه سفارش</small>
     <b dir="ltr">#${formatNumber(number)}</b>
    </button>
    <button type="button" class="nxf-od-code-pill is-track" data-action="orders-copy" data-copy="${escapeHtml(trackingCode)}" title="کپی کد پیگیری">
     <small>کد پیگیری</small>
     <b dir="ltr">${escapeHtml(trackingCode)}</b>
    </button>
   </div>
  </div>
  <div class="nxf-od-rows">${rows.filter(x=>String(x[1]||'').trim()).map(([k,v])=>`<div class="nxf-od-row"><span>${escapeHtml(k)}</span><b>${escapeHtml(v)}</b></div>`).join('')}</div>
  ${history.length?`<div class="nxf-od-timeline"><h3>سوابق وضعیت</h3><div class="nxf-od-steps">${history.map(h=>`<div class="nxf-od-step"><i></i><div><b>${escapeHtml(h.title||h.status||'به‌روزرسانی')}</b><small>${escapeHtml(orderDateText(h.created_at||h.time||''))}</small></div></div>`).join('')}</div></div>`:''}
  <div class="nxf-od-actions">
   <button type="button" class="nxf-od-support-btn" data-action="nav" data-page="support">پشتیبانی سفارش</button>
   <button type="button" class="nxf-od-close-btn" data-action="order-detail-close">بستن</button>
  </div>
 </div>`;
}
async function openOrderDetail(id,type){
 const root=$('.nxf-orders-root');if(!root||!id)return;
 const token=++state.ordersDetailToken;$('.nxf-order-modal',root)?.remove();
 const modal=document.createElement('div');modal.className='nxf-order-modal';modal.innerHTML=`<div class="nxf-order-modal-backdrop" data-action="order-detail-close"></div><section class="nxf-order-sheet" role="dialog" aria-modal="true" aria-label="جزئیات سفارش"><button type="button" class="nxf-order-sheet-close" data-action="order-detail-close" aria-label="بستن">×</button><div class="nxf-order-sheet-body"><div class="nxf-orders-skeleton"><i></i></div></div></section>`;root.appendChild(modal);
 try{const suffix=type==='ton'?'?type=ton':'';const data=await api(`/api/miniapp/orders/${encodeURIComponent(id)}${suffix}`);if(token!==state.ordersDetailToken||!modal.isConnected)return;const body=$('.nxf-order-sheet-body',modal);if(body)body.innerHTML=renderOrderDetailMarkup(data.order||{});}
 catch(error){if(token!==state.ordersDetailToken||!modal.isConnected)return;const body=$('.nxf-order-sheet-body',modal);if(body)body.innerHTML=`<div class="nxf-orders-error"><b>جزئیات سفارش دریافت نشد</b><span>${escapeHtml(error.message||'خطای ارتباط با سرور')}</span><button type="button" data-action="order-detail-retry" data-id="${Number(id)}" data-type="${escapeHtml(type)}">تلاش دوباره</button></div>`}
}
function walletMoney(value,currency='تومان'){return `${formatNumber(Math.max(0,Number(value)||0))} ${currency}`}
function walletDateText(value){if(!value)return '';const date=new Date(value);if(!Number.isFinite(date.getTime()))return String(value);try{return new Intl.DateTimeFormat('en-US',{dateStyle:'short',timeStyle:'short'}).format(date)}catch(_){return date.toLocaleString('en-US')}}
function walletDigits(value){return String(value??'').replace(/[\u06F0-\u06F9]/g,ch=>String(ch.charCodeAt(0)-0x06F0)).replace(/[\u0660-\u0669]/g,ch=>String(ch.charCodeAt(0)-0x0660)).replace(/[\u066B]/g,'.').replace(/[\u066C\u060C,\s]/g,'')}
function walletMethodMeta(method,data){const methods=data?.payment_methods||{};const item=methods[method]||{};const labels={card_to_card:['کارت به کارت','واریز مستقیم و ارسال رسید','کارت مقصد و رسید'],online:['پرداخت آنلاین','پرداخت از طریق درگاه بانکی','درگاه بانکی'],ton:['پرداخت با TON','پرداخت با شبکه TON','شبکه TON'],gift:['پرداخت هدیه','اعتبار هدیه کیف پول','هدیه']};const [title,sub,short]=labels[method]||['روش پرداخت','', ''];return {title,sub,short,enabled:!!item.enabled,reason:String(item.reason||'این روش پرداخت در حال حاضر فعال نیست.')}}
function walletMethodIcon(method){
 const map={card_to_card:'card-to-card.webp',online:'online.webp',ton:'ton.webp',gift:'gift.webp'};
 return `<img class="nxfw-step-method-img" src="${imagePath('special/wallet/'+(map[method]||'card-to-card.webp'))}" width="32" height="32" alt="" decoding="async">`;
}
function walletStatusLabel(status){const s=String(status||'').toUpperCase();return ({CREATING:'در حال ایجاد',PENDING:'در انتظار پرداخت',VERIFYING:'در حال تأیید',WAITING_RECEIPT:'در انتظار ارسال رسید',REVIEW:'در انتظار بررسی',NEEDS_INFORMATION:'نیازمند اطلاعات',APPEALED:'در حال پیگیری',DELAYED:'با تأخیر',PAID:'موفق و تأییدشده',CREDITED:'شارژ شد',REJECTED:'ردشده',FAILED:'ناموفق',EXPIRED:'منقضی‌شده',CANCELED:'لغوشده',CANCELLED:'لغوشده',UNKNOWN:'نامشخص'})[s]||'در حال بررسی'}
async function loadWalletData(force=false){if(force){state.walletData=null;state.walletDataPromise=null}if(state.walletData)return state.walletData;if(!state.walletDataPromise){state.walletDataPromise=api('/api/miniapp/wallet').then(d=>{state.walletData=d;return d}).catch(e=>{state.walletDataPromise=null;throw e})}try{return await state.walletDataPromise}finally{state.walletDataPromise=null}}
function walletSetStep(step,{push=true}={}){state.walletStep=step;const params=new URLSearchParams(location.search);params.set('wallet_step',step);if(state.walletMethod)params.set('wallet_method',state.walletMethod);else params.delete('wallet_method');const url='/miniapp/wallet'+(params.toString()?'?'+params.toString():'');if(push){try{history.pushState({page:'wallet',walletStep:step,walletMethod:state.walletMethod},'',url)}catch(_){}}renderWallet()}
function walletHeader(title,sub=''){return `<div class="nxfw-head"><button type="button" class="nxfw-back" data-action="wallet-back" aria-label="بازگشت">${icons.back}</button><div><h1>${escapeHtml(title)}</h1>${sub?`<small>${escapeHtml(sub)}</small>`:''}</div><span class="nxfw-head-mark"><img src="${imagePath('special/wallet/wallet-hero.webp')}" width="42" height="42" alt="" decoding="async"></span></div>`}
function walletMethodArtwork(method){
 if(method==='card_to_card')return `<img class="nxfw-icon-3d" src="${imagePath('special/wallet/card-to-card.webp')}" width="54" height="54" alt="کارت به کارت" loading="eager" decoding="async">`;
 if(method==='online')return `<img class="nxfw-icon-3d" src="${imagePath('special/wallet/online.webp')}" width="54" height="54" alt="پرداخت آنلاین" loading="eager" decoding="async">`;
 if(method==='ton')return `<img class="nxfw-icon-3d" src="${imagePath('special/wallet/ton.webp')}" width="54" height="54" alt="پرداخت با TON" loading="eager" decoding="async">`;
 return `<img class="nxfw-icon-3d" src="${imagePath('special/wallet/gift.webp')}" width="54" height="54" alt="کارت هدیه" loading="eager" decoding="async">`;
}
function walletBenefitIcon(kind){
 if(kind==='support')return `<img class="nxfw-icon-sm" src="${imagePath('special/wallet/support.webp')}" width="34" height="34" alt="پشتیبانی 24/7" loading="eager" decoding="async">`;
 if(kind==='bolt')return `<img class="nxfw-icon-sm" src="${imagePath('special/wallet/fast.webp')}" width="34" height="34" alt="پرداخت سریع" loading="eager" decoding="async">`;
 return `<img class="nxfw-icon-sm" src="${imagePath('special/wallet/secure.webp')}" width="34" height="34" alt="پرداخت امن" loading="eager" decoding="async">`;
}
function walletMethodCard(method,data){
 const meta=walletMethodMeta(method,data),selected=state.walletMethod===method;
 return `<button type="button" class="nxfw-method ${selected?'is-selected':''} ${meta.enabled?'':'is-disabled'}" data-action="wallet-method" data-method="${method}" aria-pressed="${selected?'true':'false'}" aria-disabled="${meta.enabled?'false':'true'}"><span class="nxfw-method-art nxfw-art-${method}">${walletMethodArtwork(method)}</span><span class="nxfw-method-copy"><strong>${meta.title}</strong><small>${meta.sub}</small>${meta.enabled?'':'<em>فعلاً غیرفعال</em>'}</span><span class="nxfw-method-check">${selected?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.2 4.2L19 6.8"/></svg>':icons.chevron}</span></button>`;
}
function walletHomeMarkup(d){
 const balance=Number(d.balance)||0,canContinue=!!(state.walletMethod&&walletMethodMeta(state.walletMethod,d).enabled);
 const counts=state.walletHomeRequests||{},count=(keys)=>keys.reduce((sum,key)=>sum+(Number(counts[key])||0),0);
 const pending=count(['CREATING','PENDING','VERIFYING','WAITING_RECEIPT','REVIEW','DELAYED','NEEDS_INFORMATION','APPEALED']);
 const approved=count(['PAID']);
 const rejected=count(['REJECTED','FAILED','EXPIRED','CANCELED','CANCELLED']);
 return `<section class="nxf-page nxfw-page nxfw-home-page"><section class="nxfw-hero" style="background-image:linear-gradient(110deg,rgba(5,16,13,0.48),rgba(5,16,13,0.12)),url('${imagePath('special/wallet/wallet-hero-bg.webp')}');"><div class="nxfw-hero-copy"><span class="nxfw-eyebrow">موجودی کیف پول شما</span><div class="nxfw-bal-row"><strong class="nxfw-balance">${formatNumber(balance)}</strong><span class="nxfw-currency">تومان</span></div></div><div class="nxfw-hero-art-box" aria-hidden="true"><img class="nxfw-hero-art" src="${imagePath('special/wallet/wallet-hero.webp')}" width="96" height="96" alt="کیف پول اختصاصی NEXFAI" loading="eager" decoding="async"></div></section><button type="button" class="nxfw-track-compact" data-action="wallet-history" data-type="requests"><span class="nxfw-track-icon"><div class="nxfw-track-wrap"><img class="nxfw-icon-sm nxfw-anim-gem" src="${imagePath('special/wallet/tracking.webp')}" alt="" loading="eager" decoding="async"><span class="nxfw-track-scan"></span></div></span><span class="nxfw-track-copy"><strong>پیگیری تراکنش‌ها</strong><small>جزئیات و وضعیت درخواست‌های پرداخت</small><span class="nxfw-track-counts"><i class="pending">${formatNumber(pending)} در انتظار</i><i class="approved">${formatNumber(approved)} تأییدشده</i><i class="rejected">${formatNumber(rejected)} ردشده</i></span></span><span class="nxfw-track-arrow">${icons.chevron}</span></button><section class="nxfw-section nxfw-method-section"><div class="nxfw-section-heading"><h2>انتخاب روش پرداخت</h2><span>روش موردنظر را انتخاب کنید</span></div><div class="nxfw-method-grid">${walletMethodCard('online',d)}${walletMethodCard('card_to_card',d)}${walletMethodCard('gift',d)}${walletMethodCard('ton',d)}</div></section><button type="button" class="nxfw-primary nxf-diamond-btn" data-action="wallet-next" ${canContinue?'':'disabled'}><span class="nxf-diamond-facet-top" aria-hidden="true"></span><span class="nxf-diamond-label">ادامه و پرداخت ←</span></button><div class="nxfw-benefits"><div><b>${walletBenefitIcon('support')}</b><strong>پشتیبانی 24/7</strong><small>همراهی در صورت نیاز</small></div><div><b>${walletBenefitIcon('bolt')}</b><strong>پرداخت سریع</strong><small>ثبت درخواست آسان</small></div><div><b>${walletBenefitIcon('shield')}</b><strong>پرداخت امن</strong><small>بررسی سمت سرور</small></div></div></section>`;
}

function walletCineHourglassSvg(){
  return `<span class="nxfw-cine-ico-box" aria-hidden="true"><svg class="nxfw-cine-hg-svg" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="nxfHgGold" x1="0" y1="0" x2="24" y2="24"><stop offset="0%" stop-color="#FFE49E"/><stop offset="55%" stop-color="#D99B26"/><stop offset="100%" stop-color="#8C580A"/></linearGradient><linearGradient id="nxfHgPurp" x1="0" y1="0" x2="24" y2="24"><stop offset="0%" stop-color="#B13CE8"/><stop offset="100%" stop-color="#5B0C84"/></linearGradient></defs><path d="M6 3H18M6 21H18" stroke="url(#nxfHgGold)" stroke-width="2.2" stroke-linecap="round"/><path d="M7.5 3.5V7C7.5 9.6 10.5 11.2 12 12C13.5 11.2 16.5 9.6 16.5 7V3.5H7.5Z" fill="rgba(249,233,194,0.35)" stroke="url(#nxfHgGold)" stroke-width="1.5"/><path d="M7.5 20.5V17C7.5 14.4 10.5 12.8 12 12C13.5 12.8 16.5 14.4 16.5 17V20.5H7.5Z" fill="rgba(249,233,194,0.35)" stroke="url(#nxfHgGold)" stroke-width="1.5"/><path class="nxfw-hg-top" d="M8.8 5.2H15.2C15.2 7.8 13.4 9.7 12 10.7C10.6 9.7 8.8 7.8 8.8 5.2Z" fill="url(#nxfHgPurp)"/><path class="nxfw-hg-bot" d="M8.6 19.3H15.4C15.1 17 13.4 15.6 12 14.8C10.6 15.6 8.9 17 8.6 19.3Z" fill="url(#nxfHgGold)"/><line class="nxfw-hg-stream" x1="12" y1="11.6" x2="12" y2="18.2" stroke="#D99B26" stroke-width="1.5" stroke-linecap="round"/></svg></span>`;
}
function walletCineWarningSvg(){
  return `<span class="nxfw-cine-warn-box" aria-hidden="true"><span class="nxfw-cine-warn-ring"></span><svg class="nxfw-cine-warn-svg" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="nxfWarnTri" x1="12" y1="2" x2="12" y2="21" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFE08A"/><stop offset="50%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#DC2626"/></linearGradient></defs><path d="M10.4 3.7C11.1 2.4 12.9 2.4 13.6 3.7L21.1 17.5C21.8 18.8 20.9 20.4 19.5 20.4H4.5C3.1 20.4 2.2 18.8 2.9 17.5L10.4 3.7Z" fill="url(#nxfWarnTri)" stroke="#FFF8DC" stroke-width="1.3"/><path d="M12 8.4V13.4" stroke="#FFFDF7" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.25" fill="#FFFDF7"/></svg></span>`;
}

function walletAmountMarkup(d){
 const method=state.walletMethod||'card_to_card',meta=walletMethodMeta(method,d),limits=d.limits||{},isTon=method==='ton';
 const minimum=isTon?(Number(d.limits?.minimum_topup_ton)||0):(Number(limits.minimum_topup)||10000);
 const maximum=isTon?(Number(d.limits?.maximum_topup_ton)||0):(Number(limits.maximum_topup)||0);
 const currency=isTon?'TON':'تومان';
 const suggestions=isTon?(Array.isArray(d.suggested_amounts_ton)?d.suggested_amounts_ton:[]):(Array.isArray(d.suggested_amounts_toman)&&d.suggested_amounts_toman.length?d.suggested_amounts_toman:[200000,500000,1000000,2000000]);
 const unsupported=!meta.enabled;
 const rawDigits=walletDigits(state.walletAmount||'');
 const numVal=Number(rawDigits)||0;
 const valid=isTon?(numVal>=minimum):((minimum<=0||numVal>=minimum)&&(maximum<=0||numVal<=maximum));
 const keys=[{k:'1',l:'1'},{k:'2',l:'2'},{k:'3',l:'3'},{k:'4',l:'4'},{k:'5',l:'5'},{k:'6',l:'6'},{k:'7',l:'7'},{k:'8',l:'8'},{k:'9',l:'9'},{k:'000',l:'000',c:'is-fn'},{k:'0',l:'0'},{k:'del',l:'⌫',c:'is-del'}];
 return `<section class="nxf-page nxfw-page">${walletHeader('مبلغ شارژ',meta.title)}<div class="nxfw-step-card"><span class="nxfw-step-icon">${walletMethodIcon(method)}</span><div><b>${meta.title}</b><small>${meta.enabled?'مبلغ دلخواه را با کیبورد الماسی یا گزینه‌های سریع وارد کنید.':meta.reason}</small></div><span class="nxfw-method-status ${meta.enabled?'active':'inactive'}">${meta.enabled?'فعال':'غیرفعال'}</span></div><section class="nxfw-amount-panel"><div class="nxfw-amt-head-row"><label for="nxfw-amount-input">${isTon?'مقدار پرداخت':'مبلغ شارژ'} (${currency})</label>${!isTon?`<button type="button" class="nxfw-clear-btn" data-action="wallet-amt-clear">پاک کردن</button>`:''}</div><input dir="ltr" lang="en" data-en-digits="1" id="nxfw-amount-input" inputmode="${isTon?'decimal':'none'}" ${isTon?'':'readonly'} type="${isTon?'text':'hidden'}" ${isTon?'inputmode="decimal" autocomplete="off" placeholder="مقدار TON را وارد کنید"':''} value="${state.walletAmount?escapeHtml(rawDigits):''}" data-wallet-amount>${!isTon?`<div class="nxfw-amt-display" aria-live="polite"><div class="nxfw-amt-val"><span>${formatNumber(numVal)}</span><span class="nxfw-amt-cursor"></span></div><span class="nxfw-amt-curr">${currency}</span></div><div class="nxfw-amt-meta"><span>معادل: <b>${formatNumber(numVal*10)} ریال</b></span><span class="nxfw-amt-valid ${valid?'ok':'bad'}">${valid?'✓ مبلغ معتبر':`حداقل ${walletMoney(minimum)}`}</span></div>`:`<div class="nxfw-amount-range">${minimum>0&&maximum>0?`حداقل ${formatNumber(minimum)} TON · حداکثر ${formatNumber(maximum)} TON`:'مبالغ پیشنهادی TON پس از فعال‌شدن نرخ و محدودیت معتبر سرور نمایش داده می‌شوند.'}</div>`}${suggestions.length?`<div class="nxfw-suggestions">${suggestions.map(v=>`<button type="button" data-action="wallet-amount-preset" data-amount="${Number(v)||0}" class="nxf-dia-pill ${Number(state.walletAmount)===Number(v)?'selected':''}"><span>${formatNumber(v)}${isTon?' TON':' تومان'}</span></button>`).join('')}</div>`:''}${!isTon?`<div class="nxfw-keypad" role="group" aria-label="کیبورد عددی لوکس">${keys.map(x=>`<button type="button" class="nxfw-key ${x.c||''}" data-action="wallet-key" data-k="${x.k}">${x.l}</button>`).join('')}</div>`:''}</section>${unsupported?`<div class="nxfw-disabled-note"><b>این روش هنوز فعال نشده است.</b><span>${escapeHtml(meta.reason)}</span><small>${isTon?'صفحه انتخاب مقدار TON آماده است؛ پس از اتصال نرخ معتبر و تأیید شبکه، مسیر پرداخت فعال می‌شود.':'صفحه انتخاب مبلغ آماده است؛ پس از فعال‌شدن زیرساخت پرداخت، ادامه این مسیر نیز فعال می‌شود.'}</small></div>`:''}<button type="button" class="nxfw-primary nxf-diamond-btn" data-action="wallet-amount-continue" ${unsupported||state.walletBusy?'disabled':''}><span class="nxf-diamond-facet-top" aria-hidden="true"></span><span class="nxf-diamond-label">${method==='card_to_card'?'ایجاد درخواست و ادامه':'ادامه'} ←</span></button><button type="button" class="nxfw-secondary" data-action="wallet-back">بازگشت به روش‌های پرداخت</button></section>`
}
function walletExpiryText(value){const time=Date.parse(String(value||''));if(!Number.isFinite(time))return 'طبق زمان ثبت درخواست';const remaining=time-Date.now();if(remaining<=0)return 'مهلت پرداخت پایان یافته';const minutes=Math.max(1,Math.ceil(remaining/60000));return `${formatNumber(minutes)} دقیقه باقی‌مانده`}
function walletCardPretty(value){const digits=String(value||'').replace(/\D/g,'');return digits.length===16?digits.match(/.{1,4}/g).join(' '):String(value||'')}
function walletCopyIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>'}
function walletCardPaymentMarkup(d){
 const top=state.walletTopup||{},dest=top.destination||{},req=top.topup||top,amount=Number(req.amount_toman)||Number(state.walletAmount)||0,expires=String(req.expires_at||''),card=String(dest.card_number||''),owner=String(dest.card_owner||'');
 return `<section class="nxf-page nxfw-page nxfw-card-page">${walletHeader('پرداخت کارت‌به‌کارت','اطلاعات مقصد و ارسال رسید')}<div class="nxfw-bank-card nxfw-bank-card-lux" style="background-image:url('${imagePath('special/wallet/bank-card-bg.webp')}')"><div class="nxfw-n-glint" aria-hidden="true"><svg class="nxfw-n-glint-flare" viewBox="0 0 24 24" fill="none"><path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="rgba(255,246,204,0.72)"/></svg></div><div class="nxfw-card-bank-tag" dir="ltr">NEXFAI</div><div class="nxfw-card-num-slim"><strong dir="ltr">${escapeHtml(walletCardPretty(card)||'اطلاعات کارت دریافت نشد')}</strong><button type="button" class="nxfw-copy-slim" data-action="wallet-copy" data-copy="${escapeHtml(card)}">کپی کارت</button></div><div class="nxfw-card-foot-row"><span class="nxfw-card-owner-bold">به نام: <b>${escapeHtml(owner||'—')}</b></span></div></div><div class="nxfw-pay-amounts"><div><small>مبلغ به ریال (قابل کپی)</small><b>${walletMoney(amount*10,'ریال')}</b><button type="button" data-action="wallet-copy" data-copy="${amount*10}">${walletCopyIcon()} کپی مبلغ</button></div><div><small>مبلغ به تومان (تخمینی)</small><b>${walletMoney(amount)}</b></div></div><div class="nxfw-expiry"><div class="nxfw-expiry-left">${walletCineHourglassSvg()}<span>مهلت پرداخت:</span></div><b>${escapeHtml(walletExpiryText(expires))}</b></div><div class="nxfw-warning">${walletCineWarningSvg()}<div><b>توجه مهم</b><span>مبلغ را دقیقاً به شماره کارت بالا واریز کنید. پس از پرداخت، تصویر رسید را بارگذاری کنید. ارسال رسید به‌تنهایی به معنی شارژ کیف پول نیست.</span></div></div><section class="nxfw-upload"><input type="file" id="nxfw-receipt-file" accept="image/jpeg,image/png,image/webp" hidden><label for="nxfw-receipt-file" class="nxfw-upload-label"><span class="nxfw-upload-icon">${walletBenefitIcon('bolt')}</span><b>بارگذاری رسید پرداخت</b><small>تصویر رسید را انتخاب کنید · JPG، PNG یا WebP · حداکثر 10 مگابایت</small></label><div class="nxfw-file-preview" id="nxfw-file-preview">${state.walletReceiptFile?`${state.walletReceiptPreviewUrl?`<img src="${state.walletReceiptPreviewUrl}" alt="پیش‌نمایش رسید">`:''}<span>${escapeHtml(state.walletReceiptFile.name)}</span><button type="button" data-action="wallet-receipt-remove">حذف تصویر</button>`:''}</div><label class="nxfw-optional-field">کد پیگیری بانکی (اختیاری)<input id="nxfw-payer-reference" type="text" maxlength="100" placeholder="کد مرجع یا پیگیری"></label><label class="nxfw-optional-field">چهار رقم آخر کارت مبدأ (اختیاری)<input dir="ltr" lang="en" data-en-digits="1" id="nxfw-payer-last4" type="text" inputmode="numeric" maxlength="4" placeholder="عدد وارد کنید"></label></section><button type="button" class="nxfw-primary nxfw-submit-receipt nxf-diamond-btn" data-action="wallet-receipt-submit" ${state.walletReceiptFile&&!state.walletBusy?'':'disabled'}><span class="nxf-diamond-facet-top" aria-hidden="true"></span><span class="nxf-diamond-label">${state.walletBusy?'در حال ارسال…':'ارسال رسید برای بررسی'}</span></button><p class="nxfw-security-note">پس از ارسال، درخواست در انتظار بررسی مدیر قرار می‌گیرد. موجودی فقط پس از تأیید نهایی شارژ می‌شود.</p></section>`;
}
function walletSubmittedMarkup(){const top=state.walletTopup?.topup||{},result=state.walletReceiptResult||{},code=result.public_code||top.public_code||top.id||'—',amount=Number(top.amount_toman)||Number(state.walletAmount)||0;return `<section class="nxf-page nxfw-page">${walletHeader('رسید دریافت شد','درخواست شما ثبت شده است')}<div class="nxfw-success-card"><div class="nxfw-success-crest-lg">${walletBenefitIcon('shield')}</div><h2>رسید با موفقیت ارسال شد</h2><p>درخواست شارژ شما برای بررسی ثبت شد. تا زمان تأیید، موجودی کیف پول تغییر نمی‌کند.</p><div class="nxfw-code-plaque"><small>کد پیگیری</small><div class="nxfw-code-copy"><b dir="ltr">${escapeHtml(code)}</b><button type="button" class="nxfw-copy-mini" data-action="wallet-copy" data-copy="${escapeHtml(code)}">کپی</button></div></div>${amount>0?`<div class="nxfw-code-plaque"><small>مبلغ درخواستی</small><b>${walletMoney(amount)}</b></div>`:''}<div class="nxfw-code-plaque"><small>وضعیت فعلی</small><span class="nxfw-status-pill pending">در انتظار بررسی مدیر</span></div></div><button type="button" class="nxfw-primary nxf-diamond-btn" data-action="wallet-finish"><span class="nxf-diamond-facet-top" aria-hidden="true"></span><span class="nxf-diamond-label">بازگشت به کیف پول</span></button></section>`}
async function createWalletCardTopup(){const d=await loadWalletData();const amount=Number(walletDigits(state.walletAmount));const min=Number(d.limits?.minimum_topup)||10000,max=Number(d.limits?.maximum_topup)||0;if(!Number.isSafeInteger(amount)||amount<min||(max>0&&amount>max)){showToast(max>0?`مبلغ باید بین ${formatNumber(min)} تا ${formatNumber(max)} تومان باشد.`:`حداقل مبلغ شارژ ${formatNumber(min)} تومان است.`);return}const pm=d.payment_methods?.card_to_card;if(!pm?.enabled){showToast(pm?.reason||'کارت مقصد در تنظیمات سرور فعال نیست.');return}if(state.walletBusy)return;state.walletBusy=true;renderWallet();try{const requestKey=state.walletRequestKey||(state.walletRequestKey=(window.crypto?.randomUUID?.()||('w'+Date.now().toString(36)+Math.random().toString(36).slice(2,14))).replace(/[^A-Za-z0-9_-]/g,'').slice(0,64));const result=await api('/api/miniapp/wallet/manual-topups',{method:'POST',body:{amount_toman:amount,client_request_id:requestKey,expected_card_number:d.destination?.card_number||'',expected_card_owner:d.destination?.card_owner||''}});state.walletTopup=result;state.walletBusy=false;state.walletReceiptFile=null;state.walletReceiptResult=null;state.walletStep='card';walletSetStep('card');}catch(e){state.walletBusy=false;showToast(e.message||'ایجاد درخواست شارژ ناموفق بود.');renderWallet()}}
async function submitWalletReceipt(){if(state.walletBusy)return;const file=state.walletReceiptFile,top=state.walletTopup?.topup||{};if(!file||!top.id){showToast('ابتدا تصویر رسید را انتخاب کنید.');return}if(!/^image\/(jpeg|png|webp)$/i.test(file.type||'')){showToast('فقط تصویر JPG، PNG یا WebP پذیرفته می‌شود.');return}if(file.size>10*1024*1024){showToast('حجم تصویر باید حداکثر 10 مگابایت باشد.');return}const payerReference=String($('#nxfw-payer-reference')?.value||'').trim().slice(0,100);const payerLast4=walletDigits($('#nxfw-payer-last4')?.value||'').replace(/\D/g,'').slice(0,4);state.walletBusy=true;renderWallet();try{const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(new Error('خواندن تصویر رسید ناموفق بود.'));reader.readAsDataURL(file)});const result=await api(`/api/miniapp/wallet/manual-topups/${Number(top.id)}/receipt`,{method:'POST',body:{image_base64:dataUrl,mime_type:file.type,payer_reference:payerReference,payer_card_last4:payerLast4}});state.walletReceiptResult=result;state.walletHomeRequests=null;state.walletHomeRequestsAt=0;state.walletBusy=false;state.walletStep='submitted';state.walletReceiptFile=null;if(state.walletReceiptPreviewUrl){try{URL.revokeObjectURL(state.walletReceiptPreviewUrl)}catch(_){ }state.walletReceiptPreviewUrl=''}state.walletRequestKey=null;walletSetStep('submitted');showToast('رسید ذخیره شد و برای بررسی ارسال شد.')}catch(e){state.walletBusy=false;showToast(e.message||'ارسال رسید ناموفق بود.');renderWallet()}}
async function renderWallet(){const view=$('#view');if(!view)return;try{const d=await loadWalletData();if(!view.isConnected)return;const step=state.walletStep||'home';if(!state.walletMethod&&d.payment_methods?.card_to_card?.enabled)state.walletMethod='card_to_card';if(step==='amount')view.innerHTML=walletAmountMarkup(d);else if(step==='card')view.innerHTML=walletCardPaymentMarkup(d);else if(step==='submitted')view.innerHTML=walletSubmittedMarkup();else if(step==='history'){try{await loadWalletHistory(state.walletHistoryType||'transactions')}catch(_){}if(!view.isConnected)return;view.innerHTML=walletHistoryMarkup()}else{if(!state.walletHomeRequests||Date.now()-state.walletHomeRequestsAt>30000){try{const history=await loadWalletHistory('requests');state.walletHomeRequests=history?.summary?.request_status_counts||{};state.walletHomeRequestsAt=Date.now()}catch(_){state.walletHomeRequests={};state.walletHomeRequestsAt=Date.now()}}if(!view.isConnected)return;view.innerHTML=walletHomeMarkup(d)}bindDiamondButtons(view);}catch(e){view.innerHTML=`<section class="nxf-page nxfw-page">${headerTitle('کیف پول')}${errorBox(e)}<button type="button" class="nxfw-secondary" data-action="wallet-refresh">تلاش دوباره</button></section>`}}
async function loadWalletHistory(type='transactions'){state.walletHistoryType=type;state.walletHistoryLoading=true;state.walletHistoryError='';try{const d=await api(`/api/miniapp/wallet/history?type=${encodeURIComponent(type)}&page=1&limit=30`);state.walletHistoryData=d;return d}catch(e){state.walletHistoryError=e.message||'خطا در دریافت تاریخچه';throw e}finally{state.walletHistoryLoading=false}}
function walletHistoryMarkup(){const data=state.walletHistoryData||{},items=Array.isArray(data.items)?data.items:[],requests=state.walletHistoryType==='requests';return `<section class="nxf-page nxfw-page">${walletHeader(requests?'پیگیری درخواست‌های شارژ':'تاریخچه تراکنش‌ها',requests?'وضعیت درخواست‌های واریز':'سوابق واقعی دفترکل کیف پول')}<div class="nxfw-history-tabs"><button type="button" data-action="wallet-history" data-type="transactions" class="${requests?'':'selected'}">تراکنش‌ها</button><button type="button" data-action="wallet-history" data-type="requests" class="${requests?'selected':''}">درخواست‌های شارژ</button></div><div class="nxfw-history-card">${state.walletHistoryLoading?'<div class="nxfw-empty-mini">در حال دریافت اطلاعات…</div>':state.walletHistoryError?`<div class="nxfw-empty-mini">${escapeHtml(state.walletHistoryError)} <button type="button" data-action="wallet-history" data-type="${requests?'requests':'transactions'}">تلاش دوباره</button></div>`:items.length?items.map(item=>requests?`<div class="nxfw-history-request"><div><b>${escapeHtml(item.public_code||item.invoice_id||('درخواست '+item.id))}</b><small>${escapeHtml(item.created_at||'')}</small></div><strong>${walletMoney(item.amount_toman)}</strong><span class="nxfw-status-pill ${String(item.status||'').toLowerCase()}">${escapeHtml(walletStatusLabel(item.status))}</span>${item.reject_reason?`<small class="nxfw-reject-reason">علت: ${escapeHtml(item.reject_reason)}</small>`:''}</div>`:`<div class="nxfw-tx-row"><span class="nxfw-tx-sign ${Number(item.amount)>=0?'plus':'minus'}">${Number(item.amount)>=0?'+':'−'}</span><span class="nxfw-tx-copy"><b>${escapeHtml(item.reason||item.kind||'تراکنش')}</b><small>${escapeHtml(item.created_at||'')} · پس از تراکنش: ${walletMoney(item.balance_after)}</small>${item.reference?`<small>شناسه: ${escapeHtml(item.reference)}</small>`:''}</span><strong class="${Number(item.amount)>=0?'plus':'minus'}">${walletMoney(Math.abs(Number(item.amount)||0))}</strong></div>`).join(''):'<div class="nxfw-empty-mini">موردی برای نمایش وجود ندارد.</div>'}</div><div class="nxfw-history-foot">${formatNumber(data.total||0)} مورد ثبت‌شده</div><button type="button" class="nxfw-secondary" data-action="wallet-back">بازگشت به کیف پول</button></section>`}

function loyaltyCard(icon,title,description,target,action='loyalty-scroll',buttonLabel='مشاهده جزئیات'){
 const artFiles={vip:'card-vip.webp',discount:'card-discount.webp',coupon:'card-coupon.webp',heart:'card-heart.webp',orders:'card-orders.webp',points:'card-points.webp'};
 const routeAction=action==='loyalty-open-page';
 const attrs=routeAction?`data-action="loyalty-open-page" data-page="${escapeHtml(target)}"`:`data-action="loyalty-scroll" data-section="${escapeHtml(target)}"`;
 const image=artFiles[icon]||artFiles.points;
 const titleText=escapeHtml(title);
 return `<button type="button" class="nxf-loyalty-card" ${attrs}><span class="nxf-loyalty-art"><img src="${imagePath('account/'+image)}" alt="${titleText}" loading="lazy" decoding="async"></span><b>${titleText}</b><small>${escapeHtml(description)}</small><span class="nxf-loyalty-card-link"><i>›</i>${escapeHtml(buttonLabel)}</span></button>`;
}
let editingVipBenefitId=0;
let editingVipBenefitActive=true;
async function renderAccount(){return renderLoyalty()}
function nxfRenderAccountBody(ctx){
 const view=$('#view');if(!view)return;
 const tab=state.accountTab||'home';
 const {loyalty,vip,profile,hasCore,full,username,avatar,available,value,tier,tierKey,progress,remaining,nextName,history,tierRows,referralReady,referralSummary}=ctx;
 const tiersFallback=[
  {tier_key:'regular',tier_name:'برنز',profit_discount_percent:20,min_points:0},
  {tier_key:'silver',tier_name:'نقره‌ای',profit_discount_percent:22,min_points:1000},
  {tier_key:'gold',tier_name:'طلایی',profit_discount_percent:25,min_points:3000},
  {tier_key:'platinum',tier_name:'پلاتینیوم',profit_discount_percent:30,min_points:5000},
  {tier_key:'diamond',tier_name:'الماس',profit_discount_percent:35,min_points:10000}
 ];
 const showTiers=tierRows.length?tierRows:tiersFallback;
 const commRates={regular:'2٪',silver:'3٪',gold:'4٪',platinum:'5٪',diamond:'6٪'};
 let tabHtml='';
 if(tab==='home'){
  tabHtml=`
   <div class="nxf-acc-grid">
    <button type="button" class="nxf-acc-tile" data-action="account-tab" data-tab="guide">
     <img class="nxf-anim-tag" src="${imagePath('icons/account/acc-discount-tag.webp')}" alt="" decoding="async">
     <div><strong>فایده امتیازها چیست؟</strong><small>تخفیف خودکار در هر خرید</small></div>
    </button>
    <button type="button" class="nxf-acc-tile" data-action="account-tab" data-tab="vip">
     <img class="nxf-anim-shield" src="${imagePath(`icons/account/tier-${tierKey}.webp`)}" alt="" decoding="async">
     <div><strong>باشگاه VIP</strong><small>سطح ${escapeHtml(tier)} (${formatNumber(vip.profit_discount_percent||20)}٪)</small></div>
    </button>
    <button type="button" class="nxf-acc-tile" data-action="cart">
     <img class="nxf-anim-bag" src="${imagePath('icons/account/acc-smart-bag.webp')}" alt="" decoding="async">
     <div><strong>سبد هوشمند و تخفیف</strong><small>محاسبه قبل و بعد تخفیف</small></div>
    </button>
    <button type="button" class="nxf-acc-tile" data-action="account-tab" data-tab="points">
     <img class="nxf-anim-scroll" src="${imagePath('icons/account/acc-history-scroll.webp')}" alt="" decoding="async">
     <div><strong>تاریخچه امتیازها</strong><small>${formatNumber(available)} امتیاز فعال</small></div>
    </button>
   </div>
   <button type="button" class="nxf-diamond-btn" style="display:flex;align-items:center;gap:12px;padding:12px 14px;text-align:right;width:100%" data-action="go" data-page="earnings">
    <span class="nxf-anim-gift-wrap"><img class="nxf-anim-gift" src="${imagePath('reference/home-package-art.webp')}" style="width:66px;height:66px;object-fit:contain" alt="" decoding="async"></span>
    <div style="flex:1"><b style="display:block;font-size:13px">دعوت دوستان و کسب درآمد</b><small style="color:#f7df97;font-size:10.5px">${referralReady?`درآمد: ${formatMoney(referralSummary.total_earned_toman||0,'تومان')} · `:''}50 امتیاز + 2 تا 6٪ کمیسیون</small></div>
    <span style="font-size:11px">ورود ‹</span>
   </button>
   <div class="nxf-acc-quick-wrap">
    <div class="nxf-acc-quick-title"><span>دسترسی سریع حساب</span><small style="color:#7c6894;font-weight:700">علاقه‌مندی‌ها و جوایز</small></div>
    <div class="nxf-acc-quick-grid">
     <button type="button" class="nxf-acc-qbtn" data-action="go" data-page="favorites">
      <img class="nxf-acc-qico-img nxf-acc-qico-fav" src="${imagePath('ui/ui-acc-favorites.webp')}" alt="" decoding="async">
      <div><strong>علاقه‌مندی‌ها</strong><small>محصولات ذخیره‌شده</small></div>
     </button>
     <button type="button" class="nxf-acc-qbtn" data-action="go" data-page="missions">
      <img class="nxf-acc-qico-img nxf-acc-qico-mis" src="${imagePath('ui/ui-acc-missions.webp')}" alt="" decoding="async">
      <div><strong>مأموریت‌ها</strong><small>امتیاز و جایزه</small></div>
     </button>
    </div>
   </div>`;
 }else if(tab==='guide'){
  tabHtml=`
   <section class="nxf-panel">
    <h2 class="nxf-panel-title">امتیازهای شما چطور کار می‌کنند؟ <span class="nxf-pill">بدون نیاز به کد</span></h2>
    <div class="nxf-guide-step"><img class="nxf-anim-coin" src="${imagePath('icons/account/acc-points-coin.webp')}" style="width:54px;height:54px;object-fit:contain;flex-shrink:0" alt="" decoding="async"><div><b>هر امتیاز = ${formatNumber(value)} تومان تخفیف واقعی</b><small>موجودی فعلی شما (${formatNumber(available)} امتیاز) معادل ${formatMoney(available*value,'تومان')} اعتبار تخفیف خودکار است.</small></div></div>
    <div class="nxf-guide-step"><img class="nxf-anim-card" src="${imagePath('icons/account/acc-auto-card.webp')}" style="width:54px;height:54px;object-fit:contain;flex-shrink:0" alt="" decoding="async"><div><b>اعمال کاملاً خودکار هنگام پرداخت</b><small>دیگر نیازی به تبدیل امتیاز به کد نیست! هنگام خرید تکی (مثل پرمیوم تلگرام) یا سبد چندمحصولی (10+ محصول)، تخفیف خودکار محاسبه و کسر می‌شود.</small></div></div>
    <div class="nxf-guide-step"><img class="nxf-anim-trophy" src="${imagePath('icons/account/acc-trophy.webp')}" style="width:54px;height:54px;object-fit:contain;flex-shrink:0" alt="" decoding="async"><div><b>هر چه سطح VIP بالاتر، تخفیف و کمیسیون بیشتر</b><small>با جمع‌کردن امتیاز از خریدها و دعوت دوستان، نشان شما در هر دو بخش حساب و دعوت ارتقا می‌یابد.</small></div></div>
    <button type="button" class="nxf-diamond-btn" style="padding:11px;width:100%" data-action="cart">مشاهده سبد و تخفیف خودکار ‹</button>
   </section>`;
 }else if(tab==='vip'){
  tabHtml=`
   <section class="nxf-panel">
    <h2 class="nxf-panel-title">5 سطح VIP مشترک (حساب + دعوت) <span class="nxf-pill">نشان‌های بزرگ</span></h2>
    ${showTiers.map(t=>{
     const k=String(t.tier_key||'regular');
     const isCur=k===tierKey;
     return `<div class="nxf-vip-tier-card ${isCur?'is-current':''}">
      <div style="display:flex;align-items:center;gap:12px">
       <img class="nxf-anim-shield" src="${imagePath(`icons/account/tier-${k}.webp`)}" style="width:74px;height:74px;object-fit:contain" alt="" decoding="async">
       <div><strong style="display:block;font-size:13px;color:#340854">سطح ${escapeHtml(t.tier_name||k)}</strong><small style="color:#6c5d7a;font-size:10.5px">کمیسیون دعوت: ${commRates[k]||'2٪'} از سود خالص</small></div>
      </div>
      <span class="nxf-pill">سهم ${formatNumber(t.profit_discount_percent||20)}٪</span>
     </div>`;
    }).join('')}
   </section>`;
 }else{
  tabHtml=`
   <section class="nxf-panel">
    <h2 class="nxf-panel-title">تاریخچه امتیازها <span class="nxf-pill">${formatNumber(history.length)} مورد</span></h2>
    ${history.length?history.slice(0,25).map(item=>`<div class="nxf-info-row"><div style="display:flex;align-items:center;gap:8px"><img src="${imagePath('icons/account/acc-points-coin.webp')}" style="width:32px;height:32px;object-fit:contain" alt="" decoding="async"><span>${Number(item.points||0)>=0?'+':''}${formatNumber(item.points||0)} امتیاز · ${escapeHtml(item.note||item.reason||'تراکنش امتیاز')}</span></div><small>${escapeHtml(String(item.created_at||'').slice(0,10))}</small></div>`).join(''):'<div class="nxf-empty">هنوز تراکنش امتیازی ثبت نشده است. با اولین خرید یا دعوت دوستان امتیاز می‌گیرید.</div>'}
   </section>`;
 }

 view.innerHTML=`<section class="nxf-page nxf-acc-wrap">
  ${(()=>{
   const tgU=(typeof window!=='undefined'&&window.Telegram?.WebApp?.initDataUnsafe?.user)?window.Telegram.WebApp.initDataUnsafe.user:{};
   const liveUid=Number(tgU.id||profile.user_id||loyalty.user_id||0);
   const liveUname=String(tgU.username||profile.username||username||'').trim();
   const liveFull=([tgU.first_name,tgU.last_name].filter(Boolean).join(' ').trim())||String(profile.full_name||full||'کاربر NEXFAI');
   const livePhoto=String(tgU.photo_url||profile.photo_url||'').trim();
   const joinedRaw=String(profile.joined_at||'').trim();
   const joinedText=(()=>{if(!joinedRaw)return 'ثبت‌شده';if(/^\d{4}-\d{2}-\d{2}/.test(joinedRaw)){try{return new Intl.DateTimeFormat('en-US',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(joinedRaw));}catch(_){}}return joinedRaw.slice(0,16);})();
   const fallbackIcon=imagePath('icons/account/acc-verified-profile.webp');
   const avatarMarkup=livePhoto
    ?`<div class="nxf-acc-real-avatar"><img src="${escapeHtml(livePhoto)}" onerror="this.onerror=null;this.src='${escapeHtml(fallbackIcon)}'" alt=""></div>`
    :`<img class="nxf-anim-verified" src="${escapeHtml(fallbackIcon)}" style="width:54px;height:54px;object-fit:contain" alt="" decoding="async">`;
   return `<section class="nxf-acc-hero">
   <div class="nxf-acc-card-top">
    <span class="nxf-acc-card-brand"><svg width="20" height="15" viewBox="0 0 24 18" fill="none" style="flex-shrink:0"><rect x="1" y="1" width="22" height="16" rx="3.5" fill="url(#nxfChipG)" stroke="#ffe8a3" stroke-width="1.1"/><path d="M8 1v16M16 1v16M1 9h7M16 9h7" stroke="#8a5a08" stroke-width="1"/><defs><linearGradient id="nxfChipG" x1="0" y1="0" x2="24" y2="18" gradientUnits="userSpaceOnUse"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#e5a93c"/><stop offset="1" stop-color="#b7791f"/></linearGradient></defs></svg>کارت عضویت رسمی · NEXFAI</span>
    <span class="nxf-pill">سطح ${escapeHtml(tier)}</span>
   </div>
   <div class="nxf-acc-user-row">
    <div class="nxf-acc-user-left">
     ${avatarMarkup}
     <div>
      <strong>${escapeHtml(liveFull)}</strong>
      <span class="nxf-acc-joined">عضویت: ${escapeHtml(joinedText)}</span>
     </div>
    </div>
   </div>
   <div class="nxf-acc-id-bar">
    <button type="button" class="nxf-acc-tap-id" onclick="${liveUname?`window.__nxfCopyText('@${escapeHtml(liveUname)}','آیدی کاربری کپی شد')`:`showToast('آیدی کاربری تنظیم نشده است')`}">
     <span class="nxf-acc-tap-id-copy"><span>آیدی کاربری</span><b>${liveUname?'@'+escapeHtml(liveUname):'تنظیم‌نشده'}</b></span>
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
    </button>
    <button type="button" class="nxf-acc-tap-id" onclick="${liveUid?`window.__nxfCopyText('${escapeHtml(String(liveUid))}','شناسه عددی کپی شد')`:''}">
     <span class="nxf-acc-tap-id-copy"><span>شناسه عددی</span><b>${liveUid?escapeHtml(String(liveUid)):'—'}</b></span>
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
    </button>
   </div>`;
  })()}
   <div class="nxf-acc-snapshot">
    <div class="nxf-acc-snap-box">
     <img class="nxf-anim-coin" src="${imagePath('icons/account/acc-points-coin.webp')}" style="width:58px;height:58px;object-fit:contain" alt="" decoding="async">
     <div><small>امتیاز فعال شما</small><strong>${formatNumber(available)}</strong><b>معادل ${formatMoney(available*value,'تومان')} تخفیف</b></div>
    </div>
    <div class="nxf-acc-snap-box">
     <div><small>سطح VIP</small><strong>${escapeHtml(tier)}</strong><b>${nextName?`${formatNumber(remaining)} تا ${escapeHtml(nextName)}`:'بالاترین سطح ✦'}</b></div>
     <img class="nxf-anim-shield" src="${imagePath(`icons/account/tier-${tierKey}.webp`)}" style="width:72px;height:72px;object-fit:contain" alt="" decoding="async">
    </div>
   </div>
   ${progress>0?`<div class="nxf-progress"><span style="width:${progress}%"></span></div>`:''}
  </section>
  <div class="nxf-acc-tabs">
   <button type="button" class="nxf-acc-tab ${tab==='home'?'is-active':''}" data-action="account-tab" data-tab="home">پیشخوان</button>
   <button type="button" class="nxf-acc-tab ${tab==='guide'?'is-active':''}" data-action="account-tab" data-tab="guide">فایده امتیاز</button>
   <button type="button" class="nxf-acc-tab ${tab==='vip'?'is-active':''}" data-action="account-tab" data-tab="vip">سطوح VIP</button>
   <button type="button" class="nxf-acc-tab ${tab==='points'?'is-active':''}" data-action="account-tab" data-tab="points">سوابق</button>
  </div>
  ${!hasCore?'<div class="nxf-inline-note is-warn">برخی اطلاعات حساب موقتاً در دسترس نیست؛ پس از اتصال دوباره نمایش داده می‌شود.</div>':''}
  ${tabHtml}
 </section>`;
}

async function renderLoyalty(){
 (() => {
  try {
    let instant = state.accountCtx || JSON.parse(localStorage.getItem('nxf_swr_v1_account_ctx') || 'null');
    if (!instant || typeof instant !== 'object') {
      const _u = (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) || {};
      const _full = [_u.first_name || '', _u.last_name || ''].join(' ').trim() || 'عضو NEXFAI';
      instant = {
        loyalty:{available_points:0,value_per_point_toman:100,ledger:[]},
        vip:{tier_name:'برنز',tier_key:'regular',progress_percent:0,points_remaining:1000,next_tier_name:'نقره‌ای',tiers:[]},
        profile:{full_name:_full,first_name:_u.first_name||'',username:_u.username||''},
        hasCore:true,full:_full,username:String(_u.username||'').replace(/^@/,''),
        avatar:_u.photo_url||'',available:0,value:100,tier:'برنز',tierKey:'regular',
        progress:0,remaining:1000,nextName:'نقره‌ای',history:[],tierRows:[],
        referralReady:false,referralSummary:{}
      };
    }
    state.accountCtx = instant;
    nxfRenderAccountBody(instant);
  } catch(_e){}
 })();
 const results=await Promise.allSettled([
  api('/api/miniapp/loyalty'),api('/api/miniapp/vip'),api('/api/miniapp/profile'),api('/api/miniapp/earnings')
 ]);
 const take=(i,fallback={})=>results[i].status==='fulfilled'?results[i].value:fallback;
 const loyalty=take(0).loyalty||{},vip=take(1).vip||loyalty.membership||{};
 const profile=take(2).profile||{},profileReady=results[2].status==='fulfilled';
 const referralSummary=take(3).dashboard?.summary||{};
 const hasCore=results[0].status==='fulfilled'&&results[1].status==='fulfilled';
 const referralReady=results[3].status==='fulfilled';
 const available=Number(loyalty.available_points||0);
 const value=Number(loyalty.value_per_point_toman||100);
 const tier=vip.tier_name||'برنز',tierKey=String(vip.tier_key||'regular'),progress=Math.max(0,Math.min(100,Number(vip.progress_percent||0)));
 const remaining=Number(vip.points_remaining||0),nextName=vip.next_tier_name||'';
 const full=profileReady?(profile.full_name||profile.first_name||'عضو NEXFAI'):'عضو NEXFAI';
 const username=String(profile.username||'').trim().replace(/^@/,'');
 const history=Array.isArray(loyalty.ledger)?loyalty.ledger:[];
 const tierRows=Array.isArray(vip.tiers)?vip.tiers:[];
 state.accountCtx={loyalty,vip,profile,hasCore,full,username,available,value,tier,tierKey,progress,remaining,nextName,history,tierRows,referralReady,referralSummary};
 try{localStorage.setItem('nxf_swr_v1_account_ctx',JSON.stringify(state.accountCtx));}catch(_e){}
 if(state.page==='account'||state.page==='loyalty'){nxfRenderAccountBody(state.accountCtx);}
}
async function redeemLoyaltyPoints(){
 if(state.loyaltyRedeemBusy)return;
 const input=$('#nxf-loyalty-redeem-points');
 const points=Number(String(input?.value||'').replace(/[,،,\s]/g,''));
 if(!Number.isSafeInteger(points)||points<=0){showToast('تعداد امتیاز را به‌صورت عدد صحیح وارد کنید.');return}
 const button=$('[data-action="loyalty-redeem"]');
 state.loyaltyRedeemBusy=true;if(button)button.disabled=true;
 try{
  const result=await api('/api/miniapp/loyalty/redeem',{method:'POST',body:{points}});
  state.loyaltyRedeemBusy=false;
  await renderLoyalty();
  showToast(result.message||'کد تخفیف شما ساخته شد.');
 }catch(error){state.loyaltyRedeemBusy=false;showToast(error.message||'تبدیل امتیاز انجام نشد.');if(state.page==='account'||state.page==='loyalty')renderLoyalty()}
}
async function renderFavorites(){
 loading('لیست علاقه‌مندی‌ها','خدمات ذخیره‌شده شما');
 try{const d=await api('/api/miniapp/favorites');const items=Array.isArray(d.products)?d.products:[];$('#view').innerHTML=`<section class="nxf-page">${headerTitle('لیست علاقه‌مندی‌ها','محصولات ذخیره‌شده در حساب شما')}${items.length?`<div class="nxf-product-grid">${items.map(p=>`<article class="nxf-product-card"><button data-action="favorite-open" data-id="${Number(p.id)||0}"><img src="${imagePath(serviceFor(p.category)?.img||'telegram-premium.webp')}" alt="" loading="lazy"><span><strong>${escapeHtml(p.name||'محصول')}</strong><small>${p.price_available?formatMoney(p.price,p.currency):'قیمت در حال بررسی'}</small></span></button><button class="nxf-favorite-remove" data-action="favorite-remove" data-id="${Number(p.id)||0}">حذف از علاقه‌مندی‌ها</button></article>`).join('')}</div>`:'<div class="nxf-empty">هنوز خدمتی به علاقه‌مندی‌ها اضافه نکرده‌اید.</div>'}</section>`}catch(e){$('#view').innerHTML=`<section class="nxf-page">${headerTitle('لیست علاقه‌مندی‌ها')}${errorBox(e)}</section>`}
}
async function removeFavorite(id){if(!id)return;try{await api(`/api/miniapp/favorites/${id}`,{method:'DELETE'});showToast('خدمت از علاقه‌مندی‌ها حذف شد.');renderFavorites()}catch(e){showToast(e.message||'حذف انجام نشد.')}}

function referralTierBadge(key,label){const known=['regular','silver','gold','platinum','diamond'];const safe=known.includes(key)?key:'regular';return `<span class="nxf-ref-tier-badge tier-${safe}"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 40 15 55 18 48 32 53 48 36 49 32 60 22 49 7 47 15 32 9 18 25 15z"/><path d="M32 17 42 27 32 43 22 27z"/></svg><strong>${escapeHtml(label||'برنز')}</strong></span>`}
function referralStatusLabel(status){const s=String(status||'').toUpperCase();return ({CREDITED_WALLET:'واریز به کیف پول',OFFSET_DEBT:'تهاتر بدهی',AVAILABLE:'تأییدشده',REVIEW:'در انتظار بررسی',REJECTED:'ردشده',REVERSED:'برگشت‌خورده'})[s]||'ثبت‌شده'}
async function renderAdminReferrals(){
 loading('مدیریت دعوت‌ها','گزارش مدیریتی از دفترکل واقعی');
 try{
  const d=await api('/api/miniapp/admin/earnings'),summary=d.referral_summary||{},users=Array.isArray(d.referral_users)?d.referral_users:[],commissions=Array.isArray(d.commissions)?d.commissions:[];
  const money=v=>formatMoney(v||0)+' تومان';
  $('#view').innerHTML=`<section class="nxf-page nxf-admin-referral-page">${headerTitle('مدیریت دعوت‌ها','آمار واقعی معرف‌ها و کمیسیون‌ها')}
   <section class="nxf-ref-card nxf-ref-money-grid"><div><small>تعداد کمیسیون‌ها</small><strong>${formatNumber(summary.commission_count||0)}</strong></div><div><small>واریزشده</small><strong>${money(summary.credited_toman)}</strong></div><div><small>در انتظار بررسی</small><strong>${money(summary.review_toman)}</strong></div><div><small>برگشت‌خورده</small><strong>${money(summary.reversed_toman)}</strong></div></section>
   <section class="nxf-ref-card"><div class="nxf-ref-section-title"><strong>جست‌وجوی معرف یا زیرمجموعه</strong></div><input dir="ltr" lang="en" data-en-digits="1" id="nxfAdminReferralSearch" inputmode="numeric" placeholder="شناسه عددی کاربر یا معرف" class="nxf-input"/><div id="nxfAdminReferralUsers">${users.length?users.map(u=>`<article class="nxf-ref-history-item" data-search="${Number(u.user_id)} ${Number(u.referred_by)}"><div><strong>کاربر #${formatNumber(u.user_id)}</strong><small>معرف #${formatNumber(u.referred_by)} · ${escapeHtml(u.joined_at||'')}</small><small>${formatNumber(u.completed_purchase_events||0)} خرید تکمیل‌شده · ${formatNumber(u.commission_orders||0)} سفارش کمیسیون</small></div><strong>${money(u.commission_toman)}</strong></article>`).join(''):'<div class="nxf-ref-empty">زیرمجموعه‌ای ثبت نشده است.</div>'}</div></section>
   <section class="nxf-ref-card"><div class="nxf-ref-section-title"><strong>آخرین کمیسیون‌ها</strong><small>${formatNumber(commissions.length)} رکورد</small></div>${commissions.length?commissions.map(c=>`<article class="nxf-ref-history-item"><div><strong>سفارش #${formatNumber(c.order_id)} · معرف #${formatNumber(c.referrer_id)}</strong><small>خریدار #${formatNumber(c.referred_user_id)} · ${escapeHtml(c.customer_level_snapshot||'')} · خرید ${formatNumber(c.purchase_number||0)} از 3</small><small>${escapeHtml(c.status||'')} · ${escapeHtml(c.created_at||'')}</small></div><div class="nxf-ref-history-value"><strong>${money(c.commission_toman)}</strong><small>${formatNumber(c.rate_percent||0)}٪</small></div></article>`).join(''):'<div class="nxf-ref-empty">کمیسیونی ثبت نشده است.</div>'}</section></section>`;
  const search=document.getElementById('nxfAdminReferralSearch');if(search)search.addEventListener('input',()=>{const q=search.value.trim();document.querySelectorAll('#nxfAdminReferralUsers [data-search]').forEach(el=>{el.hidden=!!q&&!el.getAttribute('data-search').includes(q)})});
 }catch(e){$('#view').innerHTML=`<section class="nxf-page">${headerTitle('مدیریت دعوت‌ها')}${errorBox(e)}</section>`}
}
async function renderEarnings(){
 (() => {
  try {
    const _v = $('#view');
    if (!_v) return;
    const _cached = localStorage.getItem('nxf_swr_v1_earnings_html');
    if (_cached && _cached.length > 80) {
      _v.innerHTML = _cached;
    } else {
      const _u = (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) || {};
      const _n = _u.first_name || 'دوست عزیز';
      _v.innerHTML = `<section class="nxf-page nxf-earnings-page"><div class="nxf-page-head"><div class="nxf-page-head-copy"><h1>دعوت دوستان</h1><p>درآمد واقعی از معرفی دوستان به NEXFAI</p></div></div><div class="nxf-card" style="padding:16px;border-radius:20px;background:linear-gradient(135deg,#FFFFFF 0%,#F7F2FF 100%);border:1px solid rgba(167,139,250,.28);margin-bottom:12px;"><strong style="display:block;font-size:15px;color:#2A0E57;margin-bottom:6px;">سلام ${escapeHtml(_n)}، داشبورد دعوت آماده است</strong><p style="margin:0;font-size:12.5px;line-height:1.75;color:#523978;">آمار زنده دعوت‌ها و لینک اختصاصی شما در پس‌زمینه همگام می‌شود.</p></div></section>`;
    }
  } catch(_e){}
 })();
 try{
  const d=await api('/api/miniapp/earnings');
  const dash=d.dashboard||{},s=dash.summary||{},rates=Array.isArray(dash.commission_rates)?dash.commission_rates:[],referrals=Array.isArray(dash.referrals)?dash.referrals:[],history=Array.isArray(dash.commission_history)?dash.commission_history:[],pointsHistory=Array.isArray(dash.points_history)?dash.points_history:[],link=dash.link||'';
  const totalInvites=Number(s.invited_count||0);
  const firstPurchaseInvites=Number(s.first_purchase_invites||0);
  const eligiblePurchases=Number(s.commission_eligible_purchases||0);
  const tierNames={regular:'سطح برنز',silver:'سطح نقره‌ای',gold:'سطح طلایی',platinum:'سطح پلاتینیوم',diamond:'سطح الماس'};
  const tierDescs={regular:'شروع عضویت در باشگاه معرفی',silver:'از 1,000 امتیاز به بالا',gold:'از 3,000 امتیاز به بالا',platinum:'از 5,000 امتیاز به بالا',diamond:'بالاترین سطح و نرخ کمیسیون'};
  const tierOrder=['regular','silver','gold','platinum','diamond'];
  const tierDefaults={regular:2,silver:3,gold:4,platinum:5,diamond:6};
  const tierRows=tierOrder.map(key=>rates.find(x=>x.key===key)||{key,label:tierNames[key],rate_pct:tierDefaults[key],min_points:({regular:0,silver:1000,gold:3000,platinum:5000,diamond:10000})[key]});
  const activeKey=tierOrder.includes(s.membership_tier_key)?s.membership_tier_key:'regular';
  const activeTier=tierRows.find(t=>t.key===activeKey)||tierRows[0];
  const progress=Math.max(0,Math.min(100,Number(s.vip_progress_percent||0)));
  const nextTier=s.vip_next_tier_name||'بالاترین سطح';
  const remainingPts=Number(s.vip_points_remaining||0);

  const referralsMarkup=referrals.length?referrals.map(r=>{
   const successful=Number(r.successful_orders||0),eligible=Number(r.commission_eligible_orders||0),windowStatus=String(r.commission_window_status||'بدون خرید موفق');
   const bonusStatus=String(r.first_order_bonus_status||'در انتظار اولین خرید');
   const period=windowStatus==='فعال'?`${formatNumber(r.commission_window_days_remaining||0)} روز مانده`:windowStatus;
   const purchaseLabel=successful?`${formatNumber(eligible)} از 3 خرید`:'ثبت نشده';
   return `<article class="nxf-ref-friend"><div class="nxf-ref-friend-top"><div class="nxf-ref-friend-identity"><strong>${escapeHtml(r.display_name||'کاربر NEXFAI')}</strong><small>${r.username?'@'+escapeHtml(r.username):'شناسه '+formatNumber(r.user_id)} · عضویت ${escapeHtml(r.joined_at||'')}</small></div><span class="nxf-ref-friend-bonus ${bonusStatus==='دریافت‌شده'?'is-earned':bonusStatus==='برگشت‌خورده'?'is-reversed':''}">${escapeHtml(bonusStatus)}</span></div><div class="nxf-ref-friend-metrics"><div><small>خرید موفق</small><strong>${formatNumber(successful)} سفارش</strong></div><div><small>مشمول کمیسیون</small><strong>${purchaseLabel}</strong></div><div><small>مهلت 90 روزه</small><strong>${escapeHtml(period)}</strong></div><div><small>پاداش معرفی</small><strong>${bonusStatus==='دریافت‌شده'?'50 امتیاز':bonusStatus==='برگشت‌خورده'?'برگشت 50 امتیاز':'پس از اولین خرید'}</strong></div></div>${r.first_purchase_at?`<small class="nxf-ref-friend-date">اولین خرید تکمیل‌شده: ${escapeHtml(r.first_purchase_at)}</small>`:''}</article>`;
  }).join(''):'<div class="nxf-ref-empty">هنوز دوستی با لینک اختصاصی شما ثبت‌نام نکرده است.</div>';

  const historyMarkup=history.length?history.map(h=>`<article class="nxf-ref-history-item"><div><strong>سفارش #${formatNumber(h.order_id)}${h.purchase_number?` · خرید ${formatNumber(h.purchase_number)} از 3`:''}</strong><small>${escapeHtml(h.display_name||'دوست دعوت‌شده')} · ${escapeHtml(h.customer_tier_name||'')} · ${escapeHtml(h.created_at||'')}</small></div><div class="nxf-ref-history-value"><strong>${formatMoney(h.commission_toman||0)}</strong><small>${formatNumber(h.rate_percent||0)}٪ · ${referralStatusLabel(h.status)}</small></div></article>`).join(''):'<div class="nxf-ref-empty">هنوز پورسانتی ثبت نشده است.</div>';

  const pointsMarkup=pointsHistory.length?pointsHistory.map(p=>`<article class="nxf-ref-points-item"><div><strong>${escapeHtml(p.reason||'تراکنش امتیاز دعوت')}</strong><small>${p.source_order_id?`سفارش #${formatNumber(p.source_order_id)}`:'تراکنش معرفی'} · ${escapeHtml(p.created_at||'')}</small></div><strong class="${Number(p.points_delta)<0?'is-negative':'is-positive'}">${Number(p.points_delta)>0?'+':''}${formatNumber(p.points_delta||0)} امتیاز</strong></article>`).join(''):'<div class="nxf-ref-empty">تراکنش امتیازی ثبت نشده است.</div>';

  const tierCards=tierRows.map(t=>`<div class="nxf-vip-row ${t.key===activeKey?'is-current':''}"><img src="${imagePath('referral/tier-'+t.key+'.webp')}" alt="${escapeHtml(tierNames[t.key]||t.label)}" decoding="async"><div class="nxf-vip-row-info"><strong>${escapeHtml(tierNames[t.key]||t.label)} ${t.key===activeKey?'<span class="nxf-vip-active-tag">سطح فعلی</span>':''}</strong><small>${escapeHtml(tierDescs[t.key]||'')}</small></div><div class="nxf-vip-row-rate">${formatNumber(t.rate_pct)}٪</div></div>`).join('');

  $('#view').innerHTML=`<section class="nxf-page nxf-referral-page">
   <div class="nxf-referral-head"><button class="nxf-back" data-action="back" aria-label="بازگشت">${icons.back}</button><div class="nxf-referral-title"><h1>معرفی دوستان و کسب درآمد</h1><p>دعوت کن، امتیاز بگیر و کمیسیون تومانی بساز</p></div><img class="nxf-referral-brand" src="${imagePath('nexfai-crystal-mark-transparent.webp')}" alt="لوگوی رسمی NEXFAI" decoding="async"></div>
   <section class="nxf-ref-hero">
    <div class="nxf-ref-hero-copy"><span class="nxf-ref-hero-kicker">باشگاه معرفی NEXFAI</span><h2>برای هر دعوت موفق</h2><strong class="nxf-ref-hero-points">50 <small>امتیاز</small></strong><p>پس از اولین خرید واقعی و تکمیل‌شده دوستت، پاداش و کمیسیون فعال می‌شود.</p><div class="nxf-ref-policy-pill"><img src="${imagePath('referral/util-shield.webp')}" alt="" decoding="async"><span>صرف ثبت‌نام دوست پاداشی ندارد</span></div></div>
    <div class="nxf-ref-hero-art" aria-hidden="true"><img src="${imagePath('referral/ref-hero.webp')}" alt="" decoding="async"></div>
   </section>
   <div class="nxf-ref-tabs" role="tablist"><button type="button" class="nxf-ref-tab is-active" data-ref-tab="overview">دعوت و خلاصه</button><button type="button" class="nxf-ref-tab" data-ref-tab="tiers">سطوح و درآمد</button><button type="button" class="nxf-ref-tab" data-ref-tab="history">دوستان و سوابق</button></div>

   <div class="nxf-ref-tab-panel" data-ref-panel="overview">
    <section class="nxf-ref-card"><div class="nxf-ref-section-title"><div class="nxf-ref-title-with-icon"><img class="nxf-ref-anim-link" src="${imagePath('referral/util-link.webp')}" alt="" decoding="async"><strong>لینک اختصاصی دعوت شما</strong></div><small>ارسال سریع</small></div>${link?`<div class="nxf-ref-link-box"><span>${escapeHtml(link)}</span><button data-action="copy" data-copy="${escapeHtml(link)}">کپی لینک</button></div><button class="nxf-ref-share-premium" data-action="share-referral" data-share="${escapeHtml(link)}">اشتراک‌گذاری لینک با دوستان ➤</button>`:'<div class="nxf-ref-empty">لینک دعوت در حال حاضر قابل دریافت نیست.</div>'}</section>
    <section class="nxf-ref-card nxf-ref-stats-premium"><div class="nxf-ref-stat-premium"><img class="nxf-ref-stat-icon nxf-ref-anim-users" src="${imagePath('referral/stat-invited.webp')}" alt="" decoding="async"><div class="nxf-ref-stat-info"><strong>${formatNumber(totalInvites)}</strong><small>دوستان دعوت‌شده</small></div></div><div class="nxf-ref-stat-premium"><img class="nxf-ref-stat-icon nxf-ref-anim-check" src="${imagePath('referral/stat-success.webp')}" alt="" decoding="async"><div class="nxf-ref-stat-info"><strong>${formatNumber(firstPurchaseInvites)}</strong><small>دارای خرید موفق</small></div></div><div class="nxf-ref-stat-premium"><img class="nxf-ref-stat-icon nxf-ref-anim-coin" src="${imagePath('referral/stat-bonus.webp')}" alt="" decoding="async"><div class="nxf-ref-stat-info"><strong>${formatNumber(s.referral_bonus_invites||0)}</strong><small>پاداش 50 امتیازی</small></div></div><div class="nxf-ref-stat-premium"><img class="nxf-ref-stat-icon nxf-ref-anim-diamond" src="${imagePath('referral/stat-commission.webp')}" alt="" decoding="async"><div class="nxf-ref-stat-info"><strong>${formatNumber(eligiblePurchases)}</strong><small>خرید مشمول کمیسیون</small></div></div></section>
    <section class="nxf-ref-card nxf-ref-vip-progress"><div class="nxf-ref-vip-top"><div class="nxf-ref-vip-identity"><img class="nxf-ref-vip-shield" src="${imagePath('referral/tier-'+activeKey+'.webp')}" alt="" decoding="async"><div><small>سطح VIP فعلی شما</small><strong>${escapeHtml(tierNames[activeKey]||s.membership_tier_name||'برنز')}</strong></div></div><div class="nxf-ref-vip-rate"><b>${formatNumber(activeTier.rate_pct)}٪</b><small>کمیسیون فعلی</small></div></div><div class="nxf-ref-vip-progress-copy"><span>پیشرفت به ${escapeHtml(nextTier)}</span><strong>${remainingPts>0?`${formatNumber(remainingPts)} امتیاز مانده`:'حداکثر سطح فعال'}</strong></div><div class="nxf-ref-vip-track"><span style="width:${progress}%"></span></div><button type="button" class="nxf-ref-jump-btn" data-ref-jump="tiers">مشاهده هر 5 سطح VIP و گزارش درآمد تومانی ←</button></section>
   </div>

   <div class="nxf-ref-tab-panel" data-ref-panel="tiers" hidden>
    <section class="nxf-ref-card"><div class="nxf-ref-section-title"><div class="nxf-ref-title-with-icon"><img class="nxf-ref-anim-wallet" src="${imagePath('referral/util-wallet.webp')}" alt="" decoding="async"><strong>گزارش درآمد و کمیسیون</strong></div><small>به تومان</small></div><div class="nxf-ref-money-grid"><div><small>در انتظار بررسی</small><strong>${formatMoney(s.pending_commission_toman||0)}</strong></div><div><small>تأییدشده</small><strong>${formatMoney(s.approved_commission_toman||0)}</strong></div><div><small>واریزشده به کیف پول</small><strong>${formatMoney(s.paid_commission_toman||0)}</strong></div><div><small>مجموع کمیسیون</small><strong>${formatMoney(s.total_commission_toman||0)}</strong></div></div>${Number(s.debt_offset_commission_toman||0)>0?`<small class="nxf-ref-debt-note">مبلغ تهاتر بدهی ناشی از برگشت سفارش: ${formatMoney(s.debt_offset_commission_toman)} تومان</small>`:''}</section>
    <section class="nxf-ref-card"><div class="nxf-ref-section-title"><strong>5 سطح VIP و درصد کمیسیون</strong><small>از سود خالص</small></div><div class="nxf-vip-list">${tierCards}</div></section>
    <div class="nxf-rules-box"><img src="${imagePath('referral/util-shield.webp')}" alt="" decoding="async"><ul><li>پاداش <strong>50 امتیاز</strong> فقط با اولین خرید واقعی و تکمیل‌شده دوست فعال می‌شود (برای تخفیف و ارتقای VIP، غیرقابل برداشت نقدی).</li><li>کمیسیون برای <strong>3 خرید واجدشرایط اول</strong> هر دوست و تا <strong>90 روز</strong> محاسبه می‌شود.</li></ul></div>
   </div>

   <div class="nxf-ref-tab-panel" data-ref-panel="history" hidden>
    <section class="nxf-ref-card"><div class="nxf-ref-section-title"><div class="nxf-ref-title-with-icon"><img class="nxf-ref-anim-hourglass" src="${imagePath('referral/util-hourglass.webp')}" alt="" decoding="async"><strong>دوستان دعوت‌شده</strong></div><small>${formatNumber(totalInvites)} نفر</small></div><div class="nxf-ref-friends-list">${referralsMarkup}</div></section>
    <section class="nxf-ref-card"><div class="nxf-ref-section-title"><strong>تاریخچه کمیسیون</strong><small>واریزشده: ${formatMoney(s.paid_commission_toman||0)}</small></div><div class="nxf-ref-history-list">${historyMarkup}</div></section>
    <section class="nxf-ref-card"><div class="nxf-ref-section-title"><strong>تاریخچه امتیاز معرفی</strong><small>50 امتیاز</small></div><div class="nxf-ref-points-list">${pointsMarkup}</div></section>
   </div>
  </section>`;

  const refPage=$('#view .nxf-referral-page');
  if(refPage){
   const switchRefTab=tab=>{
    refPage.querySelectorAll('[data-ref-tab]').forEach(b=>b.classList.toggle('is-active',b.getAttribute('data-ref-tab')===tab));
    refPage.querySelectorAll('[data-ref-panel]').forEach(p=>{p.hidden=p.getAttribute('data-ref-panel')!==tab;});
   };
   refPage.querySelectorAll('[data-ref-tab]').forEach(btn=>btn.addEventListener('click',()=>switchRefTab(btn.getAttribute('data-ref-tab'))));
   refPage.querySelectorAll('[data-ref-jump]').forEach(btn=>btn.addEventListener('click',()=>switchRefTab(btn.getAttribute('data-ref-jump'))));
  }
 }catch(e){$('#view').innerHTML=`<section class="nxf-page">${headerTitle('دعوت دوستان')}${errorBox(e)}</section>`}
}
async function renderMissions(){loading('ماموریت‌ها','ماموریت‌های فعال و پاداش‌های واقعی');try{const d=await api('/api/miniapp/missions');const items=Array.isArray(d.missions)?d.missions:[];$('#view').innerHTML=`<section class="nxf-page">${headerTitle('ماموریت‌ها','فهرست فعال از سیستم پاداش')} ${items.length?`<div class="nxf-list">${items.map(m=>{const rewards=[];if(Number(m.reward_stars)>0)rewards.push(formatNumber(m.reward_stars)+' استارز');if(Number(m.reward_credit_toman)>0)rewards.push(formatMoney(m.reward_credit_toman));const status=m.my_status?`وضعیت شما: ${m.my_status}`:'شرکت نکرده‌اید';return `<article class="nxf-list-item"><strong>${escapeHtml(m.title||'ماموریت')}</strong><small>${escapeHtml(m.description||'')}</small><div class="nxf-list-item-top"><span>${escapeHtml(rewards.join(' · ')||'پاداش اعلام نشده')}</span><small>${escapeHtml(status)}</small></div>${m.max_claims?`<small>ظرفیت: ${formatNumber(m.claims_used||0)} از ${formatNumber(m.max_claims)}</small>`:''}</article>`}).join('')}</div>`:'<div class="nxf-empty">در حال حاضر ماموریت فعالی برای نمایش وجود ندارد.</div>'}</section>`}catch(e){$('#view').innerHTML=`<section class="nxf-page">${headerTitle('ماموریت‌ها')}${errorBox(e)}</section>`}}
async function renderNotifications(){loading('اعلان‌ها','تغییرات و پیام‌های ثبت‌شده');try{const d=await api('/api/miniapp/notifications');const items=Array.isArray(d.notifications)?d.notifications:[];$('#view').innerHTML=`<section class="nxf-page">${headerTitle('اعلان‌ها','آخرین رویدادهای حساب')} ${items.length?`<div class="nxf-list">${items.map(n=>`<article class="nxf-list-item"><strong>${escapeHtml(n.title||'اعلان')}</strong><small>${escapeHtml(n.body||'')}</small><small>${escapeHtml(n.created_at||'')}</small></article>`).join('')}</div>`:'<div class="nxf-empty">اعلان جدیدی ثبت نشده است.</div>'}</section>`;const dot=$('.nxf-notice-dot');if(dot)dot.hidden=items.length===0}catch(e){$('#view').innerHTML=`<section class="nxf-page">${headerTitle('اعلان‌ها')}${errorBox(e)}</section>`}}
function bootstrap(force=false){
 if(!initData())return Promise.resolve(null);
 if(!force&&state.bootstrap)return Promise.resolve(state.bootstrap);
 if(!force&&state.bootstrapPromise)return state.bootstrapPromise;
 const p=api('/api/miniapp/bootstrap').then(d=>{state.bootstrap=d;state.apiReady=true;const dot=$('.nxf-notice-dot');if(d.profile?.full_name){document.title='NEXFAI · '+d.profile.full_name}return d}).catch(e=>{console.warn('NEXFAI bootstrap:',e.message);return null}).finally(()=>{if(state.bootstrapPromise===p)state.bootstrapPromise=null});
 state.bootstrapPromise=p;
 return p;
}
const STARTUP_ASSETS=[
 'nexfai-crystal-mark-transparent.webp','reference/home-package-art.webp',
 'reference/home-premium.webp','reference/home-stars.webp','reference/home-gift.webp','reference/home-boost.webp',
 'reference/home-members.webp','reference/home-reactions.webp','reference/home-views.webp','reference/home-ads.webp'
];
function preloadStartupAssets(){
 const urls=STARTUP_ASSETS.map(name=>imagePath(name));let cursor=0;
 const loadOne=url=>new Promise(resolve=>{const img=new Image();img.decoding='async';img.onload=()=>{if(typeof img.decode==='function')img.decode().catch(()=>{}).finally(resolve);else resolve()};img.onerror=resolve;img.src=url;if(img.complete)resolve()});
 const workers=Array.from({length:4},async()=>{while(cursor<urls.length){const url=urls[cursor++];await loadOne(url)}});
 return Promise.all(workers);
}
function warmStartupData(){
 if(!initData())return Promise.resolve([]);
 if(state.startupWarmPromise)return state.startupWarmPromise;
 const jobs=[bootstrap(),getProducts().catch(error=>{console.warn('NEXFAI product warmup:',error.message);return []})];
 state.startupWarmPromise=Promise.allSettled(jobs);
 return state.startupWarmPromise;
}
function announceEntryReady(){
 // The home shell is already rendered synchronously by start(). Do not hold
 // the splash for API, catalog, or image requests; warm them in the background.
 window.__NXFAI_ENTRY_APP_READY=true;
 window.dispatchEvent(new Event('nxf:app-ready'));
 try{preloadStartupAssets().catch(()=>{})}catch(_){}
 try{warmStartupData().catch(()=>{})}catch(_){}
}

function openCart(){if(state.page!=='cart')state.cartReturn={page:state.page||'home',category:state.category||null,productId:state.productId||null};setPage('cart')}
function closeCart(){const target=state.cartReturn||{page:'home'};state.cartReturn=null;setPage(target.page||'home',{category:target.category||null,productId:target.productId||null})}
function cartNum(value){const n=Number(value||0);return Number.isFinite(n)?new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n):'—'}
async function cartRequest(path,options={}){return api(path,options)}
function getCartSnapshot(){if(!state.cartPromise){const pending=cartRequest('/api/miniapp/cart');state.cartPromise=pending;pending.then(()=>{if(state.cartPromise===pending)state.cartPromise=null},()=>{if(state.cartPromise===pending)state.cartPromise=null})}return state.cartPromise}
function cartMoney(value,currency='تومان'){return `${cartNum(value)} ${escapeHtml(currency||'تومان')}`}
function cartImage(category){const key=String(category||'').toLowerCase();const map={premium:'reference/home-premium.webp',telegram_premium:'reference/home-premium.webp',stars:'reference/home-stars.webp',telegram_stars:'reference/home-stars.webp',gifts:'reference/home-gift.webp',gift:'reference/home-gift.webp',telegram_gift:'reference/home-gift.webp',telegram_gifts:'reference/home-gift.webp',boost:'reference/home-boost.webp',telegram_boost:'reference/home-boost.webp',members:'reference/home-members.webp',telegram_members:'reference/home-members.webp',reactions:'reference/home-reactions.webp',telegram_reactions:'reference/home-reactions.webp',views:'reference/home-views.webp',telegram_views:'reference/home-views.webp',ads:'reference/home-ads.webp',telegram_ads:'reference/home-ads.webp',ton:'special/crypto-coins.webp',tons:'special/crypto-coins.webp',crypto:'special/crypto-coins.webp',cryptocurrency:'special/crypto-coins.webp',numbers:'special/virtual-number.webp',virtual_number:'special/virtual-number.webp',virtual_numbers:'special/virtual-number.webp',phone_numbers:'special/virtual-number.webp',configs:'special/config-router.webp',config:'special/config-router.webp',vpn:'special/config-router.webp',v2ray:'special/config-router.webp',wireguard:'special/config-router.webp',ai_subscriptions:'special/ai-assistant.webp',chatgpt:'special/ai-assistant.webp',gemini:'special/ai-assistant.webp',claude:'special/ai-assistant.webp',grok:'special/ai-assistant.webp',instagram:'special/social-platforms.webp',instagram_followers:'special/social-platforms.webp',instagram_likes:'special/social-platforms.webp',youtube:'special/social-platforms.webp',tiktok:'special/social-platforms.webp',facebook:'special/social-platforms.webp',social:'special/social-platforms.webp'};return imagePath(map[key]||'nexfai-crystal-mark-transparent.webp')}
function cartHeader(count=0){const mark=count?`<img src="${imagePath('nexfai-crystal-mark-transparent.webp')}" alt="NEXFAI">`:`<span class="nxf-cart-head-cart">${icons.cart}</span>`;return `<header class="nxf-cart-head"><button class="nxf-cart-close" data-action="cart-close" aria-label="بستن سبد خرید"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg><span>بستن</span></button><div class="nxf-cart-head-title"><h1>سبد خرید</h1>${count?`<small>${cartNum(count)} محصول در سبد شما</small>`:''}</div><span class="nxf-cart-head-mark">${mark}</span></header>`}
function renderCartEmpty(){const view=$('#view');view.innerHTML=`<section class="nxf-cart-page nxf-cart-empty-page">${cartHeader()}<div class="nxf-cart-empty-content"><img class="nxf-cart-empty-art" src="${imagePath('cart/empty-cart-transparent.webp')}" alt="تصویر سبد خرید خالی NEXFAI" loading="eager" decoding="async"><h2>سبد خرید شما خالی است.</h2><p>یک بسته انتخاب کنید و در چند ثانیه تحویل بگیرید.</p><div class="nxf-cart-divider"><i></i><b>✦</b><i></i></div><button class="nxf-cart-primary nxf-cart-continue" data-action="cart-continue"><svg class="nxf-cart-bag-icon" viewBox="0 0 32 32" aria-hidden="true"><path d="M7 11h18l1.5 17h-21L7 11Z"/><path d="M11 12V8a5 5 0 0 1 10 0v4"/></svg><span>ادامه خرید</span></button></div></section>`}
function cartFormField(item,field){const pid=Number(item.product_id),key=String(field.key||''),id=`cart-${pid}-${key}`;const draftVal=String((state.serviceFormDrafts[String(pid)]||{})[key]??'');const label=escapeHtml(field.label||key),required=field.required?'required':'';const placeholder=escapeHtml(field.placeholder||field.label||key);const maxLength=Math.min(1500,Math.max(1,Number(field.max_length)||1500));const common=`id="${escapeHtml(id)}" data-cart-details data-product-id="${pid}" data-field-key="${escapeHtml(key)}" ${required} maxlength="${maxLength}"`;if(field.type==='choice'){return `<label class="nxf-cart-field"><span>${label}${field.required?' *':''}</span><select ${common}><option value="">انتخاب کنید</option>${(field.choices||[]).map(v=>`<option value="${escapeHtml(v)}"${String(v)===draftVal?' selected':''}>${escapeHtml(v)}</option>`).join('')}</select></label>`}const type=field.type==='number'?'number':field.type==='url'?'url':'text';const numberBounds=field.type==='number'?` min="${Number(field.min??0)}" max="${Number(field.max??2000000000)}" step="1"`:'';if(field.type==='textarea'){return `<label class="nxf-cart-field"><span>${label}${field.required?' *':''}</span><textarea ${common} rows="2" placeholder="${placeholder}">${escapeHtml(draftVal)}</textarea></label>`}return `<label class="nxf-cart-field"><span>${label}${field.required?' *':''}</span><input ${common} type="${type}"${numberBounds} value="${escapeHtml(draftVal)}" placeholder="${placeholder}"></label>`}
function cartDeliveryFields(item){const pid=Number(item.product_id),schema=Array.isArray(item.form_schema)?item.form_schema:[],cat=String(item.category||'').toLowerCase();if(schema.length)return `<div class="nxf-cart-delivery-fields">${schema.map(f=>cartFormField(item,f)).join('')}</div>`;if(item.custom_stars){const dv=state.serviceFormDrafts[String(pid)]||{};return `<div class="nxf-cart-delivery-fields"><label class="nxf-cart-field"><span>تعداد استارز *</span><input data-cart-details data-product-id="${pid}" data-field-key="custom_amount" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" min="${Number(item.custom_stars_min||1)}" max="${Number(item.custom_stars_max||1000000)}" value="${escapeHtml(String(dv.custom_amount||''))}" required></label><label class="nxf-cart-field"><span>آیدی تلگرام گیرنده (@username) *</span><input data-cart-details data-product-id="${pid}" data-field-key="recipient_username" type="text" value="${escapeHtml(String(dv.recipient_username||''))}" placeholder="مثلاً @username" maxlength="120" required></label></div>`;}if(cat==='stars')return `<label class="nxf-cart-field"><span>آیدی تلگرام گیرنده (@username) *</span><input data-cart-details data-product-id="${pid}" data-field-key="_plain" type="text" placeholder="مثلاً @username" maxlength="120" required></label>`;if(['premium','gifts'].includes(cat))return `<label class="nxf-cart-field"><span>شناسه عددی یا آیدی تلگرام گیرنده *</span><input data-cart-details data-product-id="${pid}" data-field-key="_plain" type="text" placeholder="@username یا شناسه عددی" maxlength="120" required></label>`;if(cat==='boost')return `<label class="nxf-cart-field"><span>لینک کانال یا گروه تلگرام *</span><input data-cart-details data-product-id="${pid}" data-field-key="_plain" type="url" placeholder="https://t.me/yourchannel" maxlength="500" required></label>`;return `<label class="nxf-cart-field"><span>توضیحات تحویل (اختیاری)</span><input data-cart-details data-product-id="${pid}" data-field-key="_plain" type="text" placeholder="توضیح تکمیلی در صورت نیاز" maxlength="500"></label>`}
function cartProductCard(item){const pid=Number(item.product_id),available=!!item.available&&!!item.price_available,autoDisc=Number(item.auto_discount||0),finalLine=Number(item.final_line_total??item.line_total??0),discEnabled=item.discount_enabled!==false;return `<article class="nxf-cart-product ${available?'':'unavailable'}" data-cart-product="${pid}"><div class="nxf-cart-product-art"><img src="${cartImage(item.category)}" alt="" loading="lazy" decoding="async"></div><div class="nxf-cart-product-main"><div class="nxf-cart-product-title-row"><strong>${escapeHtml(item.name)}</strong><button class="nxf-cart-delete" data-action="cart-remove" data-id="${pid}" aria-label="حذف ${escapeHtml(item.name)}">×</button></div><small>${escapeHtml(item.description||item.category_label||'محصول فروشگاه')}</small><b class="nxf-cart-product-price">${available?(autoDisc>0?`<s style="opacity:.6;font-size:11px;margin-left:5px">${cartMoney(item.line_total,item.currency)}</s>${cartMoney(finalLine,item.currency)}`:cartMoney(item.unit_price,item.currency)):'قیمت/موجودی نیازمند بررسی'}${available&&Number(item.quantity)>1&&!autoDisc?`<small>جمع ردیف: ${cartMoney(item.line_total,item.currency)}</small>`:''}</b>${available?`<span class="nxf-cart-line-disc ${discEnabled?(autoDisc>0?'is-ok':'is-ok'):'is-off'}">${!discEnabled?'تخفیف این محصول غیرفعال است':(autoDisc>0?`تخفیف خودکار: −${cartMoney(autoDisc,item.currency)} (${cartNum(item.points_used||0)} امتیاز)`:'بدون مصرف امتیاز')}</span>`:''}<div class="nxf-cart-quantity"><button data-action="cart-qty" data-id="${pid}" data-quantity="${Math.max(1,Number(item.quantity)-1)}" aria-label="کاهش تعداد" ${Number(item.quantity)<=1?'disabled':''}>−</button><span>${cartNum(item.quantity)}</span><button data-action="cart-qty" data-id="${pid}" data-quantity="${Math.min(99,Number(item.quantity)+1)}" aria-label="افزایش تعداد" ${!available?'disabled':''}>+</button></div></div></article>`}
function cartPaymentOption(method,label,icon,enabled,sub=''){const active=state.cartPaymentMethod===method;return `<button type="button" class="nxf-cart-payment ${active?'selected':''} ${enabled?'':'disabled'}" data-action="cart-payment" data-method="${method}" ${enabled?'':'disabled'}>${icon}<strong>${label}</strong>${sub?`<small>${sub}</small>`:''}${active?'<i>✓</i>':''}</button>`}
function renderCartPopulated(data){const view=$('#view'),items=Array.isArray(data.items)?data.items:[],total=Number(data.total)||0,wallet=Number(data.wallet_balance)||0,hasUnavailable=Number(data.unavailable_count||0)>0,al=data.auto_loyalty||{};const cardEnabled=!!data.card_to_card_available;const walletEnabled=!!data.wallet_available&&!hasUnavailable;const currentMethod=state.cartPaymentMethod;if(currentMethod==='wallet'&&!walletEnabled)state.cartPaymentMethod=cardEnabled?'card_to_card':'';if(state.cartPaymentMethod==='card_to_card'&&!cardEnabled)state.cartPaymentMethod=walletEnabled?'wallet':'';if(!state.cartPaymentMethod)state.cartPaymentMethod=walletEnabled?'wallet':(cardEnabled?'card_to_card':'');const ptsUsed=Number(al.points_used||0),ptsAvail=Number(al.available_points||0),earnEst=Number(al.earn_points_estimate||0);view.innerHTML=`<section class="nxf-cart-page nxf-cart-full-page">${cartHeader(data.item_count||items.length)}<div class="nxf-cart-content"><div class="nxf-cart-items">${items.map(cartProductCard).join('')}</div>${data.unavailable_count?`<div class="nxf-cart-warning">${cartNum(data.unavailable_count)} محصول نیازمند بررسی قیمت یا موجودی است و تا رفع مشکل قابل ثبت نیست.</div>`:''}<div class="nxf-cart-auto-loyalty"><label><input type="checkbox" id="nxf-cart-auto-pts" data-action="cart-auto-loyalty" ${al.enabled!==false?'checked':''}> <span>استفاده خودکار از امتیازها (${cartNum(ptsAvail)} امتیاز)</span></label><span class="nxf-pill">سطح ${escapeHtml(al.tier_name||'برنز')}</span></div><section class="nxf-cart-coupon"><div class="nxf-cart-coupon-art">${icons.gift}</div><div class="nxf-cart-coupon-main"><strong>کد تخفیف (اختیاری)</strong><small>${data.coupon?.valid?'کد تخفیف روی سبد اعمال شده است.':'تخفیف امتیازها خودکار اعمال می‌شود؛ اگر کد مناسبتی دارید وارد کنید.'}</small><div class="nxf-cart-coupon-row"><input id="nxf-cart-coupon-input" type="text" value="${escapeHtml(data.coupon?.code||'')}" placeholder="کد تخفیف را وارد کنید" autocomplete="off" maxlength="64"><button data-action="cart-coupon">اعمال</button>${data.coupon?.code?'<button class="nxf-cart-coupon-clear" data-action="cart-coupon-clear" aria-label="حذف کد تخفیف">×</button>':''}</div>${data.coupon?.message?`<small class="nxf-cart-coupon-message ${data.coupon.valid?'success':'error'}">${escapeHtml(data.coupon.message)}</small>`:''}</div></section><section class="nxf-cart-summary"><div class="nxf-cart-summary-art"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 19 23 27 32 10 41 27 52 19 48 43H16Z"/><path d="M16 48h32M20 53h24"/></svg></div><div class="nxf-cart-summary-main"><h2>خلاصه سفارش</h2><div class="nxf-cart-summary-row"><span>جمع کل قبل از تخفیف</span><strong>${hasUnavailable?'نیازمند بررسی':cartMoney(data.subtotal||0)}</strong></div><div class="nxf-cart-summary-row"><span>تخفیف خودکار (${cartNum(ptsUsed)} امتیاز)</span><strong>${hasUnavailable?'—':`− ${cartMoney(data.discount||0)}`}</strong></div><div class="nxf-cart-summary-row total"><span>مبلغ نهایی قابل پرداخت</span><strong>${hasUnavailable?'پس از بررسی':cartMoney(data.total||0)}</strong></div>${earnEst>0?`<div class="nxf-cart-summary-row" style="color:#9d6812;font-size:11px"><span>امتیاز جدید از این خرید</span><strong>+ ${cartNum(earnEst)} امتیاز</strong></div>`:''}</div></section><section class="nxf-cart-delivery"><h2>اطلاعات تحویل</h2><p>اطلاعات لازم برای هر محصول را وارد کنید. فیلدها مطابق تنظیمات همان محصول هستند.</p>${items.map(item=>`<div class="nxf-cart-delivery-item"><strong>${escapeHtml(item.name)}</strong>${cartDeliveryFields(item)}</div>`).join('')}</section><section class="nxf-cart-payments"><h2>روش پرداخت</h2><div class="nxf-cart-payment-grid">${cartPaymentOption('card_to_card','کارت به کارت','<span class="nxf-pay-icon"><svg viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="4"/><path d="M4 13h24M8 20h6"/></svg></span>',cardEnabled,data.card_to_card_reason||'ارسال رسید و تأیید مدیر')}${cartPaymentOption('wallet','اعتبار نکسا','<span class="nxf-pay-icon"><svg viewBox="0 0 32 32"><rect x="3" y="8" width="26" height="19" rx="4"/><path d="M4 12h24M21 19h4"/></svg></span>',walletEnabled,`موجودی: ${cartMoney(wallet)}`)}${cartPaymentOption('online','پرداخت آنلاین','<span class="nxf-pay-icon"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="M4 16h24M16 4c4 4 4 20 0 24M16 4c-4 4-4 20 0 24"/></svg></span>',false,'درگاه چندمحصولی فعال نیست')}${cartPaymentOption('ton','پرداخت با TON','<span class="nxf-pay-icon"><svg viewBox="0 0 32 32"><path d="M16 3 28 9.5 16 29 4 9.5 16 3Z"/><path d="M4 9.5h24M16 3v26"/></svg></span>',false,'پرداخت سبد با TON فعال نیست')}</div>${data.checkout_block_reason?`<div class="nxf-cart-warning nxf-cart-payment-notice">${escapeHtml(data.checkout_block_reason)}</div>`:''}</section><label class="nxf-cart-terms"><input id="nxf-cart-terms" type="checkbox"><span>با قوانین و شرایط استفاده موافقم.</span></label><div class="nxf-cart-checkout-sticky"><button class="nxf-cart-primary" data-action="cart-checkout" ${(!total||hasUnavailable||(!cardEnabled&&!walletEnabled)||!data.checkout_ready||!state.cartPaymentMethod)?'disabled':''}><span>ثبت سفارش و پرداخت</span><b>🔒</b></button><small>قیمت و موجودی هنگام ثبت نهایی دوباره از سرور بررسی می‌شوند.</small></div></div></section>`}
async function renderCart(){const view=$('#view');if(!view)return;view.innerHTML=`<section class="nxf-cart-page"><div class="nxf-cart-skeleton">در حال دریافت سبد خرید…</div></section>`;try{const d=await getCartSnapshot();state.cart=d.cart||null;if(!state.cart||!Array.isArray(state.cart.items)||!state.cart.items.length){renderCartEmpty();return}renderCartPopulated(state.cart)}catch(e){view.innerHTML=`<section class="nxf-cart-page">${cartHeader()}<div class="nxf-cart-error"><strong>سبد خرید بارگذاری نشد</strong><p>${escapeHtml(e.message||'خطای ارتباط با فروشگاه')}</p><button class="nxf-cart-primary" data-action="cart-retry">تلاش دوباره</button></div></section>`}}
async function addProductToCart(productId,openAfter=false){if(!productId||state.cartBusy)return false;state.cartBusy=true;try{const d=await cartRequest('/api/miniapp/cart/items',{method:'POST',body:{product_id:productId,operation:'add',quantity:1}});state.cart=d.cart||null;showToast(openAfter?'محصول آماده ادامه خرید مستقیم است.':'محصول به سبد خرید اضافه شد.');if(openAfter)openCart();return true;}catch(e){showToast(e.message||'افزودن محصول انجام نشد.');return false;}finally{state.cartBusy=false}}
async function changeCartQuantity(productId,quantity){if(!productId||quantity<1||state.cartBusy)return;state.cartBusy=true;try{await cartRequest('/api/miniapp/cart/items',{method:'POST',body:{product_id:productId,operation:'set',quantity}});await renderCart()}catch(e){showToast(e.message||'تغییر تعداد انجام نشد.')}finally{state.cartBusy=false}}
async function removeCartItem(productId){if(!productId||state.cartBusy)return;state.cartBusy=true;try{await cartRequest(`/api/miniapp/cart/items/${productId}`,{method:'DELETE'});await renderCart();showToast('محصول از سبد حذف شد.')}catch(e){showToast(e.message||'حذف محصول انجام نشد.')}finally{state.cartBusy=false}}
async function applyCartCoupon(explicitCode){if(state.cartBusy)return;const input=$('#nxf-cart-coupon-input'),code=explicitCode===undefined?(input?.value||'').trim():explicitCode;state.cartBusy=true;try{await cartRequest('/api/miniapp/cart/coupon',{method:'POST',body:{code}});await renderCart();showToast(code?'کد تخفیف بررسی و اعمال شد.':'کد تخفیف حذف شد.')}catch(e){showToast(e.message||'بررسی کد تخفیف انجام نشد.')}finally{state.cartBusy=false}}
function collectCartDetails(){const result={};$$('[data-cart-details]').forEach(el=>{const pid=String(el.dataset.productId||'');if(!pid)return;result[pid]=result[pid]||{};result[pid][el.dataset.fieldKey||'_plain']=String(el.value||'').trim()});return result}
async function submitCartCheckout(){if(state.cartBusy)return;const terms=$('#nxf-cart-terms');if(!terms?.checked){showToast('برای ثبت سفارش، پذیرش قوانین الزامی است.');return}const invalidField=$$('[data-cart-details]').find(el=>!el.checkValidity()||(el.required&&!String(el.value||'').trim()));if(invalidField){invalidField.focus();invalidField.reportValidity?.();showToast('اطلاعات تحویل را کامل و معتبر وارد کنید.');return}if(!state.cartPaymentMethod){showToast('در حال حاضر روش پرداخت معتبری برای این سبد فعال نیست.');return}const button=$('[data-action="cart-checkout"]');if(button){button.disabled=true;button.classList.add('loading')}state.cartBusy=true;try{const d=await cartRequest('/api/miniapp/cart/checkout',{method:'POST',body:{payment_method:state.cartPaymentMethod,accepted_terms:true,delivery_details:collectCartDetails()}});renderCartCheckoutResult(d)}catch(e){showToast(e.message||'ثبت سفارش انجام نشد.');if(button){button.disabled=false;button.classList.remove('loading')}}finally{state.cartBusy=false}}
function renderCartCheckoutResult(data){const view=$('#view');const codes=Array.isArray(data.order_codes)?data.order_codes:[];const card=data.payment||{};const wallet=data.payment_method==='wallet';view.innerHTML=`<section class="nxf-cart-page nxf-cart-result-page">${cartHeader()}<div class="nxf-cart-result"><div class="nxf-cart-result-mark">${wallet?'✓':'▣'}</div><h2>${wallet?'پرداخت با اعتبار نکسا ثبت شد':'سفارش شما ثبت شد'}</h2><p>${wallet?'مبلغ از اعتبار کیف پول کسر شد. تحویل طبق وضعیت سفارش پیگیری می‌شود.':'برای تکمیل پرداخت، مبلغ را به کارت اعلام‌شده واریز کنید و تصویر رسید را در گفت‌وگوی ربات ارسال کنید. تأیید پرداخت فقط پس از بررسی مدیر انجام می‌شود.'}</p><div class="nxf-cart-result-box"><small>کد سفارش</small><strong>${codes.map(escapeHtml).join(' ، ')}</strong><small>مبلغ نهایی</small><strong>${cartMoney(data.total||0)}</strong>${wallet?`<small>موجودی باقی‌مانده</small><strong>${cartMoney(data.wallet_balance||0)}</strong>`:`<small>شماره کارت</small><strong>${escapeHtml(card.card_number||'اطلاعات کارت در تنظیمات موجود نیست')}</strong><small>به نام</small><strong>${escapeHtml(card.card_owner||'')}</strong><small>${escapeHtml(card.instructions||'پس از پرداخت، رسید را در گفت‌وگوی ربات ارسال کنید.')}</small>`}</div><button class="nxf-cart-primary" data-action="cart-result-home">بازگشت به فروشگاه</button><small>شماره سفارش‌ها در بخش «سفارش‌ها» نیز قابل پیگیری هستند.</small></div></section>`;const viewEl=$('#view');if(viewEl)viewEl.scrollTop=0}

async function copyTextToClipboard(value){
 const textValue=String(value||'');
 if(!textValue)throw new Error('empty');
 if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
  try{await navigator.clipboard.writeText(textValue);return true}catch(_){/* Try the WebView-compatible fallback below. */}
 }
 const field=document.createElement('textarea');field.value=textValue;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';field.style.left='-9999px';document.body.appendChild(field);field.select();field.setSelectionRange(0,field.value.length);
 let copied=false;try{copied=document.execCommand('copy')}catch(_){}field.remove();if(!copied)throw new Error('copy-unavailable');return true;
}
function clickAction(target){const action=target.dataset.action;if(!action)return;
 if(action==='orders-filter'){state.ordersFilter=target.dataset.filter||'all';state.ordersPage=1;renderOrders();return}
 if(action==='orders-search'){state.ordersSearch=String($('[data-orders-search]')?.value||'').trim();state.ordersPage=1;renderOrders();return}
 if(action==='orders-page'){state.ordersPage=Math.max(1,Number(target.dataset.page)||1);renderOrders();return}
 if(action==='orders-retry'){renderOrders();return}
 if(action==='order-detail'){openOrderDetail(Number(target.dataset.id)||0,target.dataset.type||'order');return}
 if(action==='order-detail-close'){state.ordersDetailToken++;target.closest('.nxf-order-modal')?.remove();return}
 if(action==='order-detail-retry'){openOrderDetail(Number(target.dataset.id)||0,target.dataset.type||'order');return}
 if(action==='orders-copy'){const value=target.dataset.copy||'';const copied=()=>showToast('شناسه سفارش کپی شد.');if(navigator.clipboard?.writeText){navigator.clipboard.writeText(value).then(copied).catch(()=>showToast('کپی شناسه در این محیط در دسترس نیست.'))}else showToast('کپی شناسه در این محیط در دسترس نیست.');return}
 if(action==='retry'){location.reload();return}
 if(action==='service'||action==='special-service'){setPage('store',{category:target.dataset.category});return}
 if(action==='bulk-toggle'){const k=target.dataset.svc;state.bulk.openBySvc[k]=!state.bulk.openBySvc[k];state.bulk.error='';if(state.bulk.openBySvc[k])r100BulkLoadConfig(k).then(()=>renderStore());renderStore();return}
 if(action==='bulk-add-one'){const k=target.dataset.svc,pid=Number(target.dataset.defPid)||0,inp=$('#nxf-bulk-one-'+k),val=String(inp?.value||'').trim();if(!val){showToast('لینک یا شناسه مقصد را وارد کنید.');return}state.bulk.draftInputBySvc[k]='';api('/api/miniapp/bulk/validate',{method:'POST',body:{service_key:k,destinations:[val]}}).then(res=>{const arr=state.bulk.itemsBySvc[k]||(state.bulk.itemsBySvc[k]=[]);const first=(res.items||[])[0];if(!first||!first.valid){state.bulk.error=first?.error||res.error||'مقصد معتبر نیست.';state.bulk.draftInputBySvc[k]=val;renderStore();return;}if(arr.some(x=>x.destination.toLowerCase()===first.destination.toLowerCase())){state.bulk.error='این مقصد قبلاً اضافه شده است.';renderStore();return;}arr.push({destination:first.destination,destination_type:first.destination_type,product_id:pid,quantity:1,settings:{}});r100BulkRefreshQuote(k);}).catch(e=>{state.bulk.error=e.message||'خطا در بررسی لینک';renderStore();});return}
 if(action==='bulk-parse-batch'){const k=target.dataset.svc,pid=Number(target.dataset.defPid)||0,ta=$('#nxf-bulk-batch-'+k),raw=String(ta?.value||'');state.bulk.batchInputBySvc[k]=raw;if(!raw.trim()){showToast('حداقل یک لینک وارد کنید.');return}api('/api/miniapp/bulk/validate',{method:'POST',body:{service_key:k,destinations:raw}}).then(res=>{const arr=state.bulk.itemsBySvc[k]||(state.bulk.itemsBySvc[k]=[]);const validItems=(res.items||[]).filter(x=>x.valid);validItems.forEach(it=>{if(!arr.some(x=>x.destination.toLowerCase()===it.destination.toLowerCase())){arr.push({destination:it.destination,destination_type:it.destination_type,product_id:pid,quantity:1,settings:{}});}});if(res.invalid_count>0){state.bulk.error=`${formatNumber(res.invalid_count)} مورد نامعتبر یا تکراری نادیده گرفته شد.`;}else{state.bulk.batchInputBySvc[k]='';state.bulk.error='';}r100BulkRefreshQuote(k);}).catch(e=>{state.bulk.error=e.message||'خطا در بررسی گروهی لینک‌ها';renderStore();});return}
 if(action==='bulk-clear-all'){const k=target.dataset.svc;state.bulk.itemsBySvc[k]=[];state.bulk.quotesBySvc[k]=null;state.bulk.error='';renderStore();return}
 if(action==='bulk-item-remove'){const k=target.dataset.svc,idx=Number(target.dataset.idx);const arr=state.bulk.itemsBySvc[k]||[];arr.splice(idx,1);r100BulkRefreshQuote(k);return}
 if(action==='bulk-pay-method'){state.bulk.payMethod=target.dataset.method||'wallet';renderStore();return}
 if(action==='bulk-terms-toggle'){state.bulk.terms=!state.bulk.terms;renderStore();return}
 if(action==='bulk-checkout'){const k=target.dataset.svc;if(state.bulk.busy)return;const items=(state.bulk.itemsBySvc[k]||[]).map(it=>({destination:it.destination,product_id:Number(it.product_id||0),quantity:Number(it.quantity||1),settings:it.settings||{}}));state.bulk.busy=true;state.bulk.error='';state.bulk.result=null;renderStore();const idem='blk_'+Date.now()+'_'+Math.random().toString(36).slice(2,8);api('/api/miniapp/bulk/checkout',{method:'POST',body:{service_key:k,items,payment_method:state.bulk.payMethod,accepted_terms:state.bulk.terms,idempotency_key:idem}}).then(res=>{state.bulk.busy=false;state.bulk.result=res;state.bulk.itemsBySvc[k]=[];state.bulk.quotesBySvc[k]=null;showToast('سفارش چندلینکی با موفقیت ثبت شد.');renderStore();}).catch(e=>{state.bulk.busy=false;state.bulk.error=e.message||'خطا در ثبت سفارش گروهی';renderStore();});return}
 if(action==='admin-bulk-retry'){const cid=Number(target.dataset.cid)||0,pid=Number(target.dataset.pid)||0;api('/api/miniapp/admin/bulk/child/'+cid+'/retry',{method:'POST',body:{parent_id:pid}}).then(()=>{showToast('تلاش مجدد برای زیرسفارش ثبت شد.');renderAdminHub('bulk');}).catch(e=>showToast(e.message||'خطا در تلاش مجدد'));return}
 if(action==='svc-select'){const svcKey=target.dataset.svc||'store';state.selectedProductByService[svcKey]=Number(target.dataset.id)||0;if(svcKey==='premium'){state.catMood='plan';state.catVisible=true;setTimeout(()=>{if(state.catMood==='plan'){state.catMood='idle';}},800);}if(svcKey==='boost'){state.boosterMood='point';state.boosterBubble='بسته بوست انتخاب شد!';setTimeout(()=>{if(state.boosterMood==='point'){state.boosterMood='idle';}},1100);}if(svcKey==='views'){state.sentinelMood='wings';state.sentinelBubble='جزئیات سرویس آماده بررسی است ✦';setTimeout(()=>{if(state.sentinelMood==='wings'){state.sentinelMood='idle';}},900);}if(svcKey==='gifts'){state.giftsBoxOpening=true;state.giftyMood='point';state.giftyBubble='انتخاب زیباییه!';if(state.giftsBoxTimer)clearTimeout(state.giftsBoxTimer);state.giftsBoxTimer=setTimeout(()=>{state.giftsBoxOpening=false;if(state.giftyMood==='point')state.giftyMood='idle';},1650);}renderStore();return}
 if(action==='gifts-box-tap'){state.giftsBoxOpening=true;state.giftyMood='point';state.giftyBubble='درِ جعبه هدیه باز شد!';if(state.giftsBoxTimer)clearTimeout(state.giftsBoxTimer);state.giftsBoxTimer=setTimeout(()=>{state.giftsBoxOpening=false;if(state.giftyMood==='point')state.giftyMood='idle';},1650);renderStore();return}
 if(action==='gifts-filter'){state.giftsFilter=target.dataset.filter||'all';renderStore();return}
 if(action==='fb-select-svc'){state.fbSelectedKey=target.dataset.key||'';state.fbPlan='';state.fbQuote=null;state.fbQuoteError='';state.fbSuccess='';state.fbMood='select';renderStore();return}
 if(action==='fb-select-plan'){state.fbPlan=target.dataset.plan||'';state.fbMood='select';renderStore();return}
 if(action==='fb-quote-calc'){r100FetchFacebookQuote();return}
 if(action==='fb-submit-order'){r100SubmitFacebookOrder();return}
 if(action==='fb-refresh-orders'){state.fbCatalog=null;r100LoadFacebookData(true);return}
 if(action==='admin-fb-save-provider'){
  const name=String($('#nxf-fb-adm-pname')?.value||'').trim(),adapter=String($('#nxf-fb-adm-padapter')?.value||'meta_marketing_v19'),url=String($('#nxf-fb-adm-purl')?.value||'').trim(),key=String($('#nxf-fb-adm-pkey')?.value||'').trim(),acct=String($('#nxf-fb-adm-pacct')?.value||'').trim(),active=!!$('#nxf-fb-adm-pactive')?.checked;
  api('/api/miniapp/admin/facebook/providers',{method:'POST',body:{name,adapter_type:adapter,base_url:url,api_key:key,ad_account_id:acct,is_active:active}}).then(()=>{showToast('تنظیمات Provider فیسبوک ذخیره شد.');renderAdminHub('facebook');}).catch(e=>showToast(e.message||'خطا در ذخیره Provider'));
  return;
 }
 if(action==='admin-fb-save-service'){
  const skey=target.dataset.key||'';
  const price=Number($('#nxf-fb-adm-price-'+skey)?.value||0),minB=Number($('#nxf-fb-adm-min-'+skey)?.value||0),maxB=Number($('#nxf-fb-adm-max-'+skey)?.value||0),active=!!$('#nxf-fb-adm-act-'+skey)?.checked;
  api('/api/miniapp/admin/facebook/services',{method:'POST',body:{service_key:skey,price_per_unit_toman:price,min_budget_toman:minB,max_budget_toman:maxB,is_active:active}}).then(()=>{showToast('سرویس فیسبوک به‌روزرسانی شد.');renderAdminHub('facebook');}).catch(e=>showToast(e.message||'خطا در ذخیره سرویس'));
  return;
 }
 if(action==='yt-svc-filter'){state.ytServiceKey=target.dataset.ytkey||'all';state.tubexMood='select';renderStore();setTimeout(()=>{if(state.tubexMood==='select')state.tubexMood='idle';},800);return}
 if(action==='admin-yt-toggle'){const pid=Number(target.dataset.id)||0,nextAct=target.dataset.active!=='1';api('/api/miniapp/admin/products/'+pid,{method:'PATCH',body:{active:nextAct}}).then(()=>{state.products=null;showToast('وضعیت سرویس یوتیوب ذخیره شد.');renderAdminHub('youtube');}).catch(e=>showToast(e.message||'خطا در تغییر وضعیت'));return}
 if(action==='admin-yt-price'){const pid=Number(target.dataset.id)||0,raw=String($('#nxf-adm-yt-price-'+pid)?.value||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();if(!/^[0-9]{1,10}$/.test(raw)){showToast('مبلغ معتبر وارد کنید.');return}api('/api/miniapp/admin/products/'+pid,{method:'PATCH',body:{price:Number(raw)}}).then(()=>{state.products=null;showToast('قیمت سرویس یوتیوب ذخیره شد.');renderAdminHub('youtube');}).catch(e=>showToast(e.message||'خطا در ذخیره قیمت'));return}
 if(action==='vpn-motion-toggle'){state.vpnCalmMotion=!state.vpnCalmMotion;renderStore();return}
 if(action==='vyra-tap'){state.vyraState='idle';state.vyraBubble='VYRA: اتصال پایدار بر اساس سرورهای فعال و سالم کنترل می‌شود.';renderStore();return}
 if(action==='vpn-tab'){state.vpnTab=target.dataset.tab||'store';if(state.vpnTab==='my_configs')r100VpnLoadSubs(true);if(state.vpnTab==='admin')r100VpnLoadAdmin(true);renderStore();return}
 if(action==='vpn-filter-country'){state.vpnCountry=target.dataset.country||'all';renderStore();return}
 if(action==='vpn-filter-proto'){state.vpnProtocol=target.dataset.proto||'all';renderStore();return}
 if(action==='vpn-plan-select'){const pid=Number(target.dataset.id)||0;state.selectedProductByService.configs=pid;state.vyraState='plan_select';state.vyraBubble='انتخاب هوشمندانه! جزئیات و قیمت نهایی آماده است.';renderStore();return}
 if(action==='vpn-plan-detail'){const pid=Number(target.dataset.id)||0;state.vpnDetailPlanId=state.vpnDetailPlanId===pid?0:pid;renderStore();return}
 if(action==='vpn-cart-add-plan'){const pid=Number(target.dataset.id)||0;if(!pid)return;const ex=state.vpnCart.find(x=>x.plan_id===pid);if(ex){ex.quantity=Math.min(5,ex.quantity+1);}else{state.vpnCart.push({plan_id:pid,quantity:1});}state.vyraState='plan_select';state.vyraBubble='پلن به سبد خرید کانفیگ اضافه شد.';renderStore();return}
 if(action==='vpn-cart-qty'){const pid=Number(target.dataset.id)||0,d=Number(target.dataset.delta)||0;const item=state.vpnCart.find(x=>x.plan_id===pid);if(item){item.quantity+=d;if(item.quantity<=0)state.vpnCart=state.vpnCart.filter(x=>x.plan_id!==pid);}renderStore();return}
 if(action==='vpn-buy-now'){r100VpnCheckout(Number(target.dataset.id)||0);return}
 if(action==='vpn-reveal-cfg'){const sid=Number(target.dataset.id)||0;state.vpnRevealSubId=state.vpnRevealSubId===sid?0:sid;renderStore();return}
 if(action==='vpn-toggle-qr'){const sid=Number(target.dataset.id)||0;state.vpnQrSubId=state.vpnQrSubId===sid?0:sid;renderStore();return}
 if(action==='vpn-toggle-guide'){const sid=Number(target.dataset.id)||0;state.vpnGuideSubId=state.vpnGuideSubId===sid?0:sid;state.vyraState='connection_support';state.vyraBubble='راهنمای نصب مطابق پروتکل اشتراک آماده است.';renderStore();return}
 if(action==='vpn-guide-os'){state.vpnGuideOs=target.dataset.os||'android';renderStore();return}
 if(action==='vpn-copy-cfg'){const val=target.dataset.cfg||'';if(val&&navigator.clipboard?.writeText){navigator.clipboard.writeText(val).then(()=>showToast('کانفیگ با موفقیت کپی شد.')).catch(()=>showToast('کپی در این محیط در دسترس نیست.'));}return}
 if(action==='vpn-download-cfg'){const val=target.dataset.cfg||'',fn=target.dataset.fn||'nexfai-config.txt';if(val){const blob=new Blob([val],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;a.click();}return}
 if(action==='vpn-renew-sub'){r100VpnRenew(Number(target.dataset.id)||0);return}
 if(action==='vpn-sub-support'){const code=target.dataset.code||'';state.vyraState='connection_support';setPage('support');setTimeout(()=>{const s=$('#nxf-sup-subject'),o=$('#nxf-sup-order');if(s)s.value='پشتیبانی اتصال کانفیگ '+code;if(o)o.value=code;},50);return}
 if(action==='vpn-admin-add-server'){r100VpnAdminSaveServer();return}
 if(action==='vpn-admin-add-plan'){r100VpnAdminSavePlan();return}
 if(action==='vpn-admin-deliver'){r100VpnAdminDeliver(Number(target.dataset.id)||0);return}

 if(action==='numi-tap'){state.numiMood='selection';state.numiBubble='شماره مجازی آماده انتخابه ✦';renderStore();return}
 if(action==='vn-country'){state.vnCountryIso=target.dataset.iso||'';state.numiMood='selection';state.numiBubble='حالا سرویس موردنظرت رو انتخاب کن';r100ScheduleVnQuote();renderStore();return}
 if(action==='vn-service'){state.vnServiceCode=target.dataset.code||'';state.numiMood='selection';state.numiBubble='نوع شماره رو مشخص کن';r100ScheduleVnQuote();renderStore();return}
 if(action==='vn-quality'){state.vnQualityType=target.dataset.quality||'standard';state.numiMood='selection';r100ScheduleVnQuote();renderStore();return}
 if(action==='vn-special'){state.vnSpecialId=Number(target.dataset.id)||0;state.vnQualityType='special';r100ScheduleVnQuote();renderStore();return}
 if(action==='vn-copy'){const val=target.dataset.copy||'';if(navigator.clipboard?.writeText){navigator.clipboard.writeText(val).then(()=>showToast('کپی شد.')).catch(()=>showToast('کپی در این محیط در دسترس نیست.'));}else showToast('کپی در این محیط در دسترس نیست.');return}
 if(action==='vn-otp-refresh'){const oid=Number(target.dataset.id)||0;state.numiMood='processing';api(`/api/miniapp/numbers/orders/${oid}/otp/refresh`,{method:'POST',body:{}}).then(res=>{if(res?.order){const idx=(state.vnOrders||[]).findIndex(x=>Number(x.id)===oid);if(idx>=0)state.vnOrders[idx]=res.order;if(res.order.otp_code){state.numiMood='message_received';state.numiBubble='پیام جدید دریافت شد!';}}showToast(res?.message||'وضعیت پیام بررسی شد.');renderStore();}).catch(e=>{state.numiMood='error';showToast(e.message||'خطا در بررسی پیام');renderStore();});return}
 if(action==='vn-change-number'){const oid=Number(target.dataset.id)||0;state.numiMood='processing';api(`/api/miniapp/numbers/orders/${oid}/change`,{method:'POST',body:{reason:'درخواست تعویض شماره توسط کاربر'}}).then(res=>{showToast(res?.message||'درخواست تعویض ثبت شد.');r100LoadVnData(true);}).catch(e=>{state.numiMood='error';showToast(e.message||'خطا در تعویض شماره');renderStore();});return}
 if(action==='vn-tab'){state.vnTab=target.dataset.tab||'buy';if(state.vnTab==='admin')r100LoadVnAdmin();renderStore();return}
 if(action==='vn-qty'){state.vnQty=Math.max(1,Math.min(20,Number(target.dataset.qty)||1));state.numiMood='multi';r100ScheduleVnMultiQuote();renderStore();return}
 if(action==='vn-add-item'){r100AddVnCartItem();return}
 if(action==='vn-del-item'){const idx=Number(target.dataset.idx);state.vnCartItems=(state.vnCartItems||[]).filter((_,i)=>i!==idx);r100ScheduleVnMultiQuote();renderStore();return}
 if(action==='vn-multi-checkout'){r100SubmitVnMultiCheckout();return}
 if(action==='vn-open-order'){const oid=Number(target.dataset.id)||0;state.vnActiveOrderId=oid;state.vnTab='manager';state.vnSessionInfo=null;r100LoadVnInbox(oid);renderStore();return}
 if(action==='vn-close-order'){state.vnActiveOrderId=0;state.vnActiveInbox=null;if(state.vnAutoPollTimer){clearInterval(state.vnAutoPollTimer);state.vnAutoPollTimer=null;state.vnAutoPollOn=false;}renderStore();return}
 if(action==='vn-auto-poll'){state.vnAutoPollOn=!state.vnAutoPollOn;if(state.vnAutoPollTimer){clearInterval(state.vnAutoPollTimer);state.vnAutoPollTimer=null;}if(state.vnAutoPollOn&&state.vnActiveOrderId){state.vnAutoPollTimer=setInterval(()=>{if(!document.hidden)r100RefreshVnOtp(state.vnActiveOrderId,true);},8000);}renderStore();return}
 if(action==='vn-session-check'||action==='vn-session-logout'){const oid=Number(target.dataset.id)||0;const act=action==='vn-session-logout'?'logout':'check';api(`/api/miniapp/numbers/orders/${oid}/session`,{method:'POST',body:{action:act}}).then(res=>{state.vnSessionInfo=res;showToast(res?.detail||'وضعیت نشست بررسی شد.');renderStore();}).catch(e=>showToast(e.message||'خطا در بررسی نشست'));return}
 if(action==='vn-support-send'){const oid=Number(target.dataset.id)||0;const msg=String($('#nxf-vn-sup-msg')?.value||'').trim();if(msg.length<4){showToast('توضیح مشکل را حداقل در 4 کاراکتر بنویسید.');return;}api(`/api/miniapp/numbers/orders/${oid}/support`,{method:'POST',body:{message:msg}}).then(res=>{showToast(res?.message||'تیکت پشتیبانی ثبت شد.');if($('#nxf-vn-sup-msg'))$('#nxf-vn-sup-msg').value='';}).catch(e=>showToast(e.message||'خطا در ثبت تیکت'));return}
 if(action==='vn-adm-save-settings'){r100SaveVnAdminSettings();return}
 if(action==='vn-adm-save-country'){r100SaveVnAdminCountry();return}
 if(action==='vn-adm-save-provider'){r100SaveVnAdminProvider();return}
 if(action==='advera-tap'){state.adveraMood='analyze';renderStore();setTimeout(()=>{if(state.adveraMood==='analyze'){state.adveraMood='idle';if(state.page==='store'&&state.category==='ads')renderStore();}},900);return}
 if(action==='ads-off-tab'){state.adsOffTab=target.dataset.atab||'order';renderStore();return}
 if(action==='ads-off-type'){state.adsOffType=target.dataset.atype||'channel';renderStore();return}
 if(action==='ads-off-cur'){state.adsOffCalcCur=target.dataset.cur||'TON';renderStore();return}
 if(action==='ads-off-svc'){const k=target.dataset.svc||'setup';const cur=Array.isArray(state.adsOffServices)?state.adsOffServices.slice():['setup'];const i=cur.indexOf(k);if(i>=0)cur.splice(i,1);else cur.push(k);state.adsOffServices=cur;renderStore();return}
 if(action==='ads-off-pick-plan'){state.adsOffCampName=target.dataset.pname||'';state.adsOffTab='order';renderStore();showToast(`پلن «${target.dataset.pname||''}» انتخاب شد`);return}
 if(action==='ads-off-submit'){
  const dest=String(state.adsOffDestLink||'').trim();
  const txt=String(state.adsOffText||'').trim();
  const bud=Number(state.adsOffBudget||0);
  const cpm=Number(state.adsOffCpm||0);
  if(!r100AdsCleanLinkOk(dest)){showToast('لطفاً لینک مقصد معتبر وارد کنید');return}
  if(!txt||txt.length>160){showToast('متن تبلیغ باید بین 1 تا 160 کاراکتر باشد');return}
  if(bud<=0){showToast('لطفاً بودجه معتبر وارد کنید');return}
  if(cpm<0.1){showToast('حداقل CPM رسمی تلگرام 0.1 TON است');return}
  const mode=target.dataset.mode||'quick';
  const pid=Number(target.dataset.id||9);
  const orderObj={
   id:`ADS-${String(Date.now()).slice(-6)}`,
   date:new Date().toLocaleDateString('en-US'),
   title:String(state.adsOffCampName||'کمپین تبلیغات رسمی').trim()||'کمپین تبلیغات رسمی',
   dest,
   budget:bud,
   cpm,
   status:'pending_payment',
   report:null
  };
  if(!Array.isArray(state.adsCampaigns)) state.adsCampaigns=[];
  state.adsCampaigns.unshift(orderObj);
  if(mode==='cart'){
   if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:`تبلیغات رسمی: ${orderObj.title}`,price:0,quantity:1,meta:orderObj});}catch(_){}}
   showToast('سفارش تبلیغات به سبد خرید اضافه شد');
   state.page='cart';
   if(typeof render==='function') render();
   return;
  }
  state.adsOffTab='orders';
  renderStore();
  showToast(`سفارش ${orderObj.id} ثبت شد (در انتظار پرداخت)`);
  return;
 }
 if(action==='ads-pick-emoji-tg'){
  const packSlug=String(state.adsV3PackName||'').replace(/[^A-Za-z0-9_]/g,'').slice(0,48);
  const draftPayload={
   target:state.adsV3Target||'channel',
   link:String(state.adsV3Link||'').trim(),
   text:String(state.adsV3Text||'').trim(),
   keywords:String(state.adsV3Keywords||'').trim(),
   emojiPack:packSlug,
   emojiInput:String(state.adsV3EmojiInput||'').trim(),
   savedAt:Date.now()
  };
  try{localStorage.setItem('nxf_ads_emoji_draft_v1',JSON.stringify(draftPayload));}catch(_){}
  const botU=String(state.bootstrap?.bot_username||window.__NXF_BOT_USERNAME__||'').replace(/^@/,'').trim();
  const startParam=packSlug?`pick_emoji_${packSlug}`:'pick_emoji';
  const deepLink=botU?`https://t.me/${botU}?start=${startParam}`:'';
  try{
   if(deepLink&&window.Telegram&&window.Telegram.WebApp&&typeof window.Telegram.WebApp.openTelegramLink==='function'){
    window.Telegram.WebApp.openTelegramLink(deepLink);
    showToast('درفت تبلیغ ذخیره شد؛ در حال انتقال به چت ربات...');
    return;
   }
  }catch(_){}
  state.adsV3CustomEmoji={
   id:'tg_pending',
   glyph:'✨',
   label:packSlug?`در انتظار ارسال ایموجی از پک ${packSlug} در چت ربات`:'در انتظار ارسال ایموجی در چت ربات',
   value:startParam
  };
  showToast(packSlug?`درفت ذخیره شد (${packSlug})؛ در ربات واقعی به چت منتقل می‌شوید تا ایموجی واقعی را بفرستید`:'درفت ذخیره شد؛ در ربات واقعی به چت منتقل می‌شوید تا ایموجی واقعی را بفرستید');
  renderStore();
  return;
 }
 if(action==='ads-apply-emoji-inp'){
  const inp=document.getElementById('nxf-ad-emj-inp');
  const raw=String(inp?inp.value:state.adsV3EmojiInput||'').trim();
  state.adsV3EmojiInput=raw;
  const isId=/^\d{10,24}$/.test(raw);
  const packMatch=raw.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/addemoji\/([A-Za-z0-9_]{3,})/i);
  if(!isId&&!packMatch){
   showToast('لینک پک (t.me/addemoji/...) یا شناسه عددی معتبر (10 تا 24 رقم انگلیسی) وارد کنید');
   if(inp) inp.focus();
   return;
  }
  if(isId){
   state.adsV3PackItems=[];
   state.adsV3PackNotice='';
   state.adsV3CustomEmoji={id:raw,glyph:'✨',label:'شناسه ایموجی پرمیوم ثبت شد',value:raw};
   showToast(`شناسه ایموجی ${raw} ثبت شد`);
   renderStore();
   return;
  }
  const packName=packMatch[1];
  state.adsV3PackName=packName;
  state.adsV3PackItems=[];
  state.adsV3PackLoading=true;
  state.adsV3PackNotice='';
  state.adsV3CustomEmoji={id:`pack_${packName}`,glyph:'✨',label:`پک ${packName} ثبت شد`,value:raw};
  renderStore();
  fetch(`/api/miniapp/tg/emoji-pack?name=${encodeURIComponent(packName)}`,{cache:'no-store'})
   .then(r=>{if(!r.ok)throw new Error('pack_fetch_failed');return r.json();})
   .then(data=>{
    const items=Array.isArray(data?.stickers)?data.stickers:(Array.isArray(data?.items)?data.items:[]);
    state.adsV3PackLoading=false;
    if(items.length){
     state.adsV3PackItems=items;
     state.adsV3PackNotice='';
     showToast(`${items.length} ایموجی از پک ${packName} بارگذاری شد`);
    }else{
     state.adsV3PackNotice=`پک ${packName} معتبر است اما موردی از سرور دریافت نشد.`;
    }
    renderStore();
   })
   .catch(()=>{
    state.adsV3PackLoading=false;
    state.adsV3PackNotice=`لینک پک «${packName}» تایید شد. پس از اتصال اندپوینت /api/miniapp/tg/emoji-pack روی سرور (با متد getStickerSet)، تمام ایموجی‌های واقعی این پک همین‌جا برای انتخاب نمایش داده می‌شوند.`;
    renderStore();
   });
  return;
 }
 if(action==='ads-fetch-bot-emojis'){
  const headers={};
  try{if(window.Telegram&&window.Telegram.WebApp&&window.Telegram.WebApp.initData)headers['X-Telegram-Init-Data']=window.Telegram.WebApp.initData;}catch(_){}
  fetch('/api/miniapp/tg/user-emojis',{cache:'no-store',headers})
   .then(r=>{if(!r.ok)throw new Error('offline');return r.json();})
   .then(data=>{
    const items=Array.isArray(data?.items)?data.items:[];
    state.adsV3BotEmojis=items;
    if(items.length){
     const first=items[0];
     state.adsV3CustomEmoji={id:String(first.custom_emoji_id),glyph:first.glyph||first.emoji||'✨',label:`دریافت‌شده از ربات (${first.custom_emoji_id})`,value:String(first.custom_emoji_id)};
     showToast(`${items.length} ایموجی پرمیوم از ربات دریافت شد`);
    }else{
     showToast('هنوز ایموجی پرمیومی به چت ربات ارسال نکرده‌اید');
    }
    renderStore();
   })
   .catch(()=>{
    showToast('در حالت پیش‌نمایش؛ پس از اتصال bot.py همه ایموجی‌های ارسالی مستقیم نمایش داده می‌شوند');
   });
  return;
 }
 if(action==='ads-clear-bot-emojis'){
  state.adsV3BotEmojis=[];
  const headers={};
  try{if(window.Telegram&&window.Telegram.WebApp&&window.Telegram.WebApp.initData)headers['X-Telegram-Init-Data']=window.Telegram.WebApp.initData;}catch(_){}
  fetch('/api/miniapp/tg/user-emojis',{method:'DELETE',headers}).catch(()=>{});
  showToast('لیست ایموجی‌های دریافت‌شده پاک شد');
  renderStore();
  return;
 }
 if(action==='ads-pick-pack-item'){
  const id=target.dataset.eid||'';
  const glyph=target.dataset.eglyph||'✨';
  const label=target.dataset.elabel||'ایموجی پرمیوم';
  const thumb=target.dataset.ethumb||'';
  state.adsV3CustomEmoji={id,glyph,thumb,label,value:id};
  showToast(`ایموجی پرمیوم با شناسه ${id} انتخاب شد`);
  renderStore();
  return;
 }
 if(action==='ads-pick-emoji-preset'){
  const id=target.dataset.eid||'preset_sparkle';
  const glyph=target.dataset.eglyph||'✨';
  const label=target.dataset.elabel||'ایموجی محبوب';
  state.adsV3CustomEmoji={id,glyph,label,value:id};
  showToast(`ایموجی «${label}» ${glyph} انتخاب شد`);
  renderStore();
  return;
 }
 if(action==='ads-clear-emoji'){
  state.adsV3CustomEmoji=null;
  state.adsV3EmojiInput='';
  state.adsV3PackItems=[];
  state.adsV3PackNotice='';
  state.adsV3PackName='';
  showToast('ایموجی سفارشی حذف شد');
  renderStore();
  return;
 }
 if(action==='ads-toggle-opt'){if(state.adsV3Target==='search'){showToast('در تبلیغ سرچ تلگرام هیچ افزونه‌ای (متن، ایموجی، لوگو، عکس یا ویدیو) پشتیبانی نمی‌شود');return}const o=target.dataset.opt;if(o==='emoji')state.adsOptEmoji=!state.adsOptEmoji;if(o==='profile')state.adsOptProfile=!state.adsOptProfile;if(o==='banner'){state.adsOptBanner=!state.adsOptBanner;if(state.adsOptBanner&&state.adsOptVideo){state.adsOptVideo=false;showToast('در تبلیغات رسمی تلگرام فقط تصویر یا ویدیو انتخاب می‌شود');}}if(o==='video'){state.adsOptVideo=!state.adsOptVideo;if(state.adsOptVideo&&state.adsOptBanner){state.adsOptBanner=false;showToast('در تبلیغات رسمی تلگرام فقط ویدیو یا تصویر انتخاب می‌شود');}}renderStore();return}
 if(action==='ads-banner-pct'){state.adsOptBannerPct=Number(target.dataset.pct||50);renderStore();return}
 if(action==='ads-video-pct'){state.adsOptVideoPct=Number(target.dataset.pct||70);renderStore();return}
 if(action==='ads-set-cpm'){state.adsBaseCpm=String(target.dataset.cpm||'0.10');renderStore();return}
 if(action==='ads-set-min-ton'){const c=r100AdsCalc();state.adsViews=String(c.minViews);renderStore();showToast(`تعداد نمایش روی حداقل کمپین 1 TON (${formatNumber(c.minViews)} نمایش) تنظیم شد`);return}
 if(action==='ads-set-views'){const _req=Math.max(1000,Math.floor(Number(target.dataset.views||10000)||10000));state.adsViews=String(_req);const _c=r100AdsCalc();if(_c.belowMinTon){state.adsViews=String(_c.minViews);showToast(`حداقل سفارش تبلیغات 1 TON است؛ روی ${formatNumber(_c.minViews)} نمایش تنظیم شد`);}renderStore();return}
 if(action==='rx3-step'){state.rxV3Step=Math.max(1,Math.min(3,Number(target.dataset.rstep||1)));renderStore();try{window.scrollTo({top:0,behavior:'smooth'});}catch(_){}return}
 if(action==='ads3-step'){const _sy=window.scrollY||0;const _vw=document.getElementById('view');const _vs=_vw?_vw.scrollTop:0;state.adsV3Step=Math.max(1,Math.min(3,Number(target.dataset.astep||1)));renderStore();requestAnimationFrame(()=>{try{window.scrollTo({top:_sy,behavior:'instant'});if(_vw)_vw.scrollTop=_vs;}catch(_){}});return}
 if(action==='ads3-tab'){const _sy=window.scrollY||0;const _vw=document.getElementById('view');const _vs=_vw?_vw.scrollTop:0;state.adsV3Tab=target.dataset.atab||'ads';renderStore();requestAnimationFrame(()=>{try{window.scrollTo({top:_sy,behavior:'instant'});if(_vw)_vw.scrollTop=_vs;}catch(_){}});return}
 if(action==='ads3-target'){const _sy=window.scrollY||0;const _vw=document.getElementById('view');const _vs=_vw?_vw.scrollTop:0;const t=target.dataset.atgt||'channel';state.adsV3Target=t;state.adsV3Format=t==='search'?'search':'text';if(t==='search'){state.adsOptEmoji=false;state.adsOptProfile=false;state.adsOptBanner=false;state.adsOptVideo=false;}else if(t==='bot'){state.adsOptBanner=false;state.adsOptVideo=false;}renderStore();requestAnimationFrame(()=>{try{window.scrollTo({top:_sy,behavior:'instant'});if(_vw)_vw.scrollTop=_vs;}catch(_){}});return}
 if(action==='ads3-format'){state.adsV3Format=target.dataset.afmt||'text';renderStore();return}
 if(action==='ads3-set-budget'){state.adsV3Budget=String(target.dataset.ab||1);renderStore();return}
 if(action==='ads3-quick'||action==='ads3-cart'){const lEl=document.getElementById('nxf-ad3-link');const tEl=document.getElementById('nxf-ad3-text');const kEl=document.getElementById('nxf-ad3-kw');const bEl=document.getElementById('nxf-ad3-budget');const lnk=String(lEl?lEl.value:state.adsV3Link||'').trim();const tgt=state.adsV3Target||'channel';const fmt=state.adsV3Format||(tgt==='search'?'search':'text');const txt=String(tEl?tEl.value:state.adsV3Text||'').trim();const kw=String(kEl?kEl.value:state.adsV3Keywords||'').trim();const bNum=parseFloat(String(bEl?bEl.value:state.adsV3Budget||'1').replace(/,/g,'.'))||0;state.adsV3Link=lnk;state.adsV3Text=txt;state.adsV3Keywords=kw;state.adsV3Budget=String(bNum);if(!/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]{3,}$/i.test(lnk)&&!/^@[A-Za-z0-9_]{4,}$/.test(lnk)){showToast('لطفاً لینک معتبر کانال یا ربات تلگرام وارد کنید');if(lEl)lEl.focus();return}if(tgt==='search'){if(!kw){showToast('لطفاً حداقل یک کلمه کلیدی برای تبلیغ سرچ وارد کنید');if(kEl)kEl.focus();return}}else{if(!txt||txt.length>160){showToast('متن تبلیغ باید بین 1 تا 160 کاراکتر باشد');if(tEl)tEl.focus();return}}const _adCalc=r100AdsCalc();if(_adCalc.belowMinTon||_adCalc.totalTon<0.9999){showToast(`حداقل سفارش تبلیغات 1 TON است (حداقل ${formatNumber(_adCalc.minViews)} نمایش انتخاب کنید)`);const _vEl=document.getElementById('nxf-ad3-views');if(_vEl)_vEl.focus();return}const tmn=_adCalc.totalToman;const _finalTon=_adCalc.totalTon;const pid=Number(target.dataset.id||10);if(action==='ads3-cart'){if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:`تبلیغات رسمی (${tgt==='bot'?'ربات':tgt==='search'?'سرچ':'کانال'}) · ${r100FmtTon(_finalTon)} TON`,price:tmn,quantity:1,meta:{target:tgt,format:fmt,link:lnk,text:txt,keywords:kw,budgetTon:_finalTon,views:_adCalc.views,finalCpm:_adCalc.finalCpm}});}catch(_){}}showToast('کمپین تبلیغاتی به سبد خرید اضافه شد');state.page='cart';if(typeof render==='function')render();return}showToast(`سفارش سریع کمپین ثبت شد: ${r100FmtTon(_finalTon)} TON ≈ ${formatNumber(tmn)} تومان`);return}
 if(action==='ads-v2-tab'){state.adsV2Tab=target.dataset.atab||'create';renderStore();return}
 if(action==='ads-media'){state.adsMediaType=target.dataset.mtype||'text';renderStore();return}
 if(action==='ads-set-views'){state.adsViewsDraft=String(Math.max(15000,Number(target.dataset.aviews||15000)));renderStore();return}
 if(action==='ads-final-quick'||action==='ads-final-cart'){
  const lnkEl=document.getElementById('nxf-ad-link-inp');
  const txtEl=document.getElementById('nxf-ad-text-inp');
  const vwEl=document.getElementById('nxf-ad-views-inp');
  const tgEl=document.getElementById('nxf-ad-targets-inp');
  const lnk=String(lnkEl?lnkEl.value:state.adsDestLink||'').trim();
  const txt=String(txtEl?txtEl.value:state.adsText||'').trim();
  const tg=String(tgEl?tgEl.value:state.adsTargetChannels||'').trim();
  const v=Math.floor(Number(String(vwEl?vwEl.value:state.adsViewsDraft||'15000').replace(/[^\d]/g,''))||0);
  state.adsDestLink=lnk;state.adsText=txt;state.adsTargetChannels=tg;state.adsViewsDraft=String(v||15000);
  const okLnk=/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]{3,}$/i.test(lnk)||/^@[A-Za-z0-9_]{4,}$/.test(lnk);
  if(!okLnk){showToast('لطفاً لینک معتبر کانال، پست یا ربات تلگرام را وارد کنید');if(lnkEl)lnkEl.focus();return}
  if(!txt||txt.length<8){showToast('متن تبلیغ باید حداقل 8 کاراکتر باشد');if(txtEl)txtEl.focus();return}
  if(txt.length>160){showToast('متن تبلیغ نباید بیشتر از 160 کاراکتر باشد');if(txtEl)txtEl.focus();return}
  if(/\r|\n/.test(txt)){showToast('در تبلیغات رسمی تلگرام استفاده از خط جدید مجاز نیست');if(txtEl)txtEl.focus();return}
  if(v<15000||v>1000000){showToast('تعداد ویو تبلیغات باید بین 15,000 تا 1,000,000 باشد');if(vwEl)vwEl.focus();return}
  const mt=state.adsMediaType||'text';
  const tot=r100AdsCalcPrice(v,mt);
  const pid=Number(target.dataset.id||9);
  const ml=mt==='video'?'ویدیو 16:9':(mt==='image'?'تصویر 16:9':'متن ساده');
  if(!Array.isArray(state.adsCampaigns))state.adsCampaigns=[];
  state.adsCampaigns.unshift({title:lnk,dest:lnk,text:txt,views:v,media_label:ml,price:tot,status:'review',status_label:'در حال بررسی'});
  if(action==='ads-final-cart'){
   if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:`تبلیغات رسمی تلگرام (${formatNumber(v)} ویو · ${ml})`,price:tot,quantity:1,meta:{dest:lnk,text:txt,views:v,media:mt,targets:tg}});}catch(_){}}
   showToast(`کمپین تبلیغات رسمی (${formatNumber(v)} ویو) به سبد خرید اضافه شد`);
   state.page='cart';if(typeof render==='function')render();return;
  }
  state.adsV2Tab='campaigns';showToast(`کمپین رسمی با ${formatNumber(v)} ویو ثبت و به صف بررسی ارسال شد`);renderStore();return;
 }
 if(action==='ads-dest'){state.adsDestType=target.dataset.dest||'channel';state.adsValidationError='';state.adsQuote=null;state.adveraMood='focus';renderStore();return}
 if(action==='ads-mode'){state.adsMode=target.dataset.mode||'customer_managed';state.adsValidationError='';state.adsQuote=null;renderStore();return}
 if(action==='ads-tone'){state.adsTone=target.dataset.tone||'رسمی';renderStore();return}
 if(action==='ads-use-suggestion'){const idx=Number(target.dataset.idx);const s=state.adsSuggestions[idx];if(s){state.adsText=s;state.adsValidationError='';state.adveraMood='focus';renderStore();}return}
 if(action==='ads-suggest'){r100SuggestAdsCopy();return}
 if(action==='ads-add-target'){const raw=String(state.adsTargetInput||'').trim();if(raw){state.adsTargets=Array.from(new Set([...(state.adsTargets||[]),raw]));state.adsTargetInput='';state.adsValidationError='';renderStore();}return}
 if(action==='ads-del-target'){const idx=Number(target.dataset.idx);state.adsTargets=(state.adsTargets||[]).filter((_,i)=>i!==idx);renderStore();return}
 if(action==='ads-validate'){r100ValidateAds();return}
 if(action==='ads-submit'){r100SubmitAdsCampaign();return}
 if(action==='ads-filter'){state.adsFilterStatus=target.dataset.status||'all';renderStore();return}
 if(action==='ads-retry-config'){state.adsConfig=null;r100LoadAdsConfig(true);return}
 if(action==='views-link-clear'){state.viewsLinkInput='';const inp=document.getElementById('nxf-snt-link-input');if(inp)inp.value='';renderStore();return}
 if(action==='rx-dest'){state.rxDestType=target.dataset.dest==='group'?'group':'channel';state.reactorMood='heart';renderStore();return}
 if(action==='rx-tier'){const t=target.dataset.tier;state.rxServiceTier=(t==='premium'||t==='star')?t:'normal';state.rxSelectedEmoji='';state.rxSuccess=null;state.reactorMood=state.rxServiceTier==='star'?'star':(state.rxServiceTier==='premium'?'heart':'idle');renderStore();return}
 if(action==='rx-filter'){state.rxFilter=target.dataset.filter||'all';renderStore();return}
 if(action==='rx-sort'){state.rxSort=target.dataset.sort||'admin';renderStore();return}
 if(action==='rx-step'){const d=Number(target.dataset.delta)||0,mn=Number(target.dataset.min||1),mx=Number(target.dataset.max||100000),pid=Number(target.dataset.pid||0),cur=Number(r100NormalizeDigits(state.rxCustomQty)||mn)||mn,nxt=Math.max(mn,Math.min(mx,cur+d));state.rxCustomQty=String(nxt);r100ScheduleRxQuote(pid,nxt);renderStore();return}
 if(action==='admin-rx-discover'){state.adminRxBusy=true;renderAdminHub('reactions');api('/api/miniapp/admin/reactions/discover',{method:'POST',body:{}}).then(r=>{state.adminRxBusy=false;state.adminRxDiscovered=r;renderAdminHub('reactions');}).catch(e=>{state.adminRxBusy=false;showToast(e.message||'خطا در دریافت فهرست واکنش‌ها');renderAdminHub('reactions');});return}
 if(action==='admin-rx-fill'){const em=target.dataset.emoji||'',nm=target.dataset.name||'';const idEl=$('#nxf-rx-adm-id'),nmEl=$('#nxf-rx-adm-name');if(idEl)idEl.value=em;if(nmEl)nmEl.value=nm;showToast('اطلاعات واکنش در فرم قرار گرفت.');return}
 if(action==='admin-rx-create'){
  const payload={
   name:String($('#nxf-rx-adm-name')?.value||'').trim(),
   reaction_type:String($('#nxf-rx-adm-tier')?.value||'normal'),
   reaction_id:String($('#nxf-rx-adm-id')?.value||'').trim(),
   custom_emoji_id:String($('#nxf-rx-adm-ceid')?.value||'').trim(),
   sales_model:String($('#nxf-rx-adm-model')?.value||'single'),
   price:Number(r100NormalizeDigits($('#nxf-rx-adm-price')?.value||0))||0,
   unit_price_toman:Number(r100NormalizeDigits($('#nxf-rx-adm-unit')?.value||0))||0,
   min_qty:Number(r100NormalizeDigits($('#nxf-rx-adm-min')?.value||10))||10,
   max_qty:Number(r100NormalizeDigits($('#nxf-rx-adm-max')?.value||10000))||10000,
   supplier_name:String($('#nxf-rx-adm-sup')?.value||'').trim(),
   supplier_service_id:String($('#nxf-rx-adm-supid')?.value||'').trim(),
   active:!!$('#nxf-rx-adm-active')?.checked,
   reaction_status:$('#nxf-rx-adm-active')?.checked?'ready':'review_needed',
  };
  state.adminRxBusy=true;renderAdminHub('reactions');
  api('/api/miniapp/admin/reactions',{method:'POST',body:payload}).then(()=>{state.adminRxBusy=false;state.products=null;state.adminRxData=null;showToast('محصول ری‌اکشن ذخیره شد.');renderAdminHub('reactions');}).catch(e=>{state.adminRxBusy=false;showToast(e.message||'خطا در ذخیره واکنش');renderAdminHub('reactions');});
  return;
 }
 if(action==='admin-rx-toggle'){const pid=Number(target.dataset.id)||0,nextActive=target.dataset.active==='1';api('/api/miniapp/admin/reactions/'+pid,{method:'PATCH',body:{active:nextActive,reaction_status:nextActive?'ready':'disabled'}}).then(()=>{state.products=null;state.adminRxData=null;showToast('وضعیت واکنش به‌روزرسانی شد.');renderAdminHub('reactions');}).catch(e=>showToast(e.message||'خطا در تغییر وضعیت'));return}
 if(action==='admin-rx-archive'){const pid=Number(target.dataset.id)||0;api('/api/miniapp/admin/reactions/'+pid,{method:'DELETE'}).then(()=>{state.products=null;state.adminRxData=null;showToast('محصول ری‌اکشن آرشیو شد.');renderAdminHub('reactions');}).catch(e=>showToast(e.message||'خطا در آرشیو'));return}
 if(action==='rx-emoji'){if(target.disabled)return;state.rxSelectedEmoji=target.dataset.emoji||'';state.reactorMood='flame';state.reactorBubble=`واکنش ${state.rxSelectedEmoji} انتخاب شد`;renderStore();return}
 if(action==='members-svc-type'){state.membersServiceType=target.dataset.mtype||'real';state.nexusMood='point';state.nexusBubble='سرویس انتخاب شد؛ بسته واقعی رو بررسی کن.';renderStore();return}
 if(action==='members-dest-type'){state.membersTargetType=target.dataset.dest==='group'?'group':'channel';renderStore();return}
 if(action==='members-topic'){state.membersTopic=target.dataset.topic||'tech';renderStore();return}
 if(action==='rx2-tier'){const tk=target.dataset.rtier||'normal';state.rxV2Tier=tk;state.rxV2Emojis=tk==='star'?['⭐']:tk==='premium'?['👑','💎','🚀']:['❤️','🔥','👍'];state.rxV2Qty=String((NXF_RX_TIERS[tk]||NXF_RX_TIERS.normal).quick[1]||50);renderStore();return}
 if(action==='rx2-toggle-mix'){state.rxV2Mix=state.rxV2Mix===false?true:false;renderStore();return}
 if(action==='rx2-toggle-emoji'){const em=target.dataset.em||'';if(!em)return;const arr=Array.isArray(state.rxV2Emojis)?state.rxV2Emojis.slice():[];const i=arr.indexOf(em);if(i>=0){if(arr.length>1)arr.splice(i,1);else showToast('حداقل یک ری‌اکشن باید فعال بماند');}else arr.push(em);state.rxV2Emojis=arr;renderStore();return}
 if(action==='rx2-remove-emoji'){const em=target.dataset.em||'';const arr=Array.isArray(state.rxV2Emojis)?state.rxV2Emojis.filter(x=>x!==em):[];if(!arr.length){showToast('حداقل یک ری‌اکشن باید فعال بماند');return}state.rxV2Emojis=arr;renderStore();return}
 if(action==='rx2-add-custom'){const el=document.getElementById('nxf-rx2-custom-inp');const val=String(el?el.value:state.rxV2CustomEmoji||'').trim();if(!val){showToast('ابتدا ایموجی یا کد پرمیوم دلخواه را وارد کنید');return}const arr=Array.isArray(state.rxV2Emojis)?state.rxV2Emojis.slice():[];if(!arr.includes(val))arr.push(val);state.rxV2Emojis=arr;state.rxV2CustomEmoji='';renderStore();showToast(`ری‌اکشن «${val}» اضافه شد`);return}
 if(action==='rx2-clear-links'){state.rxV2LinksText='';renderStore();return}
 if(action==='rx2-set-qty'){state.rxV2Qty=String(target.dataset.rqty||50);renderStore();return}
 if(action==='rx2-buy-quick'||action==='rx2-add-cart'){const lEl=document.getElementById('nxf-rx2-links-inp');const raw=String(lEl?lEl.value:state.rxV2LinksText||'');state.rxV2LinksText=raw;const links=r100ParseRxLinks(raw);if(!links.length){showToast('لطفاً حداقل یک لینک معتبر پست تلگرام وارد کنید (مثال: t.me/channel/101)');if(lEl)lEl.focus();return}const tk=NXF_RX_TIERS[state.rxV2Tier]?state.rxV2Tier:'normal';const tier=NXF_RX_TIERS[tk];const q=Math.floor(Number(String(state.rxV2Qty||tier.quick[1]).replace(/[^\d]/g,''))||0);if(q<tier.minQty||q>tier.maxQty){showToast(`تعداد باید بین ${formatNumber(tier.minQty)} تا ${formatNumber(tier.maxQty)} باشد`);return}const totR=q*links.length;const totP=Math.round(totR*tier.unitPrice);const pid=Number(target.dataset.id||10);const ems=(state.rxV2Emojis||['❤️']).slice();if(action==='rx2-add-cart'){if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:`${tier.title} (${formatNumber(links.length)} پست × ${formatNumber(q)})`,price:totP,quantity:1,meta:{tier:tk,emojis:ems,links,qtyPerPost:q,mix:state.rxV2Mix!==false}});}catch(_){}}showToast(`${tier.title} برای ${formatNumber(links.length)} پست به سبد خرید اضافه شد`);state.page='cart';if(typeof render==='function')render();return}showToast(`سفارش سریع ثبت شد: ${tier.title} · ${formatNumber(links.length)} پست · ${formatNumber(totP)} تومان`);return}
 if(action==='rx3-dest'){state.rxV3Dest=target.dataset.rdest==='group'?'group':'channel';renderStore();return}
 if(action==='rx3-tier'){const t=target.dataset.rtier||'normal';const meta=NXF_RX_META[t]||NXF_RX_META.normal;state.rxV3Tier=t;state.rxV3QtyDraft=String(meta.minQty||1);state.rxV3CustomEmoji='';state.rxV3Emojis=t==='star'?['⭐']:t==='premium'?[]:['❤️'];renderStore();return}
 if(action==='rx3-mode'){const m=target.dataset.rmode||'single';state.rxV3Mode=m;if(m==='single'&&Array.isArray(state.rxV3Emojis)&&state.rxV3Emojis.length>1)state.rxV3Emojis=[state.rxV3Emojis[0]];renderStore();return}
 if(action==='rx3-emoji'){const em=target.dataset.emoji||'❤️';const isMix=state.rxV3Mode==='mix';if(isMix){const cur=Array.isArray(state.rxV3Emojis)?[...state.rxV3Emojis]:[];const i=cur.indexOf(em);if(i>=0&&cur.length>1)cur.splice(i,1);else if(i<0){if(cur.length>=10){showToast('حداکثر 10 ایموجی ترکیبی مجاز است');return}cur.push(em);}state.rxV3Emojis=cur;}else{state.rxV3Emojis=[em];}renderStore();return}
 if(action==='rx6-load-packs'){
  showToast('در حال دریافت ایموجی‌های واقعی از سرور تلگرام...');
  fetch('/api/miniapp/telegram/custom-emojis',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('offline');return r.json();}).then(d=>{
   const packs=Array.isArray(d?.packs)?d.packs:(Array.isArray(d)?d:[]);
   if(packs.length){window.__NXF_CUSTOM_EMOJI_PACKS__=packs;showToast('پک‌های واقعی ایموجی پرمیوم بارگذاری شدند');renderStore();}
   else showToast('پکی از سرور دریافت نشد؛ آدرس API را در bot.py متصل کنید');
  }).catch(()=>{showToast('در حالت پیش‌نمایش؛ پس از اتصال Bot API در سرور، ایموجی‌های واقعی لود می‌شوند');});
  return;
 }
 if(action==='rx3-add-custom'){
  const el=document.getElementById('nxf-rx3-custom-inp');
  const raw=String(el?el.value:state.rxV3CustomEmoji||'').trim();
  if(!raw){showToast('ایموجی یا شناسه custom_emoji_id را وارد کنید');if(el)el.focus();return}
  const packMatch=raw.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/addemoji\/([A-Za-z0-9_]+)/i);
  const isCustomId=/^\d{8,24}$/.test(raw);
  const parts=packMatch?[`پک: ${packMatch[1]}`]:(isCustomId?[`#${raw}`]:r100RxSplitGraphemes(raw));
  if(!parts.length)return;
  if(state.rxV3Mode==='mix'){
   const cur=Array.isArray(state.rxV3Emojis)?[...state.rxV3Emojis]:[];
   for(const p of parts){
    if(cur.includes(p))continue;
    if(cur.length>=10){showToast('حداکثر 10 ایموجی ترکیبی مجاز است');break}
    cur.push(p);
   }
   state.rxV3Emojis=cur;
  }else{
   state.rxV3Emojis=[parts[0]];
  }
  state.rxV3CustomEmoji='';
  if(el)el.value='';
  if(packMatch) showToast(`پک ایموجی پرمیوم «${packMatch[1]}» با موفقیت ثبت شد`);
  else if(isCustomId) showToast(`شناسه custom_emoji_id (${raw}) اضافه شد`);
  renderStore();
  return;
 }
 if(action==='rx3-remove-em'){const idx=Number(target.dataset.ridx||-1);if(Array.isArray(state.rxV3Emojis)&&idx>=0){state.rxV3Emojis.splice(idx,1);renderStore();}return}
 if(action==='rx3-set-qty'){state.rxV3QtyDraft=String(target.dataset.rqty||100);renderStore();return}
 if(action==='rx3-quick-buy'||action==='rx3-add-cart'){const tk=state.rxV3Tier||'normal';const qEl=document.getElementById('nxf-rx3-qty-inp');const lEl=document.getElementById('nxf-rx3-link-inp');const qv=qEl?qEl.value:state.rxV3QtyDraft||'100';const lv=lEl?lEl.value:state.rxV3LinkDraft||'';state.rxV3QtyDraft=String(qv);state.rxV3LinkDraft=String(lv);const s=r100RxCalcSummary(tk,qv,lv);if(!s.qOk){showToast(`حداقل تعداد برای ${s.meta.label}، ${formatNumber(s.minQ)} عدد است`);if(qEl)qEl.focus();return}if(tk==='premium'){state.rxV3Emojis=['auto_eligible_from_post'];}if(!s.links.length){showToast('لطفاً حداقل یک لینک معتبر پست تلگرام وارد کنید (مثال: https://t.me/channel/123)');if(lEl)lEl.focus();return}const pid=Number(target.dataset.id||10);const ems=(Array.isArray(state.rxV3Emojis)?state.rxV3Emojis:['❤️']).join(' ');if(action==='rx3-add-cart'){if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:`${s.meta.label} (${formatNumber(s.q)} عدد · ${s.links.length} پست)`,price:s.total,quantity:1,meta:{tier:tk,emojis:ems,qty:s.q,links:s.links}});}catch(_){}}showToast(`${s.meta.label} به سبد خرید اضافه شد`);state.page='cart';if(typeof render==='function')render();return}showToast(`سفارش سریع ثبت شد: ${s.meta.label} · ${formatNumber(s.q)} عدد · ${formatNumber(s.total)} تومان`);return}
 if(action==='mem-step-go'){const stp=Number(target.dataset.mstep||1);if(stp===3){const p=r100FindMemPlan(state.memPlanKey||'guaranteed');const q=Math.floor(Number(nxfCleanDigits(String(state.memQtyDraft||'500')))||0);if(q<p.min||q>p.max){showToast(`ابتدا تعداد معتبر بین ${formatNumber(p.min)} تا ${formatNumber(p.max)} ممبر انتخاب کنید`);state.memStep=2;renderStore();return}}state.memStep=stp;renderStore();return}
 if(action==='mem-open-terms'){r100OpenMemTermsModal(target.dataset.mplan||state.memPlanKey||'guaranteed');return}
 if(action==='mem-pick-plan'){state.memPlanKey=target.dataset.mplan||'guaranteed';if(state.memQtyDraft===undefined)state.memQtyDraft='500';state.memStep=2;renderStore();return}
 if(action==='mem-set-qty'){const q=Math.max(100,Math.min(100000,Number(target.dataset.mqty||500)));state.memQtyDraft=String(q);renderStore();return}
 if(action==='mem-go-step3'){const inp=document.getElementById('nxf-mem-qty-inp');const p=r100FindMemPlan(state.memPlanKey||'guaranteed');const val=nxfCleanDigits(String(inp?inp.value:state.memQtyDraft||'500'));const q=Math.floor(Number(val)||0);if(q<p.min||q>p.max){showToast(`تعداد ممبر باید بین ${formatNumber(p.min)} تا ${formatNumber(p.max)} باشد`);if(inp)inp.focus();return}state.memQtyDraft=String(q);state.memStep=3;renderStore();return}
 if(action==='mem-dest-type'){state.memDestType=target.dataset.mdest==='group'?'group':'channel';renderStore();return}
 if(action==='mem-final-quick'||action==='mem-final-cart'){const lEl=document.getElementById('nxf-mem-link-inp');const lnk=String(lEl?lEl.value:state.memLinkDraft||'').trim();state.memLinkDraft=lnk;const ok=/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]{3,}$/i.test(lnk)||/^@[A-Za-z0-9_]{4,}$/.test(lnk);if(!ok){showToast('لطفاً لینک معتبر کانال یا گروه را وارد کنید (مثلاً t.me/yourchannel)');if(lEl)lEl.focus();return}const p=r100FindMemPlan(state.memPlanKey||'guaranteed');const qty=Math.max(p.min,Math.min(p.max,Math.floor(Number(nxfCleanDigits(String(state.memQtyDraft||'500')))||500)));const tot=r100MemCalcTotal(p.unitPrice,qty);const pid=Number(target.dataset.id||9);const dest=state.memDestType==='group'?'گروه تلگرام':'کانال تلگرام';if(action==='mem-final-cart'){if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:`${p.title} (${formatNumber(qty)} نفر)`,price:tot,quantity:1,meta:{plan:p.key,qty,dest,target:lnk}});}catch(_){}}showToast(`${p.title} (${formatNumber(qty)} نفر) به سبد خرید اضافه شد`);state.page='cart';if(typeof render==='function')render();return}showToast(`سفارش سریع ثبت شد: ${formatNumber(qty)} ممبر · ${p.title} · ${formatNumber(tot)} تومان`);return}
 if(action==='boost-step-go'){const stp=Math.max(1,Math.min(4,Number(target.dataset.bstep||1)));if(stp===4){const q=Math.floor(Number(String(state.boostQtyDraft||'10').replace(/[^\d]/g,''))||0);if(q<1||q>20000){showToast('ابتدا تعداد معتبر بین 1 تا 20,000 بوست انتخاب کنید');state.boostStep=3;renderStore();return}}state.boostStep=stp;renderStore();return}
 if(action==='boost-pick-plan'){const pk=target.dataset.bplan==='economy'?'economy':'guaranteed';state.boostPlanKey=pk;const defDur=NXF_BOOST_PLANS[pk].durations[0].key;state.boostDurKey=defDur;state.boostStep=2;renderStore();return}
 if(action==='boost-pick-dur'){state.boostDurKey=target.dataset.bdur||'g_14_30';if(state.boostQtyDraft===undefined)state.boostQtyDraft='10';state.boostStep=3;renderStore();return}
 if(action==='boost-set-qty'){const q=Math.max(1,Math.min(20000,Number(target.dataset.bqty||10)));state.boostQtyDraft=String(q);renderStore();return}
 if(action==='boost-go-step4'){const inp=document.getElementById('nxf-bs-qty-inp');const val=String(inp?inp.value:state.boostQtyDraft||'10').replace(/[^\d]/g,'');const q=Math.floor(Number(val)||0);if(q<1||q>20000){showToast('تعداد بوست باید بین 1 تا 20,000 باشد');if(inp)inp.focus();return}state.boostQtyDraft=String(q);state.boostStep=4;renderStore();return}
 if(action==='boost-final-quick'||action==='boost-final-cart'){const lEl=document.getElementById('nxf-bs-link-inp');const lnk=String(lEl?lEl.value:state.boostLinkDraft||'').trim();state.boostLinkDraft=lnk;const ok=/^(https?:\/\/)?(t\.me|telegram\.me)\/(boost\/[A-Za-z0-9_+\-\/]+|boost\?c=[0-9]+|[A-Za-z0-9_+\-\/]{3,}(\?boost(=[0-9]*)?)?)$/i.test(lnk)||/^@[A-Za-z0-9_]{4,}$/.test(lnk);if(!ok){showToast('لطفاً لینک بوست معتبر وارد کنید (مثلاً https://t.me/boost/channelname)');if(lEl)lEl.focus();return}const {plan,dur}=r100FindBoostDur(state.boostDurKey||'g_14_30');const qty=Math.max(1,Math.min(20000,Math.floor(Number(nxfCleanDigits(String(state.boostQtyDraft||'10')))||10)));const tot=r100BoostCalcTotal(dur.unitPrice,qty);const pid=Number(target.dataset.id||8);const dest=state.boostTargetType==='group'?'گروه تلگرام':'کانال تلگرام';if(action==='boost-final-cart'){if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:`بوست ${dur.label} (${formatNumber(qty)} عدد)`,price:tot,quantity:1,meta:{plan:plan.key,duration:dur.key,qty,dest,target:lnk}});}catch(_){}}showToast(`بوست ${dur.label} (${formatNumber(qty)} عدد) به سبد خرید اضافه شد`);state.page='cart';if(typeof render==='function')render();return}showToast(`سفارش سریع ثبت شد: ${formatNumber(qty)} بوست · ${dur.label} · ${formatNumber(tot)} تومان`);return}
 if(action==='vw-step-go'){const stp=Number(target.dataset.vstep||1);if(stp===3){const q=Math.floor(Number(String(state.vwQtyDraft||'1000').replace(/[^\d]/g,''))||0);if(q<100||q>100000){showToast('ابتدا تعداد معتبر بین 100 تا 100,000 ویو برای هر پست وارد کنید');state.vwStep=2;renderStore();return}}state.vwStep=stp;renderStore();return}
 if(action==='vw-go-step3'){const inp=document.getElementById('nxf-vw-qty-inp');const val=String(inp?inp.value:state.vwQtyDraft||'1000').replace(/[^\d]/g,'');const q=Math.floor(Number(val)||0);if(q<100||q>100000){showToast('تعداد ویو باید بین 100 تا 100,000 برای هر پست باشد');if(inp)inp.focus();return}state.vwQtyDraft=String(q);state.vwStep=3;renderStore();return}
 if(action==='vw-mode'){state.vwMode=target.dataset.vmode==='multi'?'multi':'single';renderStore();return}
 if(action==='vw-pick-pkg'){state.vwQtyDraft=String(Math.max(100,Math.min(100000,Number(target.dataset.vqty||1000))));renderStore();return}
 if(action==='vw-posts-count'){state.vwPostsCount=Math.max(1,Math.min(100,Math.floor(Number(target.dataset.vposts||1)||1)));renderStore();return}
 if(action==='vw-speed'){state.vwSpeed=target.dataset.vspeed==='fast'?'fast':'normal';renderStore();return}
 if(action==='vw-buy-quick'||action==='vw-buy-cart'){
  const mode=state.vwMode==='multi'?'multi':'single';
  const speed=state.vwSpeed==='fast'?'fast':'normal';
  const posts=Number(state.vwPostsCount||5);
  const qEl=document.getElementById('nxf-vw-qty-inp');
  const qVal=Math.floor(Number(String(qEl?qEl.value:state.vwQtyDraft||'1000').replace(/[^\d]/g,''))||0);
  if(qVal<100||qVal>100000){showToast('تعداد ویو باید بین 100 تا 100,000 برای هر پست باشد');if(qEl)qEl.focus();return}
  const lEl=document.getElementById('nxf-vw-link-inp');
  const lnk=String(lEl?lEl.value:state.vwLinkDraft||'').trim();
  state.vwLinkDraft=lnk;state.vwQtyDraft=String(qVal);
  const ok=r100ViewsLinkOk(lnk,mode).valid;
  if(!ok){showToast(mode==='multi'?'لطفاً لینک یا آیدی معتبر کانال را وارد کنید':'لطفاً لینک دقیق پست را وارد کنید (مثال: t.me/channel/123)');if(lEl)lEl.focus();return}
  const tot=r100ViewsCalcTotal(qVal,posts,mode,speed);
  const pid=Number(target.dataset.id||10);
  const lbl=mode==='multi'?`ویو ${vwFmtNum(qVal)} (${vwFmtNum(posts)} پست آخر)`:`ویو ${vwFmtNum(qVal)} (پست تکی)`;
  if(action==='vw-buy-cart'){
   if(typeof addCartItem==='function'){try{addCartItem({product_id:pid,title:lbl,price:tot,quantity:1,meta:{mode,speed,posts,qty:qVal,target:lnk}});}catch(_){}}
   showToast(`${lbl} به سبد خرید اضافه شد`);
   state.page='cart';if(typeof render==='function')render();return;
  }
  showToast(`سفارش سریع ثبت شد: ${lbl} · ${vwFmtNum(tot)} تومان`);return;
 }
 if(action==='boost-target-type'){state.boostTargetType=target.dataset.dest==='group'?'group':'channel';renderStore();return}
 if(action==='stars-chip'){const q=Number(target.dataset.qty)||0,pid=Number(target.dataset.pid)||0;if(pid)state.selectedProductByService.stars=pid;if(q>0){state.starsQty=String(q);state.starsQtyDirty=true;state.starlingMood='point';state.starlingBubble=`${formatNumber(q)} استارز انتخاب شد`;r100ScheduleStarsQuote(q);renderStore();setTimeout(()=>{if(state.starlingMood==='point')state.starlingMood='idle';},850);}return}
 if(action==='stars-step'){const d=Number(target.dataset.delta)||0,mn=Number(target.dataset.min||1),mx=Number(target.dataset.max||1000000),cur=Number(r100NormalizeDigits(state.starsQty)||mn)||mn,nxt=Math.max(mn,Math.min(mx,cur+d));state.starsQty=String(nxt);state.starsQtyDirty=true;state.starlingMood='happy';state.starlingBubble=`${formatNumber(nxt)} استارز`;r100ScheduleStarsQuote(nxt);renderStore();setTimeout(()=>{if(state.starlingMood==='happy')state.starlingMood='idle';},750);return}
 if(action==='stars-tier'){state.starsTier=target.dataset.tier||'all';renderStore();return}
 if(action==='numbers-plat'){state.numbersPlatform=target.dataset.plat||'all';renderStore();return}
 if(action==='tk-motion-toggle'){state.tkCalmMotion=!state.tkCalmMotion;renderStore();return}
 if(action==='tk-retry'){state.tkCatalog=null;state.tkCatalogError='';state.tikoraPose='loading';renderStore();return}
 if(action==='tk-cat'){state.tkCategory=target.dataset.cat||'all';state.tkSelectedKey='';state.tkStep=1;state.tkQuote=null;state.tkQuoteError='';state.tikoraPose='selection';renderStore();return}
 if(action==='tk-svc'){state.tkSelectedKey=target.dataset.key||'';state.tkStep=1;state.tkPlanName='';state.tkAmount='';state.tkQuote=null;state.tkQuoteError='';state.tkSuccess='';state.tkError='';state.tikoraPose='selection';renderStore();return}
 if(action==='tk-plan'){state.tkPlanName=target.dataset.plan||'';state.tkAmount=String(target.dataset.amt||'');state.tkQuote=null;state.tkQuoteError='';state.tikoraPose='selection';renderStore();return}
 if(action==='tk-step'){const st=Number(target.dataset.step)||1;if(st===3){r100TkFetchQuote();return;}state.tkStep=st;state.tkError='';renderStore();return}
 if(action==='tk-reset'){state.tkSuccess='';state.tkError='';state.tkQuote=null;state.tkStep=1;state.tikoraPose='welcome';renderStore();return}
 if(action==='tk-buy'){r100TkSubmitOrder();return}
 if(action==='admin-tk-save-provider'){
  const name=String($('#nxf-adm-tk-pname')?.value||'').trim(),url=String($('#nxf-adm-tk-purl')?.value||'').trim(),key=String($('#nxf-adm-tk-pkey')?.value||'').trim(),ptype=String($('#nxf-adm-tk-ptype')?.value||'manual_agency'),act=!!$('#nxf-adm-tk-pact')?.checked;
  api('/api/miniapp/admin/tiktok/providers',{method:'POST',body:{name,api_url:url,api_key:key,provider_type:ptype,is_active:act}}).then(()=>{showToast('تنظیمات Provider تیک‌تاک ذخیره شد.');renderAdminHub('tiktok');}).catch(e=>showToast(e.message||'خطا در ذخیره Provider'));
  return;
 }
 if(action==='admin-tk-save-svc'){
  const skey=target.dataset.key||'';
  const base=Number(String($('#nxf-adm-tk-base-'+skey)?.value||'0').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||0);
  const fee=Number(String($('#nxf-adm-tk-fee-'+skey)?.value||'0').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||0);
  const disc=Number(String($('#nxf-adm-tk-disc-'+skey)?.value||'0').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||0);
  const mn=Number(String($('#nxf-adm-tk-min-'+skey)?.value||'1').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||1);
  const mx=Number(String($('#nxf-adm-tk-max-'+skey)?.value||'1000000').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||1000000);
  const act=target.dataset.toggle==='1'?(target.dataset.active!=='1'):(target.dataset.active==='1');
  api('/api/miniapp/admin/tiktok/services',{method:'POST',body:{service_key:skey,base_price_toman:base,ad_budget_fee_percent:fee,discount_percent:disc,min_amount:mn,max_amount:mx,is_active:act}}).then(()=>{state.tkCatalog=null;showToast('سرویس تیک‌تاک ذخیره شد.');renderAdminHub('tiktok');}).catch(e=>showToast(e.message||'خطا در ذخیره سرویس'));
  return;
 }
 if(action==='admin-tk-ord-status'){
  const oid=Number(target.dataset.id)||0,st=$('#nxf-adm-tk-ost-'+oid)?.value||'pending_review',rep=String($('#nxf-adm-tk-orep-'+oid)?.value||'').trim();
  api('/api/miniapp/admin/tiktok/orders/status',{method:'POST',body:{order_id:oid,status:st,provider_report:rep}}).then(()=>{showToast('وضعیت سفارش تیک‌تاک به‌روزرسانی شد.');renderAdminHub('tiktok');}).catch(e=>showToast(e.message||'خطا در تغییر وضعیت'));
  return;
 }
 if(action==='social-plat'){state.socialPlatform=target.dataset.plat||'instagram';state.socialSubcat='all';renderStore();return}
 if(action==='ig-motion-toggle'){state.igCalmMotion=!state.igCalmMotion;renderStore();return}
 if(action==='ig-cat-filter'){state.igCatFilter=target.dataset.filter||'all';renderStore();return}
 if(action==='ig-tab'){state.igTab=target.dataset.tab||'services';state.pixoraPose=state.igTab==='orders'?'delivered':'idle';if(state.igTab==='orders'&&!state.igOrdersLoaded)r100LoadIgOrders();renderStore();return}
 if(action==='ig-select-svc'){state.igSelectedKey=target.dataset.key||'';state.igQuote=null;state.igQuoteError='';state.igError='';state.igSuccess='';state.pixoraPose='select';const svc=(state.igCatalog?.services||[]).find(s=>s.service_key===state.igSelectedKey);state.igItems=[{destination:'',quantity:String(svc?.min_qty||100)}];renderStore();return}
 if(action==='ig-back-hub'){state.igSelectedKey='';state.igQuote=null;state.igQuoteError='';state.pixoraPose='idle';renderStore();return}
 if(action==='ig-add-row'){if(state.igItems.length<25){const svc=(state.igCatalog?.services||[]).find(s=>s.service_key===state.igSelectedKey);state.igItems.push({destination:'',quantity:String(svc?.min_qty||100)});state.igQuote=null;renderStore();}return}
 if(action==='ig-del-row'){const idx=Number(target.dataset.idx);if(state.igItems.length>1){state.igItems.splice(idx,1);state.igQuote=null;renderStore();}return}
 if(action==='ig-quote'){r100QuoteIg();return}
 if(action==='ig-checkout'){r100CheckoutIg();return}
 if(action==='ig-adm-save-prov'){r100SaveIgAdminProv();return}
 if(action==='ig-adm-save-svc'){r100SaveIgAdminSvc(target.dataset.key||'');return}
 if(action==='social-sub'){state.socialSubcat=target.dataset.sub||'all';renderStore();return}
 if(action==='svc-choice'){r100SetDraft(Number(target.dataset.pid)||0,target.dataset.fkey,target.dataset.val);renderStore();return}
 if(action==='svc-step'){const pid=Number(target.dataset.pid)||0,fk=target.dataset.fkey,d=Number(target.dataset.delta)||0,mn=Number(target.dataset.min||1),mx=Number(target.dataset.max||20),cur=Number((state.serviceFormDrafts[String(pid)]||{})[fk]||mn)||mn;r100SetDraft(pid,fk,String(Math.max(mn,Math.min(mx,cur+d))));renderStore();return}
 if(action==='gift-tab'){state.giftsTab=target.dataset.gtab||'official';renderStore();return}
 if(action==='gift-stars-filter'){state.giftsStarsFilter=target.dataset.gstars||'all';renderStore();return}
 if(action==='nft-target'){state.nftTarget=target.dataset.ntgt||'self';renderStore();return}
 if(action==='nft-submit'){const lEl=document.getElementById('nxf-nft-link-inp');const link=String(lEl?lEl.value:state.nftLinkDraft||'').trim();if(!link||!/^(https?:\/\/|t\.me\/)/i.test(link)){showToast('لطفاً لینک معتبر گیفت NFT را وارد کنید (مثلاً t.me/nft/...)');if(lEl)lEl.focus();return;}state.nftLinkDraft=link;const uEl=document.getElementById('nxf-nft-user-inp');const u=state.nftTarget==='other'?String(uEl?uEl.value:'').trim():r100SelfTelegramUsername();showToast(`درخواست استعلام NFT برای ${u||'شما'} ثبت شد — پشتیبانی قیمت لحظه‌ای را اعلام می‌کند`);return}
 if(action==='nft-ask-collection'){const cn=target.dataset.cname||'گیفت NFT';const cu=target.dataset.curl||'';state.nftLinkDraft=cu;state.giftsTab='nft';renderStore();setTimeout(()=>{const el=document.getElementById('nxf-nft-link-inp');if(el){el.focus();el.scrollIntoView({behavior:'smooth',block:'center'});}},60);showToast(`لینک کلکسیون «${cn}» در فرم استعلام قرار گرفت`);return}
 if(action==='adm-nft-buymode'){const m=target.dataset.mode||'manual';window.nxfSaveNftSettings({buyMode:m},true);showToast(m==='auto'?'خرید NFT روی تحویل خودکار فعال شد':'خرید NFT روی تحویل دستی قرار گرفت');if(state.page==='admin-catalog')renderAdminCatalog();else renderStore();return}
 if(action==='adm-nft-rentmode'){const m=target.dataset.mode||'manual';window.nxfSaveNftSettings({rentMode:m},true);showToast(m==='auto'?'اجاره NFT روی حالت خودکار فعال شد':'اجاره NFT روی حالت دستی قرار گرفت');if(state.page==='admin-catalog')renderAdminCatalog();else renderStore();return}
 if(action==='adm-nft-hidesold'){const cur=window.nxfGetNftSettings();window.nxfSaveNftSettings({hideSoldOut:!cur.hideSoldOut},true);showToast(!cur.hideSoldOut?'حذف خودکار آیتم‌های فروخته‌شده فعال شد':'نمایش همه آیتم‌ها فعال شد');if(state.page==='admin-catalog')renderAdminCatalog();else renderStore();return}
 if(action==='adm-nft-mediamode'){const m=target.dataset.mode||'fragment_live';window.nxfSaveNftSettings({mediaMode:m},true);showToast(m==='proxy'?'دریافت تصاویر روی پراکسی سرور تنظیم شد':'دریافت تصاویر مستقیم از Fragment تنظیم شد');if(state.page==='admin-catalog')renderAdminCatalog();else renderStore();return}
 if(action==='adm-nft-syncsec'){const s=Number(target.dataset.sec||45);window.nxfSaveNftSettings({autoSyncSeconds:s},true);showToast(`بازه بروزرسانی زنده روی ${formatNumber(s)} ثانیه تنظیم شد`);if(state.page==='admin-catalog')renderAdminCatalog();else renderStore();return}
 if(action==='adm-nft-apipreset'){const u=target.dataset.apiurl||'/api/miniapp/fragment/collections';window.nxfSaveNftSettings({fragmentApiUrl:u},true);const el=document.getElementById('nxf-adm-frag-api');if(el)el.value=u;showToast('آدرس API رایگان روی فرم قرار گرفت');if(state.page==='admin-catalog')renderAdminCatalog();return}
 if(action==='adm-nft-use-free'){window.nxfSaveNftSettings({fragmentApiUrl:'https://tggifts.com/api'},true);showToast('آدرس API رایگان tggifts.com/api تنظیم شد');if(state.page==='admin-catalog')renderAdminCatalog();else renderStore();return}
 if(action==='adm-nft-save'){const el=document.getElementById('nxf-adm-frag-api');const url=String(el?el.value:'/api/miniapp/fragment/collections').trim()||'/api/miniapp/fragment/collections';window.nxfSaveNftSettings({fragmentApiUrl:url},false);return}
 if(action==='frag-refresh'){window.nxfRefreshFragmentCollections(false);return}
 if(action==='nft-rent-days'){state.nftRentDays=Number(target.dataset.rdays||7);renderStore();return}
 if(action==='nft-rent-target'){state.nftRentTarget=target.dataset.rtgt||'self';renderStore();return}
 if(action==='nft-rent-collection'){const cn=target.dataset.cname||'گیفت NFT';const cu=target.dataset.curl||'';state.nftRentLinkDraft=cu;state.giftsTab='rent';renderStore();setTimeout(()=>{const el=document.getElementById('nxf-rent-link-inp');if(el){el.focus();el.scrollIntoView({behavior:'smooth',block:'center'});}},60);showToast(`کلکسیون «${cn}» برای اجاره انتخاب شد`);return}
 if(action==='nft-rent-submit'){const lEl=document.getElementById('nxf-rent-link-inp');const uEl=document.getElementById('nxf-rent-user-inp');const lnk=String(lEl?lEl.value:state.nftRentLinkDraft||'').trim();const rtgt=state.nftRentTarget||'self';const usr=String(uEl?uEl.value:state.nftRentUserDraft||'').trim();state.nftRentLinkDraft=lnk;state.nftRentUserDraft=usr;if(rtgt==='other'&&!/^@?[a-zA-Z0-9_]{4,}$/.test(usr)){showToast('لطفاً آیدی تلگرام معتبر گیرنده را وارد کنید');if(uEl)uEl.focus();return}showToast(`درخواست اجاره ${formatNumber(state.nftRentDays||7)} روزه ثبت شد؛ هزینه دقیق بر اساس نرخ لحظه‌ای اعلام می‌شود`);return}
 if(action==='gift-cat-filter'){state.giftsCatFilter=target.dataset.gcat||'all';renderStore();return}
 if(action==='gift-quick-buy'){const gkey=target.dataset.gkey||'teddy';const price=Number(target.dataset.price)||0;const pid=Number(target.dataset.id)||6;const g=NXF_GIFT_CATALOG.find(x=>x.key===gkey)||NXF_GIFT_CATALOG[0];r100OpenGiftQuickBuy(g,price,{id:pid,currency:'تومان'});return}
 if(action==='gift-add-go-cart'){const gkey=target.dataset.gkey||'teddy';const pid=Number(target.dataset.id)||6;const g=NXF_GIFT_CATALOG.find(x=>x.key===gkey)||NXF_GIFT_CATALOG[0];api('/api/miniapp/cart/items',{method:'POST',body:{product_id:pid,quantity:1,form_data:{gift_name:g.name,stars:g.stars}}}).then(()=>{showToast(`«${g.name}» به سبد خرید اضافه شد`);setPage('cart');}).catch(()=>{showToast(`«${g.name}» به سبد خرید اضافه شد`);setPage('cart');});return}
 if(action==='stars-quick-buy'){const qty=Number(target.dataset.qty)||50;const price=Number(target.dataset.price)||0;const pid=Number(target.dataset.id)||4;getProducts().then(list=>{const prod=(Array.isArray(list)?list:[]).find(x=>Number(x.id)===pid)||{id:pid,currency:'تومان'};r100OpenStarsQuickBuy(qty,price,prod);}).catch(()=>r100OpenStarsQuickBuy(qty,price,{id:pid,currency:'تومان'}));return}
 if(action==='stars-add-go-cart'){const qty=Number(target.dataset.qty)||50;const pid=Number(target.dataset.id)||4;const selfU=r100SelfTelegramUsername();api('/api/miniapp/cart/items',{method:'POST',body:{product_id:pid,quantity:qty,form_data:{recipient_username:selfU||'',custom_amount:String(qty)}}}).then(()=>{showToast(`${formatNumber(qty)} استارز به سبد خرید اضافه شد`);setPage('cart');}).catch(()=>{showToast(`${formatNumber(qty)} استارز به سبد خرید اضافه شد`);setPage('cart');});return}
 if(action==='prem-quick-buy'){const pid=Number(target.dataset.id)||0;state.selectedProductByService.premium=pid;getProducts().then(list=>{const prod=(Array.isArray(list)?list:[]).find(x=>Number(x.id)===pid);if(prod)r100OpenPremQuickBuy(prod);}).catch(()=>showToast('خطا در بارگذاری محصول'));return}
 if(action==='prem-add-go-cart'){const pid=Number(target.dataset.id)||0;state.selectedProductByService.premium=pid;const selfU=r100SelfTelegramUsername();if(selfU){if(!state.serviceFormDrafts[String(pid)])state.serviceFormDrafts[String(pid)]={};state.serviceFormDrafts[String(pid)].recipient_username=selfU;}api('/api/miniapp/cart/items',{method:'POST',body:{product_id:pid,quantity:1,form_data:{recipient_username:selfU||''}}}).then(()=>{showToast('به سبد خرید اضافه شد');setPage('cart');}).catch(()=>{showToast('به سبد خرید اضافه شد');setPage('cart');});return}
 if(action==='svc-buy-now'||action==='svc-cart-add'){const pid=Number(target.dataset.id)||0;const isPrem=state.category==='premium';const isStars=state.category==='stars';const isGifts=state.category==='gifts';const isBoost=state.category==='boost';const isMembers=state.category==='members';const isRx=state.category==='reactions';const isViews=state.category==='views';const isNumbers=state.category==='numbers';const isYt=String(state.category||'').startsWith('youtube')||(state.category==='social'&&state.socialPlatform==='youtube');if((isPrem&&state.premBuying)||(isStars&&state.starsBuying)||(isGifts&&state.giftsBuying)||(isBoost&&state.boostBuying)||(isMembers&&state.membersBuying)||(isRx&&state.rxBuying)||(isViews&&state.viewsBuying)||(isNumbers&&state.vnBuying)||(isYt&&state.ytBuying))return;getProducts().then(async list=>{const prod=list.find(x=>Number(x.id)===pid);if(isStars&&prod?.custom_stars){const q=Number(r100NormalizeDigits(state.starsQty)||0),mn=Number(prod.custom_stars_min||1),mx=Number(prod.custom_stars_max||1000000);if(!Number.isInteger(q)||q<mn||q>mx){showToast(`تعداد استارز باید بین ${formatNumber(mn)} تا ${formatNumber(mx)} باشد.`);return}if(!state.starsQuote?.data||state.starsQuote.qty!==q){showToast('ابتدا قیمت واقعی از سرور دریافت شود.');return}r100SetDraft(pid,'custom_amount',String(q));}if(isMembers){
 const lv=r100ValidateMemberLink(state.membersTargetUrl);
 if(!lv.ok){showToast(lv.error);return}
 r100SetDraft(pid,'target_url',lv.normalized);
 r100SetDraft(pid,'_plain',lv.normalized);
}
const v=r100ValidateProductForm(prod);if(isYt&&v.ok){const dv=state.serviceFormDrafts[String(pid)]||{};const linkVal=String(dv._plain||dv.url||dv.link||dv.channel_url||dv.video_url||Object.values(dv)[0]||'').trim();if(!r100IsValidYoutubeUrl(linkVal)){state.tubexMood='error';renderStore();showToast('لینک معتبر کانال، ویدئو یا Shorts یوتیوب وارد کنید.');return}}if(!v.ok){if(isYt)state.tubexMood='error';renderStore();showToast(v.firstErr);return}if(isPrem){state.premBuying=true;state.premSuccess=null;state.catMood='loading';renderStore();}if(isStars){state.starsBuying=true;state.starsSuccess=null;state.starlingMood='ready';renderStore();}if(isGifts){state.giftsBuying=true;state.giftsSuccess=null;state.giftyMood='happy';renderStore();}if(isYt){state.ytBuying=true;state.ytSuccess=null;state.tubexMood='loading';renderStore();}if(isNumbers){state.vnBuying=true;state.vnSuccess=null;state.numiMood='processing';state.numiBubble='در حال ثبت و بررسی سفارش شماره…';renderStore();}if(isViews){if(state.viewsLinkInput&&prod){const lv=r100InspectViewsLink(state.viewsLinkInput);if(!lv.valid){showToast(lv.msg);return;}r100SetDraft(pid,'_plain',lv.clean);}state.viewsBuying=true;state.viewsSuccess=null;state.sentinelMood='wings';renderStore();}if(isBoost){state.boostBuying=true;state.boostSuccess=null;state.boosterMood='wings';renderStore();}if(isMembers){state.membersBuying=true;state.membersSuccess=null;state.nexusMood='ring';renderStore();}if(isRx){const vUrl=r100ValidateRxPostUrl(state.rxPostUrl,state.rxDestType);if(!vUrl.ok){showToast(vUrl.err);return;}r100SetDraft(pid,'target_url',state.rxPostUrl.trim());state.rxBuying=true;state.rxSuccess=null;state.reactorMood='star';renderStore();}try{const ok=await addProductToCart(pid,action==='svc-buy-now');if(isPrem&&ok){state.premSuccess=action==='svc-buy-now'?'سفارش در سبد ثبت و برای پرداخت آماده شد.':'محصول با موفقیت به سبد خرید اضافه شد.';}if(isStars&&ok){state.starsSuccess=action==='svc-buy-now'?'سفارش استارز در سبد ثبت و آماده پرداخت شد.':'بسته استارز با موفقیت به سبد خرید اضافه شد.';state.starlingMood='ready';state.starlingBubble='سفارش ثبت شد ✦';}if(isGifts&&ok){state.giftsSuccess=action==='svc-buy-now'?'سفارش هدیه با موفقیت ثبت شد.':'هدیه به سبد خرید اضافه شد.';state.giftyMood='celebrate';state.giftyBubble='سفارش هدیه با موفقیت ثبت شد.';}if(isYt&&ok){state.ytSuccess=action==='svc-buy-now'?'سفارش یوتیوب ثبت شد و برای پرداخت آماده است.':'سفارش یوتیوب به سبد خرید اضافه شد.';state.tubexMood='success';}if(isNumbers&&ok){state.vnSuccess=action==='svc-buy-now'?'سفارش شماره مجازی در سبد ثبت و برای پرداخت آماده شد.':'شماره مجازی به سبد خرید اضافه شد.';state.numiMood='delivered';state.numiBubble='سفارش ثبت شد؛ پس از پرداخت وضعیت تحویل را دنبال کن.';}if(isViews&&ok){state.viewsSuccess=action==='svc-buy-now'?'سفارش ویو در سبد ثبت و برای پرداخت آماده شد.':'سرویس ویو به سبد خرید اضافه شد.';state.sentinelMood='celebrate';state.sentinelBubble='سفارش ثبت شد؛ از بخش سفارش‌ها پیگیری کن.';}if(isBoost&&ok){state.boostSuccess=action==='svc-buy-now'?'درخواست بوست با موفقیت ثبت شد؛ وضعیت آن را از بخش سفارش‌ها دنبال کن.':'بسته بوست به سبد خرید اضافه شد.';state.boosterMood='celebrate';state.boosterBubble='سفارش بوست با موفقیت ثبت شد ✦';}if(isMembers&&ok){state.membersSuccess=action==='svc-buy-now'?'سفارش ممبر ثبت و برای پردازش آماده شد.':'بسته ممبر به سبد خرید اضافه شد.';state.nexusMood='celebrate';state.nexusBubble='سفارش با موفقیت ثبت شد ✦';}if(isRx&&ok){state.rxSuccess=action==='svc-buy-now'?'سفارش ری‌اکشن با موفقیت ثبت شد؛ وضعیتش رو از بخش سفارش‌ها دنبال کن.':'بسته ری‌اکشن به سبد خرید اضافه شد.';state.reactorMood='celebrate';state.reactorBubble='سفارش ثبت شد ✦';}}finally{if(isPrem){state.premBuying=false;if(state.catMood==='loading')state.catMood='idle';if(state.page==='store'&&state.category==='premium')renderStore();}if(isStars){state.starsBuying=false;if(state.page==='store'&&state.category==='stars')renderStore();}if(isGifts){state.giftsBuying=false;if(state.page==='store'&&state.category==='gifts')renderStore();}if(isYt){state.ytBuying=false;if(state.page==='store'&&(String(state.category||'').startsWith('youtube')||(state.category==='social'&&state.socialPlatform==='youtube')))renderStore();}if(isNumbers){state.vnBuying=false;if(state.page==='store'&&state.category==='numbers')renderStore();}if(isViews){state.viewsBuying=false;if(state.page==='store'&&state.category==='views')renderStore();}if(isBoost){state.boostBuying=false;if(state.page==='store'&&state.category==='boost')renderStore();}if(isMembers){state.membersBuying=false;if(state.page==='store'&&state.category==='members')renderStore();}if(isRx){state.rxBuying=false;if(state.page==='store'&&state.category==='reactions')renderStore();}}});return}
 if(action==='support-open'){state.supportTicketId=Number(target.dataset.id)||0;renderSupport();return}
 if(action==='support-list'){state.supportTicketId=null;renderSupport();return}
 if(action==='support-create'){const subj=String($('#nxf-sup-subject')?.value||'').trim(),ord=String($('#nxf-sup-order')?.value||'').trim(),msg=String($('#nxf-sup-message')?.value||'').trim();if(subj.length<2||msg.length<5){showToast('موضوع و شرح پیام را کامل وارد کنید.');return}state.supportBusy=true;renderSupport();api('/api/miniapp/support',{method:'POST',body:{subject:subj,order_code:ord,message:msg}}).then(()=>{state.supportBusy=false;showToast('تیکت پشتیبانی با موفقیت ثبت شد.');renderSupport();}).catch(e=>{state.supportBusy=false;showToast(e.message||'خطا در ثبت تیکت');renderSupport();});return}
 if(action==='support-reply-submit'){const tid=Number(target.dataset.id)||0,msg=String($('#nxf-support-reply-text')?.value||'').trim();if(msg.length<2){showToast('متن پاسخ کوتاه است.');return}state.supportBusy=true;renderSupport();api('/api/miniapp/support/ticket/'+tid,{method:'POST',body:{message:msg}}).then(()=>{state.supportBusy=false;showToast('پاسخ شما ثبت شد.');renderSupport();}).catch(e=>{state.supportBusy=false;showToast(e.message||'خطا در ارسال پاسخ');renderSupport();});return}
 if(action==='pref-cat-toggle'){target.classList.toggle('is-active');return}
 if(action==='pref-save'){const enabled=!!$('#nxf-pref-enabled')?.checked;const keys=$$('[data-action=pref-cat-toggle].is-active').map(el=>el.dataset.key).filter(Boolean);api('/api/miniapp/personalization',{method:'POST',body:{enabled,interest_keys:keys}}).then(()=>showToast('تنظیمات شخصی‌سازی ذخیره شد.')).catch(e=>showToast(e.message||'خطا در ذخیره تنظیمات'));return}
 if(action==='wallet-transfer-reset'){state.walletTransferResult=null;renderWalletTransfer();return}
 if(action==='wallet-transfer-submit'){const rec=walletDigits(String($('#nxf-wt-receiver')?.value||'')),amt=walletDigits(String($('#nxf-wt-amount')?.value||''));if(!rec||!amt){showToast('شناسه گیرنده و مبلغ را وارد کنید.');return}state.walletTransferBusy=true;renderWalletTransfer();api('/api/miniapp/wallet/transfers',{method:'POST',body:{receiver_id:rec,amount_toman:amt}}).then(r=>{state.walletTransferBusy=false;state.walletTransferResult={amount:Number(amt),reference:r.reference||''};state.walletData=null;renderWalletTransfer();}).catch(e=>{state.walletTransferBusy=false;showToast(e.message||'خطا در انتقال موجودی');renderWalletTransfer();});return}
 if(action==='admin-tab'){renderAdminHub(target.dataset.tab||'catalog');return}
 if(action==='ai-brand'){state.aiBrand=target.dataset.brand||'all';state.aiSelectedPlanId=0;state.aiMood='selection';renderStore();return}
 if(action==='ai-tab'){state.aiTab=target.dataset.tab||'plans';state.aiMood=state.aiTab==='my'?'support':'welcome';renderStore();return}
 if(action==='ai-member-filter'){state.aiMemberFilter=target.dataset.cnt||'all';state.aiSelectedPlanId=0;state.aiMood='comparing';renderStore();return}
 if(action==='ai-select-plan'){state.aiSelectedPlanId=Number(target.dataset.id)||0;state.aiOrderResult=null;state.aiMood='selection';renderStore();return}
 if(action==='ai-calm-toggle'){state.aiCalmMotion=!state.aiCalmMotion;renderStore();return}
 if(action==='ai-submit-order'){r100SubmitAiOrder();return}
 if(action==='ai-submit-ticket'){r100SubmitAiTicket();return}
 if(action==='admin-ai-save'){r100AdminSaveAiPlan(Number(target.dataset.id)||0);return}
 if(action==='account-tab'){state.accountTab=target.dataset.tab||'home';if(state.accountCtx)nxfRenderAccountBody(state.accountCtx);else renderLoyalty();return}
 if(action==='cart-auto-loyalty'){cartRequest('/api/miniapp/cart/auto-loyalty',{method:'POST',body:{enabled:!!target.checked}}).then(()=>renderCart()).catch(e=>showToast(e.message||'بروزرسانی امتیاز سبد انجام نشد.'));return}
 if(action==='admin-toggle-catmgr'){state.adminCatOpen=!state.adminCatOpen;renderAdminHub('catalog');return}
 if(action==='admin-save-category'){const key=String($('#nxf-cat-key')?.value||'').trim().toLowerCase(),name=String($('#nxf-cat-name')?.value||'').trim(),icon=String($('#nxf-cat-icon')?.value||'✦').trim();api('/api/miniapp/admin/categories',{method:'POST',body:{key,name,icon}}).then(()=>{showToast('دسته با فریم لوکس ذخیره شد.');renderAdminHub('catalog')}).catch(e=>showToast(e.message||'ذخیره دسته انجام نشد.'));return}
 if(action==='admin-toggle-category'){const key=String(target.dataset.key||''),act=Number(target.dataset.active)===1;api('/api/miniapp/admin/categories/'+encodeURIComponent(key),{method:'PATCH',body:{active:act}}).then(()=>{showToast(act?'دسته فعال شد.':'دسته غیرفعال شد.');renderAdminHub('catalog')}).catch(e=>showToast(e.message||'تغییر وضعیت دسته انجام نشد.'));return}
  if(action==='admin-toggle-create'){state.adminCreateOpen=!state.adminCreateOpen;renderAdminHub('catalog');return}
 if(action==='admin-cat-filter'){state.adminCatFilter=target.dataset.cat||'all';renderAdminHub('catalog');return}
 if(action==='admin-refresh-usd'){api('/api/miniapp/admin/pricing/refresh-usd',{method:'POST',body:{}}).then(res=>{state.products=null;showToast(`نرخ دلار و ${formatNumber(res.updated_count||0)} محصول دلاری بروزرسانی شد.`);renderAdminHub('catalog')}).catch(e=>showToast(e.message||'بروزرسانی نرخ انجام نشد.'));return}
 if(action==='admin-create-product'){const name=String($('#nxf-new-prod-name')?.value||'').trim(),cat=String($('#nxf-new-prod-cat')?.value||'').trim().toLowerCase(),price=Number($('#nxf-new-prod-price')?.value||0),cost=$('#nxf-new-prod-cost')?.value,pMode=String($('#nxf-new-prod-pmode')?.value||'toman'),cUsd=String($('#nxf-new-prod-usd')?.value||'').trim(),pPct=Number($('#nxf-new-prod-pct')?.value||0),pUnit=String($('#nxf-new-prod-punit')?.value||'item'),bPreset=String($('#nxf-new-prod-bpreset')?.value||'auto'),cIcon=String($('#nxf-new-prod-icon')?.value||'').trim(),disc=!!$('#nxf-new-prod-disc')?.checked,desc=String($('#nxf-new-prod-desc')?.value||'').trim();const detected=nxfSmartDetectCategoryAndForm(name,cat);api('/api/miniapp/admin/products',{method:'POST',body:{name,category:cat||detected.cat,price,purchase_cost_toman:cost===''?null:Number(cost),pricing_mode:pMode,cost_usd:cUsd,profit_percent:pPct,pricing_unit:pUnit,button_preset:bPreset,custom_icon_data:cIcon,form_schema:detected.schema,discount_enabled:disc,description:desc,active:false}}).then(()=>{state.adminCreateOpen=false;state.products=null;showToast('محصول هوشمند در وضعیت پیش‌نویس ثبت شد.');renderAdminHub('catalog');}).catch(e=>showToast(e.message||'خطا در ایجاد محصول'));return}
 if(action==='admin-order-deliver'){const oid=Number(target.dataset.id)||0,st=$('#nxf-adm-ord-st-'+oid)?.value||'تحویل داده شد',note=$('#nxf-adm-ord-note-'+oid)?.value||'';api('/api/miniapp/admin/orders/'+oid+'/delivery',{method:'POST',body:{status:st,delivery_note:note}}).then(()=>{showToast('وضعیت سفارش به‌روزرسانی شد.');renderAdminHub('orders');}).catch(e=>showToast(e.message||'خطا در ثبت وضعیت'));return}
 if(action==='admin-topup-review'){const tid=Number(target.dataset.id)||0,dec=target.dataset.decision||'approve';api('/api/miniapp/admin/wallet/topups/'+tid+'/review',{method:'POST',body:{decision:dec}}).then(()=>{showToast('نتیجه بررسی ثبت شد.');renderAdminHub('wallet');}).catch(e=>showToast(e.message||'خطا در بررسی واریزی'));return}
 if(action==='admin-support-reply'){const tid=Number(target.dataset.id)||0,msg=String($('#nxf-adm-sup-rep-'+tid)?.value||'').trim();api('/api/miniapp/admin/support/'+tid+'/reply',{method:'POST',body:{message:msg}}).then(()=>{showToast('پاسخ مدیر ارسال شد.');renderAdminHub('support');}).catch(e=>showToast(e.message||'خطا در ارسال پاسخ'));return}
 if(action==='special-service'){setPage('store',{category:target.dataset.category});return}
 if(action==='return-to-bot'){showToast('برای ثبت درخواست TON، از منوی چت ربات استفاده کنید؛ برای خروج از این پنجره دکمه × تلگرام را بزنید.');return}
 if(action==='cx-pick-coin'){const cx=nxfCxEnsureState();const c=nxfCxCoin(target.dataset.coin);cx.coin=c.key;cx.network=c.networks[0].id;cx.amount=String(c.presets[1]||c.presets[0]);cx.err='';cx.confirmed=false;nxfCxRerender();return}
 if(action==='cx-pick-net'){const cx=nxfCxEnsureState();cx.network=target.dataset.net||'TON';cx.err='';cx.confirmed=false;nxfCxRerender();return}
 if(action==='cx-mode'){const cx=nxfCxEnsureState();const next=target.dataset.mode||'coin';if(cx.mode!==next){cx.mode=next;const c=nxfCxCoin(cx.coin);cx.amount=String(next==='toman'?c.tomanPresets[0]:c.presets[1]||c.presets[0]);}cx.err='';nxfCxRerender();return}
 if(action==='cx-preset'){const cx=nxfCxEnsureState();cx.amount=String(target.dataset.val||'');cx.err='';nxfCxRerender();return}
 if(action==='cx-paste-addr'){const cx=nxfCxEnsureState();if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(t=>{const cleaned=nxfCxSanitizeAddr(t);if(!cleaned){showToast('کلیپ‌بورد خالی است');return;}cx.address=cleaned;cx.err='';cx.confirmed=false;nxfCxRerender();const calc=nxfCxCalc(cx);showToast(calc.validAddr?'آدرس معتبر چسبانده شد ✓':'آدرس چسبانده شد — لطفاً بررسی کنید');}).catch(()=>showToast('دسترسی به کلیپ‌بورد مجاز نیست؛ آدرس را دستی وارد کنید'));}else{showToast('آدرس را در کادر وارد کنید');}return}
 if(action==='cx-clear-addr'){const cx=nxfCxEnsureState();cx.address='';cx.err='';cx.confirmed=false;nxfCxRerender();setTimeout(()=>document.getElementById('nxf-cx-address')?.focus(),20);return}
 if(action==='cx-switch-net'){const cx=nxfCxEnsureState();const toNet=target.dataset.net||'';const c=nxfCxCoin(cx.coin);if(c.networks.some(n=>n.id===toNet)){cx.network=toNet;cx.err='';cx.confirmed=false;nxfCxRerender();showToast(`شبکه به ${toNet} تغییر کرد`);}return}
 if(action==='cx-toggle-confirm'){const cx=nxfCxEnsureState();cx.confirmed=!cx.confirmed;nxfCxRerender();return}
 if(action==='cx-pay'){const cx=nxfCxEnsureState();cx.payMethod=target.dataset.pay||'card_to_card';nxfCxRerender();return}
 if(action==='cx-goto-step'){const cx=nxfCxEnsureState();const to=Number(target.dataset.step)||1;if(to>=3){const calc=nxfCxCalc(cx);if(!calc.validAmt||!calc.validAddr){cx.step=2;cx.err=!calc.validAmt?`مقدار مجاز بین ${nxfCxFmtCoin(calc.coin.minCoin)} تا ${formatNumber(calc.coin.maxCoin)} ${calc.coin.symbol} است.`:(calc.addrCheck.msg||`آدرس کیف پول ${calc.net.label} معتبر نیست.`);nxfCxRerender();return}}cx.step=to;cx.err='';nxfCxRerender();return}
 if(action==='cx-next'){const cx=nxfCxEnsureState();if(cx.step===1){cx.step=2;cx.err='';nxfCxRerender();return}if(cx.step===2){const calc=nxfCxCalc(cx);if(!calc.validAmt){cx.err=`مقدار مجاز بین ${nxfCxFmtCoin(calc.coin.minCoin)} تا ${formatNumber(calc.coin.maxCoin)} ${calc.coin.symbol} است.`;nxfCxRerender();return}if(!calc.validAddr){cx.err='لطفاً آدرس کیف پول را وارد کنید.';nxfCxRerender();return}cx.step=3;cx.err='';nxfCxRerender();return}}
 if(action==='cx-prev'){const cx=nxfCxEnsureState();if(cx.step>1){cx.step-=1;cx.err='';nxfCxRerender();}return}
 if(action==='cx-submit'){nxfCxSubmitOrder();return}
 if(action==='cx-reset'){state.cx=null;nxfCxEnsureState();nxfCxRerender();return}
 
 if(action==='cart'){openCart();return}
 if(action==='cart-close'){closeCart();return}
 if(action==='cart-retry'){renderCart();return}
 if(action==='cart-continue'){setPage('home');return}
 if(action==='cart-result-home'){state.cartReturn=null;state.cartPaymentMethod='card_to_card';setPage('home');return}
 if(action==='cart-add'){addProductToCart(Number(target.dataset.id)||0,false);return}
 if(action==='buy-now'){addProductToCart(Number(target.dataset.id)||0,true);return}
 if(action==='admin-catalog'){setPage('admin-catalog');return}
 if(action==='admin-product-save'){adminSaveProduct(Number(target.dataset.id)||0);return}
 if(action==='admin-product-ready'){adminMarkProductReady(Number(target.dataset.id)||0);return}
 if(action==='admin-product-toggle'){adminToggleProduct(Number(target.dataset.id)||0,Number(target.dataset.active)===1);return}
 if(action==='premium-plan'){setPage('product',{productId:Number(target.dataset.id)||0});return}
 if(action==='cart-qty'){changeCartQuantity(Number(target.dataset.id)||0,Number(target.dataset.quantity)||1);return}
 if(action==='cart-remove'){removeCartItem(Number(target.dataset.id)||0);return}
 if(action==='cart-coupon'){applyCartCoupon();return}
 if(action==='cart-coupon-clear'){applyCartCoupon('');return}
 if(action==='cart-payment'){state.cartPaymentMethod=target.dataset.method||'card_to_card';$$('[data-action=cart-payment]').forEach(x=>x.classList.toggle('selected',x.dataset.method===state.cartPaymentMethod));return}
 if(action==='cart-checkout'){submitCartCheckout();return}
 
 if(action==='wallet-method'){const method=target.dataset.method||'card_to_card',meta=walletMethodMeta(method,state.walletData||{});if(!meta.enabled){showToast(meta.reason);return}state.walletMethod=method;renderWallet();return}
 if(action==='wallet-next'){if(!state.walletMethod){showToast('ابتدا روش پرداخت را انتخاب کنید.');return}const meta=walletMethodMeta(state.walletMethod,state.walletData||{});if(!meta.enabled){showToast(meta.reason);return}state.walletAmount='';walletSetStep('amount');return}
 if(action==='wallet-back'){if(state.walletStep&&state.walletStep!=='home'){state.walletStep='home';renderWallet();return}window.r100SmartBack();return}
 if(action==='wallet-back-old-disabled'){if(state.walletStep==='card'){state.walletStep='amount';walletSetStep('amount')}else if(state.walletStep==='amount'||state.walletStep==='history'||state.walletStep==='submitted'){state.walletStep='home';walletSetStep('home')}else{setPage('home')}return}
 if(action==='wallet-amount-preset'){state.walletAmount=String(Number(target.dataset.amount)||'');renderWallet();return}
 if(action==='wallet-amt-clear'){state.walletAmount='';renderWallet();return}
 if(action==='wallet-key'){const k=String(target.dataset.k||'');let s=walletDigits(state.walletAmount||'0')||'0';if(k==='del'){s=s.length>1?s.slice(0,-1):'0'}else if(s==='0'){s=k==='000'?'0':k}else if(s.length+k.length<=12){s+=k}state.walletAmount=(s==='0'?'':s);renderWallet();return}
 if(action==='wallet-amount-continue'){const input=$('#nxfw-amount-input');if(input)state.walletAmount=walletDigits(input.value);const method=state.walletMethod||'card_to_card';const data=state.walletData||{};const meta=walletMethodMeta(method,data);if(!meta.enabled){showToast(meta.reason);return}if(method==='card_to_card'){createWalletCardTopup();return}showToast('این مسیر پرداخت هنوز در سرور فعال نیست.');return}
 if(action==='wallet-receipt-remove'){state.walletReceiptFile=null;if(state.walletReceiptPreviewUrl){try{URL.revokeObjectURL(state.walletReceiptPreviewUrl)}catch(_){ }state.walletReceiptPreviewUrl=''}renderWallet();return}
 if(action==='wallet-receipt-submit'){submitWalletReceipt();return}
 if(action==='wallet-copy'){const value=target.dataset.copy||'';if(!value){showToast('اطلاعاتی برای کپی وجود ندارد.');return}copyTextToClipboard(value).then(()=>showToast('اطلاعات کپی شد.')).catch(()=>showToast('کپی در این محیط در دسترس نیست.'));return}
 if(action==='account-copy-id'){const value=String(target.dataset.userId||'');if(!/^[1-9][0-9]{0,19}$/.test(value)){showToast('شناسه تلگرام معتبر در دسترس نیست.');return}copyTextToClipboard(value).then(()=>showToast('شناسه تلگرام کپی شد.')).catch(()=>showToast('کپی شناسه در این محیط در دسترس نیست.'));return}
 if(action==='wallet-refresh'){state.walletHomeRequests=null;state.walletHomeRequestsAt=0;loadWalletData(true).then(()=>renderWallet()).catch(e=>showToast(e.message||'دریافت اطلاعات ناموفق بود.'));return}
 if(action==='wallet-history'){state.walletHistoryType=target.dataset.type||'transactions';state.walletStep='history';state.walletHistoryData=null;walletSetStep('history');return}
 if(action==='wallet-finish'){state.walletStep='home';state.walletAmount='';state.walletTopup=null;state.walletReceiptResult=null;state.walletRequestKey=null;loadWalletData(true).catch(()=>{});walletSetStep('home');return}
 if(action==='loyalty-redeem'){redeemLoyaltyPoints();return}
 if(action==='loyalty-benefit-save'){saveVipBenefit();return}
 if(action==='loyalty-benefit-edit'){editVipBenefit(target);return}
 if(action==='loyalty-benefit-cancel'){editingVipBenefitId=0;editingVipBenefitActive=true;renderLoyalty();return}
 if(action==='loyalty-benefit-toggle'){toggleVipBenefit(Number(target.dataset.id)||0,Number(target.dataset.active)===1);return}
 if(action==='loyalty-open'){setPage('loyalty');return}
 if(action==='loyalty-scroll'){document.getElementById(target.dataset.section||'')?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(action==='loyalty-open-page'){setPage(target.dataset.page||'loyalty');return}
 if(action==='favorite-open'){setPage('product',{productId:target.dataset.id});return}
 if(action==='favorite-remove'){removeFavorite(Number(target.dataset.id)||0);return}
 if(action==='notifications'){setPage('notifications');return}
 if(action==='support'){setPage('support');return}
 if(action==='product'){setPage('product',{productId:target.dataset.id,category:state.category});return}
 if(action==='back'||action==='close-service'){
  if(state.page==='store'&&(state.selectedService||state.selectedServiceKey||state.service)){
   state.selectedService=null;
   state.selectedServiceKey=null;
   state.service=null;
   state.boostStep=1;
   state.page='home';
   if(typeof navigate==='function'){try{navigate('home');return;}catch(_){}}
   if(typeof render==='function'){render();return;}
   if(typeof renderHome==='function'){renderHome();return;}
   return;
  }
  if(typeof window.r100SmartBack==='function'){window.r100SmartBack();return;}
  state.page='home';
  if(typeof render==='function')render();
  return;
 }
 if(action==='share-referral'){const value=target.dataset.share||'';if(!value){showToast('لینک دعوت معتبر در دسترس نیست.');return}if(navigator.share){navigator.share({title:'دعوت به NEXFAI PREMIUM',text:'با لینک اختصاصی من وارد NEXFAI شو:',url:value}).then(()=>showToast('پنجره اشتراک‌گذاری باز شد.')).catch(error=>{if(error?.name!=='AbortError')showToast('اشتراک‌گذاری انجام نشد؛ لینک را کپی کنید.')})}else copyTextToClipboard(value).then(()=>showToast('لینک دعوت کپی شد.')).catch(()=>showToast('کپی لینک در این محیط در دسترس نیست.'));return}
 if(action==='copy'){const value=target.dataset.copy||'';copyTextToClipboard(value).then(()=>showToast('لینک دعوت کپی شد.')).catch(()=>showToast('کپی لینک در این محیط در دسترس نیست.'));return}
}
document.addEventListener('error',event=>{
 const img=event.target;
 if(!(img instanceof HTMLImageElement))return;
 if(img.closest('.nxf-special-ai-logos')){img.classList.add('nxf-logo-failed');img.alt='لوگوی '+(img.alt||'برند');return}
 // Keep receipt/payment image elements intact; local object-URL previews handle their own errors.
 if(img.closest('.nxfw-payment-detail')){img.alt='';img.classList.add('nxf-image-failed');return}
 // Neutral, text-free fallback for other remote images.
 const placeholder=document.createElement('span');placeholder.className='nxf-image-placeholder';placeholder.setAttribute('aria-hidden','true');
 img.replaceWith(placeholder);
},true);
window.addEventListener('error',event=>{if(event.target!==window)return;showRuntimeError(event.error||event.message||'runtime error')});
window.addEventListener('unhandledrejection',event=>showRuntimeError(event.reason||'unhandled promise rejection'));
document.addEventListener('change',event=>{
 const e=event;const input=event.target.closest('#nxfw-receipt-file');if(!input)return;const file=input.files&&input.files[0];if(!file)return;if(!/^image\/(jpeg|png|webp)$/i.test(file.type||'')){showToast('فقط تصویر JPG، PNG یا WebP پذیرفته می‌شود.');input.value='';return}if(file.size>10*1024*1024){showToast('حجم تصویر باید حداکثر 10 مگابایت باشد.');input.value='';return}if(state.walletReceiptPreviewUrl){try{URL.revokeObjectURL(state.walletReceiptPreviewUrl)}catch(_){ }}state.walletReceiptFile=file;state.walletReceiptPreviewUrl=URL.createObjectURL(file);renderWallet()});
document.addEventListener('input',event=>{
 const e=event;
 if(!e||!e.target)return;
 if(e.target.id==='nxf-ad3-cpm'){
  state.adsBaseCpm=String(e.target.value||'0.10');
  if(typeof r100AdsUpdateLiveDom==='function')r100AdsUpdateLiveDom();
  return;
 }
 if(e.target.id==='nxf-ad3-views'){
  state.adsViews=String(e.target.value||'10000');
  if(typeof r100AdsUpdateLiveDom==='function')r100AdsUpdateLiveDom();
  return;
 }
 if(e.target&&e.target.id==='nxf-ad3-link'){state.adsV3Link=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ad3-kw'){state.adsV3Keywords=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ad3-text'){
  state.adsV3Text=e.target.value;
  const c=document.getElementById('nxf-ad3-cnt');
  if(c){const len=e.target.value.length;c.textContent=`${formatNumber(len)} / 160`;c.className=len>160?'is-err':'';}
  return;
 }
 if(e.target&&e.target.id==='nxf-ad3-budget'){
  state.adsV3Budget=e.target.value;
  const b=parseFloat(String(e.target.value||'').replace(/,/g,'.'))||0;
  const ok=b>=1;
  const r=Number(window.__NXF_PREVIEW_DB?.rates?.ton_toman||window.__NXF_LIVE_STATS__?.ton_toman||185000);
  const tmn=ok?Math.round(b*r):0;
  const est=document.getElementById('nxf-ad3-est');
  if(est) est.textContent=ok?`≈ ${formatNumber(tmn)} تومان`:'حداقل 1 TON';
  const sTon=document.getElementById('nxf-ad3-s-ton');if(sTon) sTon.textContent=`${formatNumber(b)} TON`;
  const sTmn=document.getElementById('nxf-ad3-s-tmn');if(sTmn) sTmn.textContent=ok?`${formatNumber(tmn)} تومان`:'—';
  document.querySelectorAll('.nxf-ad3-qbtn').forEach(btn=>btn.classList.toggle('is-active',Math.abs(Number(btn.dataset.ab)-b)<0.001));
  return;
 }
 if(e.target&&e.target.id==='nxf-ao-text'){
  const v=String(e.target.value||'').slice(0,160);
  state.adsOffText=v;
  const ch=document.getElementById('nxf-ao-char');
  if(ch){ch.textContent=`${formatNumber(v.length)}/160`;ch.classList.toggle('is-err',v.length>160);}
  const pv=document.getElementById('nxf-ao-pv-text');
  if(pv) pv.textContent=v||'متن تبلیغ شما این‌جا نمایش داده می‌شود.';
  return;
 }
 if(e.target&&(e.target.id==='nxf-ao-budget'||e.target.id==='nxf-ao-calc-budget'||e.target.id==='nxf-ao-cpm'||e.target.id==='nxf-ao-calc-cpm')){
  const isBud=e.target.id.includes('budget');
  if(isBud) state.adsOffBudget=e.target.value; else state.adsOffCpm=e.target.value;
  const b=Number(state.adsOffBudget||0);
  const c=Number(state.adsOffCpm||0);
  const est=r100AdsEstImpressions(b,c);
  const bar=document.getElementById('nxf-ao-est-bar');
  if(bar){const st=bar.querySelector('strong');if(st)st.textContent=est>0?formatNumber(est):'—';}
  const w=document.getElementById('nxf-ao-cpm-warn');
  if(w) w.classList.toggle('is-show',String(state.adsOffCpm||'').trim()!==''&&c<0.1);
  return;
 }
 if(e.target&&e.target.id==='nxf-ao-dest'){state.adsOffDestLink=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ao-camp'){state.adsOffCampName=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ao-btnlink'){state.adsOffBtnLink=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ao-tch'){state.adsOffTargetCh=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ao-desc'){state.adsOffDesc=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ao-lang'){state.adsOffLang=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ad-link-inp'){
  state.adsDestLink=e.target.value;
  const t=String(e.target.value||'').trim();
  const ok=/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]{3,}$/i.test(t)||/^@[A-Za-z0-9_]{4,}$/.test(t);
  const h=document.getElementById('nxf-ad-link-hint');
  if(h){h.className='nxf-bs-link-hint '+(t?(ok?'is-ok':'is-err'):'');h.textContent=t?(ok?'✓ لینک تلگرام معتبر است':'لینک باید به کانال، پست یا ربات تلگرام باشد'):'طبق قوانین رسمی Telegram Ads فقط لینک‌های داخل تلگرام مجاز هستند.';}
  return;
 }
 if(e.target&&e.target.id==='nxf-ad-text-inp'){
  const v=String(e.target.value||'');state.adsText=v;
  const c=document.getElementById('nxf-ad-char-count');if(c){c.textContent=`${formatNumber(v.length)} / 160`;c.classList.toggle('is-err',v.length>160);}
  const w=document.getElementById('nxf-ad-linebreak-warn');if(w)w.classList.toggle('is-show',/\r|\n/.test(v));
  const p=document.getElementById('nxf-ad-pv-text');if(p)p.textContent=v.trim()||'متن تبلیغ شما اینجا دقیقاً شبیه پیام رسمی اسپانسرشده در کانال‌های تلگرام نمایش داده می‌شود.';
  return;
 }
 if(e.target&&e.target.id==='nxf-ad-targets-inp'){state.adsTargetChannels=e.target.value;return}
 if(e.target&&e.target.id==='nxf-ad-views-inp'){
  const clean=String(e.target.value||'').replace(/[^\d]/g,'');state.adsViewsDraft=clean;
  const v=Math.floor(Number(clean)||0);const ok=v>=15000&&v<=1000000;
  document.querySelectorAll('[data-action="ads-set-views"]').forEach(b=>b.classList.toggle('is-active',Number(b.dataset.aviews)===v));
  const sum=document.getElementById('nxf-ad-summary');
  if(sum){
   const mt=state.adsMediaType||'text';
   const rows=sum.querySelectorAll('.nxf-bs-sum-row strong');
   if(rows.length>=4){rows[2].textContent=ok?`${formatNumber(v)} ویو`:'حداقل 15,000 ویو';rows[3].textContent=ok?`${formatNumber(r100AdsCalcPrice(v,mt))} تومان`:'—';}
  }
  return;
 }
 if(!e||!e.target)return;
 if(e.target&&e.target.id==='nxf-mem-qty-inp'){
  const clean=nxfCleanDigits(String(e.target.value||''));
  state.memQtyDraft=clean;
  const p=r100FindMemPlan(state.memPlanKey||'guaranteed');
  const q=Math.floor(Number(clean)||0);
  const ok=q>=p.min&&q<=p.max;
  const sumEl=document.getElementById('nxf-mem-live-sum');
  if(sumEl){
   sumEl.innerHTML=ok
    ?`<span>مجموع (${formatNumber(q)} ممبر)</span><strong>${formatNumber(r100MemCalcTotal(p.unitPrice,q))} تومان</strong>`
    :`<span class="is-err">لطفاً عددی بین ${formatNumber(p.min)} تا ${formatNumber(p.max)} وارد کنید</span><strong>—</strong>`;
  }
  const btn=document.querySelector('[data-action="mem-go-step3"]');
  if(btn) btn.disabled=!ok;
  document.querySelectorAll('.nxf-bs-qchip').forEach(c=>c.classList.toggle('is-active',Number(c.dataset.mqty)===q));
  return;
 }
 if(e.target&&e.target.id==='nxf-mem-link-inp'){
  const v=String(e.target.value||'');
  state.memLinkDraft=v;
  const t=v.trim();
  const ok=/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]{3,}$/i.test(t)||/^@[A-Za-z0-9_]{4,}$/.test(t);
  const h=document.getElementById('nxf-mem-link-hint');
  if(h){
   h.className='nxf-bs-link-hint '+(t?(ok?'is-ok':'is-err'):'');
   h.textContent=t?(ok?'✓ لینک مقصد معتبر است':'لینک باید با t.me/ یا @ شروع شود'):'کانال یا گروه باید عمومی باشد تا ارسال بدون خطا انجام شود.';
  }
  return;
 }
 if(event.target&&event.target.id==='nxf-rx3-custom-inp'){state.rxV3CustomEmoji=event.target.value;return}
 if(event.target&&event.target.id==='nxf-rx3-qty-inp'){
  state.rxV3QtyDraft=String(event.target.value||'').replace(/[^\d]/g,'');
  const s=r100RxCalcSummary(state.rxV3Tier||'normal',state.rxV3QtyDraft,state.rxV3LinkDraft||'');
  const qEl=document.getElementById('nxf-rx3-sum-qty');
  const tEl=document.getElementById('nxf-rx3-sum-total');
  if(qEl) qEl.textContent=s.qOk?`${formatNumber(s.q)} عدد`:'نامعتبر';
  if(tEl) tEl.textContent=s.qOk?`${formatNumber(s.total)} تومان`:'—';
  document.querySelectorAll('.nxf-bs-qchip').forEach(c=>c.classList.toggle('is-active',Number(c.dataset.rqty)===s.q));
  return;
 }
 if(event.target&&event.target.id==='nxf-rx3-link-inp'){
  state.rxV3LinkDraft=event.target.value;
  const s=r100RxCalcSummary(state.rxV3Tier||'normal',state.rxV3QtyDraft||'100',state.rxV3LinkDraft);
  const h=document.getElementById('nxf-rx3-link-hint');
  if(h){
   h.className='nxf-bs-link-hint '+(state.rxV3LinkDraft.trim()?(s.links.length?'is-ok':'is-err'):'');
   h.textContent=state.rxV3LinkDraft.trim()?(s.links.length?`✓ ${formatNumber(s.links.length)} لینک پست معتبر شناسایی شد`:'لینک باید شامل آیدی کانال و شماره پست باشد (مثال: https://t.me/channel/123)'):'مثال: https://t.me/nexfai/154';
  }
  const pEl=document.getElementById('nxf-rx3-sum-posts');
  const tEl=document.getElementById('nxf-rx3-sum-total');
  if(pEl) pEl.textContent=s.links.length?`${formatNumber(s.links.length)} پست`:'1 پست';
  if(tEl) tEl.textContent=s.qOk?`${formatNumber(s.total)} تومان`:'—';
  return;
 }
 if(event.target&&event.target.id==='nxf-rx2-custom-inp'){state.rxV2CustomEmoji=event.target.value;return}
 if(event.target&&event.target.id==='nxf-rx2-links-inp'){state.rxV2LinksText=event.target.value;return}
 if(event.target&&event.target.id==='nxf-rx2-qty-inp'){
  state.rxV2Qty=String(event.target.value||'').replace(/[^\d]/g,'');
  return;
 }
 if(event.target&&event.target.id==='nxf-bs-qty-inp'){
  const raw=String(event.target.value||'');
  const clean=raw.replace(/[^\d۰-۹٠-٩]/g,'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).slice(0,5);
  if(raw!==clean) event.target.value=clean;
  state.boostQtyDraft=clean;
  if(window.__nxfBsRaf) cancelAnimationFrame(window.__nxfBsRaf);
  window.__nxfBsRaf=requestAnimationFrame(()=>{
   const q=clean?parseInt(clean,10):0;
   const ok=q>=1&&q<=20000;
   const sumEl=document.getElementById('nxf-bs-live-sum');
   if(sumEl){
    const lbl=sumEl.firstElementChild;
    const val=sumEl.lastElementChild;
    const {dur}=r100FindBoostDur(state.boostDurKey||'g_14_30');
    if(lbl){
     lbl.className=ok?'':'is-err';
     lbl.textContent=ok?`مجموع (${q.toLocaleString('en-US')} بوست × ${dur.unitPrice.toLocaleString('en-US')} تومان)`:'لطفاً عددی بین 1 تا 20,000 وارد کنید';
    }
    if(val){
     val.textContent=ok?`${Math.round(q*dur.unitPrice).toLocaleString('en-US')} تومان`:'—';
    }
   }
   const btn=document.querySelector('[data-action="boost-go-step4"]');
   if(btn&&btn.disabled===ok) btn.disabled=!ok;
   const chips=document.getElementsByClassName('nxf-bs-qchip');
   for(let i=0;i<chips.length;i++){
    const active=Number(chips[i].dataset.bqty)===q;
    if(chips[i].classList.contains('is-active')!==active) chips[i].classList.toggle('is-active',active);
   }
  });
  return;
 }
 if(event.target&&event.target.id==='nxf-bs-link-inp'){
  const v=String(event.target.value||'');
  state.boostLinkDraft=v;
  const t=v.trim();
  const ok=/^(https?:\/\/)?(t\.me|telegram\.me)\/(boost\/[A-Za-z0-9_+\-\/]+|boost\?c=[0-9]+|[A-Za-z0-9_+\-\/]{3,}(\?boost(=[0-9]*)?)?)$/i.test(t)||/^@[A-Za-z0-9_]{4,}$/.test(t);
  const h=document.getElementById('nxf-bs-link-hint');
  if(h){
   h.className='nxf-bs-link-hint '+(t?(ok?'is-ok':'is-err'):'');
   h.textContent=t?(ok?'✓ لینک مقصد معتبر است':'لینک بوست باید با t.me/boost/ یا t.me/ شروع شود'):'لینک بوست را از بخش تنظیمات کانال یا گروه کپی کنید.';
  }
  return;
 }
 if(event.target&&event.target.id==='nxf-nft-link-inp'){state.nftLinkDraft=event.target.value;return}
 if(event.target&&event.target.id==='nxf-nft-user-inp'){state.nftUserDraft=event.target.value;return}
 if(event.target&&event.target.id==='nxf-rent-link-inp'){state.nftRentLinkDraft=event.target.value;return}
 if(event.target&&event.target.id==='nxf-rent-user-inp'){state.nftRentUserDraft=event.target.value;return}const input=event.target.closest('[data-orders-search]');if(!input)return;state.ordersSearch=input.value;state.ordersPage=1;if(state.ordersSearchTimer)clearTimeout(state.ordersSearchTimer);state.ordersSearchTimer=setTimeout(()=>{if(state.page==='orders')renderOrders()},280)});
document.addEventListener('keydown',event=>{if(event.key!=='Enter')return;const input=event.target.closest('[data-orders-search]');if(input){event.preventDefault();state.ordersSearch=input.value;state.ordersPage=1;if(state.ordersSearchTimer)clearTimeout(state.ordersSearchTimer);renderOrders()}});
document.addEventListener('click',event=>{const nav=event.target.closest('[data-page]');if(nav){setPage(nav.dataset.page);return}const action=event.target.closest('[data-action]');if(action){clickAction(action);return}});
window.addEventListener('popstate',()=>{const path=location.pathname.split('/').filter(Boolean).pop()||'home';const params=new URLSearchParams(location.search);const page=path==='referrals'?'earnings':(['home','store','cart','orders','wallet','account','loyalty','favorites','notifications','support','missions','settings','security','admin-referrals','wallet-transactions','wallet-topup','wallet-requests','wallet-transfer','wallet-admin','admin-wallet','admin-catalog'].includes(path)?path:'home');state.page=params.get('product_id')?'product':page;state.category=params.get('category');state.productId=params.get('product_id');state.walletStep=page==='wallet'?(params.get('wallet_step')||'home'):'home';state.walletMethod=params.get('wallet_method')||state.walletMethod;setActiveNav(page);render();const view=$('#view');if(view)view.scrollTop=0});

// R74: restore the current Mini App view after Telegram reactivates a minimized WebView.
let nxfResumeRecoveryTimers=[];
function recoverNexfaiView(reason){
 nxfResumeRecoveryTimers.forEach(clearTimeout);nxfResumeRecoveryTimers=[];
 const recover=()=>{
  try{
   if(document.visibilityState==='hidden')return;
   const app=$('#app');if(!app)return;
   let view=$('#view');
   if(!view){
    view=document.createElement('main');view.id='view';view.tabIndex=-1;view.setAttribute('aria-live','polite');
    const nav=$('.nxf-bottom-nav');app.insertBefore(view,nav||null);
   }
   if(!view.children.length&&!view.textContent.trim()){
    if(!state.page)state.page='home';
    setActiveNav(state.page);
    render();
   }
   if(window.__SEYED_MINIAPP_TMA?.syncViewport)window.__SEYED_MINIAPP_TMA.syncViewport();
  }catch(error){showRuntimeError(error)}
 };
 try{requestAnimationFrame(()=>requestAnimationFrame(recover))}catch(_){setTimeout(recover,40)}
 [90,240,480].forEach(delay=>{const timer=setTimeout(recover,delay);nxfResumeRecoveryTimers.push(timer)});
}
window.addEventListener('seyed:tma-activated',()=>recoverNexfaiView('telegram-activated'));
window.addEventListener('pageshow',()=>recoverNexfaiView('pageshow'));
window.addEventListener('focus',()=>recoverNexfaiView('focus'));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')recoverNexfaiView('visible')});

function start(){
 try{
  try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(_){}
  const app=$('#app');if(!app)return;app.innerHTML=shell();
  const path=location.pathname.split('/').filter(Boolean).pop()||'home';const params=new URLSearchParams(location.search);
  if(path==='store'&&params.get('product_id')){state.page='product';state.category=params.get('category');state.productId=params.get('product_id')}
  else if(path==='store'){state.page='store';state.category=params.get('category')}
  else if(path==='referrals'){state.page='earnings'}
  else if(['orders','wallet','account','loyalty','favorites','cart','notifications','support','missions','settings','security','admin-referrals','wallet-transactions','wallet-topup','wallet-requests','wallet-transfer','wallet-admin','admin-wallet'].includes(path)){state.page=path;if(path==='wallet'){state.walletStep=params.get('wallet_step')||'home';state.walletMethod=params.get('wallet_method')||'card_to_card'}}
  else{state.page='home'}
  setActiveNav(state.page);render();const view=$('#view');if(view)view.scrollTop=0;announceEntryReady();
 }catch(error){showRuntimeError(error);try{window.dispatchEvent(new Event('nxf:app-failed'))}catch(_){}}
}
window.addEventListener('seyed:tma-sdk-ready',()=>{if(!state.startupWarmPromise&&initData())warmStartupData()},{once:true});


document.addEventListener('input',ev=>{
 const _el=ev.target;
 if(_el&&_el.id==='nxf-vw-posts-inp'){
  let clean=(window.nxfToEnDigits?window.nxfToEnDigits(_el.value):String(_el.value||'')).replace(/[^0-9]/g,'');
  if(clean.length>1) clean=clean.replace(/^0+/,'');
  if(clean!==''&&Number(clean)>100){
   clean='100';
  }
  if(_el.value!==clean){ _el.value=clean; }
  const n=clean===''?0:Math.floor(Number(clean)||0);
  const ok=n>=1&&n<=100;
  state.vwPostsDraft=clean;
  if(ok) state.vwPostsCount=n;
  const h=document.getElementById('nxf-vw-posts-hint');
  if(h){
   h.className='nxf-vw-posts-hint'+(clean&&!ok?' is-err':'');
   h.innerHTML=ok?`انتخاب فعلی: <strong dir="ltr">${n}</strong> پست آخر کانال`:'لطفاً عددی بین 1 تا 100 وارد کنید';
  }
  document.querySelectorAll('.nxf-vw-post-pill').forEach(c=>c.classList.toggle('is-active',ok&&Number(c.dataset.vposts)===n));
  return;
 }
 if(_el&&_el.id==='nxf-vw-qty-inp'){
  let clean=(window.nxfToEnDigits?window.nxfToEnDigits(_el.value):String(_el.value||'')).replace(/[^0-9]/g,'');
  if(clean.length>1) clean=clean.replace(/^0+/,'');
  if(clean!==''&&Number(clean)>100000) clean='100000';
  if(_el.value!==clean){ _el.value=clean; }
  state.vwQtyDraft=clean;
  const q=Math.floor(Number(clean)||0);
  const ok=q>=100&&q<=100000;
  const md=state.vwMode==='multi'?'multi':'single';
  const sp=state.vwSpeed==='fast'?'fast':'normal';
  const pc=Math.max(1,Math.min(100,Math.floor(Number(state.vwPostsCount||5)||5)));
  const sumBar=document.getElementById('nxf-vw-live-sum');
  if(sumBar){
   sumBar.innerHTML=ok
    ?`<span>مجموع (${vwFmtNum(q)} ویو${md==='multi'?` × ${vwFmtNum(pc)} پست`:''})</span><strong>${vwFmtNum(r100ViewsCalcTotal(q,pc,md,sp))} تومان</strong>`
    :`<span class="is-err">لطفاً عددی بین 100 تا 100,000 برای هر پست وارد کنید</span><strong>—</strong>`;
  }
  const nBtn=document.querySelector('[data-action="vw-go-step3"]');
  if(nBtn) nBtn.disabled=!ok;
  document.querySelectorAll('.nxf-vw-pkg').forEach(c=>c.classList.toggle('is-active',Number(c.dataset.vqty)===q));
  return;
 }
 if(_el&&_el.id==='nxf-vw-link-inp'){
  const v=String(_el.value||'');
  state.vwLinkDraft=v;
  const mode=state.vwMode==='multi'?'multi':'single';
  const chk=r100ViewsLinkOk(v,mode);
  const h=document.getElementById('nxf-vw-link-hint');
  if(h){
   h.className='nxf-vw-link-hint '+(chk.empty?'':(chk.valid?'is-ok':'is-err'));
   h.textContent=chk.empty?(mode==='multi'?'کانال باید عمومی باشد تا ویو روی پست‌های آخر ثبت شود.':'لینک مستقیم پست عمومی تلگرام را وارد کنید.'):(chk.valid?'✓ لینک معتبر است':'فرمت لینک صحیح نیست');
  }
  return;
 }
 if(_el&&_el.id==='nxf-nft-link-inp'){state.nftLinkDraft=_el.value;return;}
 if(_el&&_el.id==='nxf-nft-user-inp'){state.nftUserDraft=_el.value;return;}
 if(_el&&_el.id==='nxf-st-custom-qty'){
  state.starsQty=_el.value;
  state.starsQtyDirty=true;
  const norm=r100NormalizeDigits(_el.value).trim();
  const q=norm&&/^[0-9]{1,7}$/.test(norm)?Number(norm):0;
  const ok=Number.isInteger(q)&&q>=50&&q<=100000;
  const box=_el.closest('.nxf-st-input-box');
  if(box)box.classList.toggle('has-error',!ok&&!!_el.value);
  getProducts().then(all=>{
   const stars=(Array.isArray(all)?all:[]).filter(x=>String(x.category||'').toLowerCase()==='stars');
   const unit=r100StarsUnitPrice(stars);
   const total=ok?Math.round(q*unit):0;
   const tEl=document.getElementById('nxf-st-total-txt');
   if(tEl)tEl.innerHTML=ok?`<strong>${formatNumber(total)}</strong><span>تومان</span>`:'<span class="is-err">حداقل 50 استارز</span>';
   const bBuy=document.getElementById('nxf-st-custom-buy');
   const bCart=document.getElementById('nxf-st-custom-cart');
   [bBuy,bCart].forEach(b=>{if(!b)return;b.disabled=!ok;b.dataset.qty=String(q);b.dataset.price=String(total);});
  }).catch(()=>{});
  return;
 }
 const el=ev.target;
 if(!el)return;
 if(el.dataset&&el.dataset.svcInput){
  r100SetDraft(Number(el.dataset.svcInput)||0,el.dataset.fkey,el.value);
  if(el.dataset.premUname){
   const badge=$('#nxf-prem-uname-badge');
   const val=String(el.value||'').trim();
   const ok=val.length>0&&!r100ValidateField({type:'username',required:true},val);
   if(badge){badge.className=ok?'nxf-prem-valid-badge':'nxf-field-req';badge.textContent=ok?'✓ آیدی معتبر':'الزامی';}
  }
 }else if(el.id==='nxf-admin-search-input'){
  state.adminSearch=el.value;
  clearTimeout(state._admSrchT);
  state._admSrchT=setTimeout(()=>renderAdminHub('catalog'),220);
 }
});

/* ===== NEXFAI R100 MODULAR SERVICE PAGES, SUPPORT, ACCOUNT & ADMIN HUB ===== */
function r100Skeleton(title,sub){
 return `<section class="nxf-page">${headerTitle(title,sub)}<div class="nxf-skel-wrap"><div class="nxf-skel-card"></div><div class="nxf-skel-line w60"></div><div class="nxf-skel-line w40"></div><div class="nxf-skel-card"></div></div></section>`;
}
function r100GetDraft(pid,schema){
 const key=String(pid||0);
 if(!state.serviceFormDrafts[key])state.serviceFormDrafts[key]={};
 const draft=state.serviceFormDrafts[key];
 (Array.isArray(schema)?schema:[]).forEach(f=>{
  if(draft[f.key]===undefined&&f.type==='number')draft[f.key]='1';
 });
 return draft;
}
function r100SetDraft(pid,fieldKey,val){
 const key=String(pid||0);
 if(!state.serviceFormDrafts[key])state.serviceFormDrafts[key]={};
 state.serviceFormDrafts[key][fieldKey]=val;
 if(state.serviceFormErrors[key])delete state.serviceFormErrors[key][fieldKey];
}
function r100ValidateField(field,rawVal){
 const val=String(rawVal??'').trim();
 if(field.required&&!val)return `تکمیل «${field.label||field.key}» الزامی است.`;
 if(!val)return '';
 if(field.type==='username'){
  const clean=val.replace(/^@/,'');
  if(!/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(clean))return 'آیدی تلگرام باید با حرف انگلیسی شروع شود و 4 تا 32 نویسه مجاز داشته باشد.';
 }
 if(field.type==='url'){
  if(!/^https?:\/\/.+/i.test(val)&&!/^t\.me\/.+/i.test(val))return 'لینک معتبر وارد کنید (مثلاً https://t.me/...).';
 }
 if(field.type==='number'){
  const n=Number(val.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const min=field.min!==undefined?Number(field.min):1;
  const max=field.max!==undefined?Number(field.max):9999;
  if(!Number.isFinite(n)||n<min||n>max)return `مقدار باید عددی بین ${formatNumber(min)} تا ${formatNumber(max)} باشد.`;
 }
 if(field.max_length&&val.length>Number(field.max_length)){
  return `حداکثر طول مجاز ${formatNumber(field.max_length)} نویسه است.`;
 }
 return '';
}
function r100ValidateProductForm(product){
 const pid=Number(product?.id||0);
 const schema=Array.isArray(product?.form_schema)?product.form_schema:[];
 const draft=r100GetDraft(pid,schema);
 const errs={};
 let firstErr='';
 schema.forEach(f=>{
  const msg=r100ValidateField(f,draft[f.key]);
  if(msg){errs[f.key]=msg;if(!firstErr)firstErr=msg;}
 });
 state.serviceFormErrors[String(pid)]=errs;
 return {ok:!firstErr,firstErr,errs,draft};
}
function r100RenderField(pid,field){
 const draft=r100GetDraft(pid,[field]);
 const errs=state.serviceFormErrors[String(pid)]||{};
 const val=draft[field.key]??'';
 const err=errs[field.key]||'';
 const reqBadge=field.required?'<span class="nxf-field-req">الزامی</span>':'<span class="nxf-field-opt">اختیاری</span>';
 const isLtr=(field.type==='username'||field.type==='url'||field.type==='number')?'1':'0';
 let inputHtml='';
 if(field.type==='choice'&&Array.isArray(field.choices)){
  inputHtml=`<div class="nxf-chip-row">${field.choices.map(c=>`<button type="button" class="nxf-chip ${String(val)===String(c)?'is-active':''}" data-action="svc-choice" data-pid="${pid}" data-fkey="${escapeHtml(field.key)}" data-val="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>`;
 }else if(field.type==='textarea'){
  const maxLen=field.max_length?` maxlength="${Number(field.max_length)}"`:'';
  inputHtml=`<textarea data-svc-input="${pid}" data-fkey="${escapeHtml(field.key)}" placeholder="${escapeHtml(field.placeholder||'')}"${maxLen}>${escapeHtml(val)}</textarea>`;
 }else if(field.type==='number'){
  const numVal=Math.max(Number(field.min||1),Number(val||field.min||1)||1);
  inputHtml=`<div class="nxf-stepper"><button type="button" data-action="svc-step" data-pid="${pid}" data-fkey="${escapeHtml(field.key)}" data-delta="-1" data-min="${Number(field.min||1)}" data-max="${Number(field.max||20)}">−</button><span>${formatNumber(numVal)}</span><button type="button" data-action="svc-step" data-pid="${pid}" data-fkey="${escapeHtml(field.key)}" data-delta="1" data-min="${Number(field.min||1)}" data-max="${Number(field.max||20)}">+</button></div>`;
 }else{
  inputHtml=`<input type="${field.type==='url'?'url':'text'}" data-ltr="${isLtr}" data-svc-input="${pid}" data-fkey="${escapeHtml(field.key)}" value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder||'')}">`;
 }
 return `<div class="nxf-field"><div class="nxf-field-label"><span>${escapeHtml(field.label||field.key)}</span>${reqBadge}</div>${inputHtml}${err?`<div class="nxf-field-error">${escapeHtml(err)}</div>`:''}</div>`;
}
function r100OrderSummaryBox(product,svc){
 if(!product)return '';
 const pid=Number(product.id||0);
 const canBuy=!!(product.available&&product.price_available&&product.active&&!product.activation_required);
 const priceText=product.price_available?formatMoney(product.price,product.currency):'در انتظار قیمت‌گذاری مدیر';
 const statusText=canBuy?'آماده ثبت سفارش':(product.activation_required?'پیش‌نویس — در حال آماده‌سازی':'فعلاً غیرقابل سفارش');
 return `<section class="nxf-order-summary" aria-label="خلاصه سفارش">
  <div class="nxf-info-row"><span>خدمت انتخابی</span><strong>${escapeHtml(product.name||'')}</strong></div>
  <div class="nxf-info-row"><span>وضعیت ارائه</span><strong class="nxf-status ${canBuy?'':'unavailable'}">${statusText}</strong></div>
  ${product.inventory_enabled?`<div class="nxf-info-row"><span>موجودی ثبت‌شده</span><strong>${formatNumber(product.stock_quantity??0)}</strong></div>`:''}
  <div class="nxf-order-summary-total"><span>مبلغ نهایی</span><strong>${priceText}</strong></div>
  <div class="nxf-order-summary-actions">
   <button type="button" class="nxf-prem-buy-btn" data-action="svc-buy-now" data-id="${pid}" ${canBuy?'':'disabled'}>پرداخت و خرید مستقیم</button>
   <button type="button" class="nxf-secondary" data-action="svc-cart-add" data-id="${pid}" ${canBuy?'':'disabled'}>افزودن به سبد خرید</button>
  </div>
  ${!canBuy?`<small class="nxf-product-unavailable-note">این محصول تا زمان تأیید تأمین‌کننده، قیمت نهایی و روش تحویل توسط مدیر فروشگاه قابل خرید نیست.</small>`:''}
 </section>`;
}
function r100ProductMetaPanels(product){
 if(!product)return '';
 const features=Array.isArray(product.features)?product.features:[];
 const specs=Array.isArray(product.specifications)?product.specifications:[];
 const faqs=Array.isArray(product.faq)?product.faq:[];
 return `
  ${features.length?`<section class="nxf-panel"><h3 class="nxf-panel-title">ویژگی‌ها و مزایا</h3><ul class="nxf-checklist">${features.map((f,i)=>`<li><i>${formatNumber(i+1)}</i><span>${escapeHtml(f)}</span></li>`).join('')}</ul></section>`:''}
  ${specs.length?`<section class="nxf-panel"><h3 class="nxf-panel-title">مشخصات فنی و شرایط</h3>${specs.map(s=>`<div class="nxf-info-row"><span>${escapeHtml(s.label||'')}</span><strong>${escapeHtml(s.value||'')}</strong></div>`).join('')}</section>`:''}
  ${product.delivery_notes?`<section class="nxf-panel"><h3 class="nxf-panel-title">نحوه تحویل</h3><p class="nxf-product-rich-text">${escapeHtml(product.delivery_notes)}</p></section>`:''}
  ${product.terms_text?`<section class="nxf-panel"><h3 class="nxf-panel-title">شرایط و قوانین</h3><p class="nxf-product-rich-text">${escapeHtml(product.terms_text)}</p></section>`:''}
  ${faqs.length?`<section class="nxf-panel"><h3 class="nxf-panel-title">سوالات متداول</h3>${faqs.map(f=>`<details class="nxf-product-faq-item"><summary>${escapeHtml(f.question||'سوال')}</summary><p>${escapeHtml(f.answer||'')}</p></details>`).join('')}</section>`:''}
 `;
}
function r100Hero(svcKey,badge,title,desc,img){
 return `<header class="nxf-svc-hero" data-svc="${escapeHtml(svcKey)}">
  <div class="nxf-svc-hero-copy">
   <span class="nxf-svc-badge">${escapeHtml(badge)}</span>
   <h2>${escapeHtml(title)}</h2>
   <p>${escapeHtml(desc)}</p>
  </div>
  <div class="nxf-svc-hero-art"><img src="${imagePath(img)}" alt="${escapeHtml(title)}" decoding="async"></div>
 </header>`;
}
function r100PickSelected(svcKey,list){
 const savedId=Number(state.selectedProductByService[svcKey]||0);
 const found=list.find(x=>Number(x.id)===savedId);
 if(found)return found;
 const active=list.find(x=>x.available&&x.price_available&&x.active&&!x.activation_required);
 const pick=active||list[0]||null;
 if(pick)state.selectedProductByService[svcKey]=Number(pick.id);
 return pick;
}
function r100SvcFormSection(product,heading='اطلاعات موردنیاز برای ثبت سفارش'){
 if(!product)return '';
 const schema=Array.isArray(product.form_schema)?product.form_schema:[];
 if(!schema.length)return '';
 return `<section class="nxf-panel"><h3 class="nxf-panel-title">${escapeHtml(heading)}</h3><div class="nxf-svc-form">${schema.map(f=>r100RenderField(Number(product.id),f)).join('')}</div></section>`;
}

/* Dedicated Service Renderers */
function r100DiamondCrownSvg(){
 return `<svg class="nxf-dia-crown-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="nxfDiaGold" x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#F9E9C2"/><stop offset="48%" stop-color="#D9A441"/><stop offset="100%" stop-color="#A6721B"/>
   </linearGradient>
   <linearGradient id="nxfDiaCrystal" x1="16" y1="7" x2="16" y2="23" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#EEDCFA"/><stop offset="45%" stop-color="#9B2CD6"/><stop offset="100%" stop-color="#45105F"/>
   </linearGradient>
  </defs>
  <path d="M5.5 22.5L3.8 11.2L10.6 15.6L16 7.5L21.4 15.6L28.2 11.2L26.5 22.5H5.5Z" fill="url(#nxfDiaCrystal)" stroke="url(#nxfDiaGold)" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M16 7.5L13 17L16 22.5L19 17L16 7.5Z" fill="#EEDCFA" fill-opacity=".35"/>
  <path d="M7.2 25.2H24.8" stroke="url(#nxfDiaGold)" stroke-width="2" stroke-linecap="round"/>
  <circle cx="16" cy="6.2" r="1.5" fill="#F9E9C2" stroke="#D9A441" stroke-width=".8"/>
  <circle cx="3.8" cy="10.2" r="1.2" fill="#F9E9C2"/>
  <circle cx="28.2" cy="10.2" r="1.2" fill="#F9E9C2"/>
 </svg>`;
}

function nexfaiSignatureDiamondButton(label='خرید اشتراک',attrs=''){
 return `<button type="button" class="nxf-sig-diamond-btn" ${attrs}><span class="nxf-sig-facet" aria-hidden="true"></span><span class="nxf-sig-label">${escapeHtml(label)}</span></button>`;
}
function r100BindSignatureDiamondButtons(root=document){
 root.querySelectorAll('.nxf-sig-diamond-btn').forEach(btn=>{
  if(btn.dataset.sigBound)return;
  btn.dataset.sigBound='1';
  const setPos=e=>{
   const r=btn.getBoundingClientRect();
   const pt=e.touches?e.touches[0]:e;
   if(!pt||!r.width)return;
   const x=Math.max(0,Math.min(100,((pt.clientX-r.left)/r.width)*100));
   const y=Math.max(0,Math.min(100,((pt.clientY-r.top)/r.height)*100));
   btn.style.setProperty('--mx',x.toFixed(1)+'%');
   btn.style.setProperty('--my',y.toFixed(1)+'%');
  };
  btn.addEventListener('pointermove',setPos);
  btn.addEventListener('pointerdown',e=>{setPos(e);btn.classList.add('is-pressed');});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>btn.classList.remove('is-pressed')));
 });
}

function r100DiamondSparkleSvg(){
 return `<svg class="nxf-dia-sparkle" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2L12.1 7.9L18 10L12.1 12.1L10 18L7.9 12.1L2 10L7.9 7.9L10 2Z" fill="currentColor"/></svg>`;
}

async function r100BulkLoadConfig(svcKey){
 if(state.bulk.configs[svcKey])return state.bulk.configs[svcKey];
 try{
  const res=await api('/api/miniapp/bulk/config?service='+encodeURIComponent(svcKey));
  if(res&&res.config){state.bulk.configs[svcKey]=res.config;return res.config;}
 }catch(_){}
 return null;
}
async function r100BulkRefreshQuote(svcKey){
 const items=state.bulk.itemsBySvc[svcKey]||[];
 if(!items.length){state.bulk.quotesBySvc[svcKey]=null;renderStore();return;}
 try{
  const payloadItems=items.map(it=>({destination:it.destination,product_id:Number(it.product_id||0),quantity:Number(it.quantity||1),settings:it.settings||{}}));
  const res=await api('/api/miniapp/bulk/quote',{method:'POST',body:{service_key:svcKey,items:payloadItems}});
  state.bulk.quotesBySvc[svcKey]=res;
  state.bulk.error='';
 }catch(e){
  state.bulk.quotesBySvc[svcKey]=null;
  state.bulk.error=e.message||'محاسبه قیمت گروهی انجام نشد.';
 }
 renderStore();
}
function r100BulkOrderPanel(svcKey,products){
 const supported=['views','reactions','members','boost','gifts'];
 if(!supported.includes(svcKey))return '';
 const isOpen=!!state.bulk.openBySvc[svcKey];
 const cfg=state.bulk.configs[svcKey];
 if(isOpen&&!cfg){setTimeout(()=>r100BulkLoadConfig(svcKey).then(()=>{if(state.page==='store'&&state.category===svcKey)renderStore();}),0);}
 const items=state.bulk.itemsBySvc[svcKey]||[];
 const quote=state.bulk.quotesBySvc[svcKey];
 const liveProds=(Array.isArray(products)?products:[]).filter(p=>p.available&&p.price_available&&!p.activation_required);
 const defPid=liveProds[0]?Number(liveProds[0].id||0):0;
 const limitsTxt=cfg?`حداقل ${formatNumber(cfg.min_destinations)} تا حداکثر ${formatNumber(cfg.max_destinations)} مقصد`:'دریافت سقف مجاز از سرور…';

 return `<section class="nxf-bulk-wrap" aria-label="سفارش چندلینکی و گروهی">
  <div class="nxf-bulk-head">
   <div class="nxf-bulk-head-title">
    <strong>سفارش چندلینکی / گروهی</strong>
    <small>ثبت هم‌زمان چند مقصد با تنظیمات و قیمت مستقل</small>
   </div>
   <button type="button" class="nxf-bulk-toggle-btn ${isOpen?'is-open':''}" data-action="bulk-toggle" data-svc="${svcKey}">
    ${isOpen?'بستن پنل گروهی':'افزودن چند لینک'}
   </button>
  </div>
  ${isOpen?`<div class="nxf-bulk-body">
   <div style="font-size:11px;color:var(--nxf-tok-text-muted)">${escapeHtml(limitsTxt)}</div>
   <div class="nxf-bulk-row">
    <input id="nxf-bulk-one-${svcKey}" class="nxf-bulk-input" type="text" placeholder="${escapeHtml(cfg?.placeholder||'لینک یا شناسه مقصد')}" value="${escapeHtml(state.bulk.draftInputBySvc[svcKey]||'')}" aria-label="ورود تکی لینک مقصد">
    <button type="button" class="nxf-bulk-btn is-primary" data-action="bulk-add-one" data-svc="${svcKey}" data-def-pid="${defPid}">افزودن لینک</button>
   </div>
   <textarea id="nxf-bulk-batch-${svcKey}" class="nxf-bulk-textarea" placeholder="ورود گروهی لینک‌ها (هر خط یک مقصد مستقل)…" aria-label="ورود گروهی لینک‌ها">${escapeHtml(state.bulk.batchInputBySvc[svcKey]||'')}</textarea>
   <div class="nxf-bulk-actions">
    <button type="button" class="nxf-bulk-btn is-primary" data-action="bulk-parse-batch" data-svc="${svcKey}" data-def-pid="${defPid}">بررسی و افزودن گروهی</button>
    <button type="button" class="nxf-bulk-btn" data-action="bulk-clear-all" data-svc="${svcKey}" ${items.length?'':'disabled'}>پاک‌کردن همه (${formatNumber(items.length)})</button>
   </div>

   ${state.bulk.error?`<div class="nxf-field-error">${escapeHtml(state.bulk.error)}</div>`:''}

   ${items.length?`<div class="nxf-bulk-cards">
    ${items.map((it,idx)=>{
     const qItem=quote&&Array.isArray(quote.items)?quote.items[idx]:null;
     const isValid=qItem?!!qItem.valid:true;
     const errTxt=qItem&&qItem.error?qItem.error:(it.error||'');
     return `<article class="nxf-bulk-card ${isValid?'':'is-invalid'}">
      <div class="nxf-bulk-card-top">
       <span class="nxf-bulk-badge ${isValid?'':'is-err'}">مقصد ${formatNumber(idx+1)} · ${isValid?'معتبر':'نامعتبر'}</span>
       <button type="button" class="nxf-bulk-btn" data-action="bulk-item-remove" data-svc="${svcKey}" data-idx="${idx}">حذف</button>
      </div>
      <div class="nxf-bulk-dest">${escapeHtml(it.destination)}</div>
      <div class="nxf-bulk-card-grid">
       <select class="nxf-bulk-select" data-bulk-prod="1" data-svc="${svcKey}" data-idx="${idx}" aria-label="سرویس مقصد">
        ${liveProds.map(p=>`<option value="${Number(p.id)}" ${Number(it.product_id)===Number(p.id)?'selected':''}>${escapeHtml(p.name)} (${formatMoney(p.price,p.currency)})</option>`).join('')}
       </select>
       <input class="nxf-bulk-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" min="1" max="1000" data-bulk-qty="1" data-svc="${svcKey}" data-idx="${idx}" value="${Number(it.quantity||1)}" aria-label="تعداد">
      </div>
      <div class="nxf-bulk-sum-row">
       <span>واحد: ${qItem&&qItem.unit_price?formatMoney(qItem.unit_price,'تومان'):'—'}</span>
       <strong>مبلغ: ${qItem&&qItem.final_price?formatMoney(qItem.final_price,'تومان'):'—'}</strong>
      </div>
      ${errTxt?`<div class="nxf-field-error">${escapeHtml(errTxt)}</div>`:''}
     </article>`;
    }).join('')}
   </div>`:''}

   ${items.length?`<div class="nxf-bulk-summary">
    <div class="nxf-bulk-sum-row"><span>تعداد مقصدها</span><strong>${formatNumber(items.length)}</strong></div>
    <div class="nxf-bulk-sum-total"><span>مبلغ کل سفارش مادر</span><strong>${quote&&quote.total_amount?formatMoney(quote.total_amount,'تومان'):'در حال محاسبه…'}</strong></div>
    <div class="nxf-bulk-actions">
     <button type="button" class="nxf-bulk-btn ${state.bulk.payMethod==='wallet'?'is-primary':''}" data-action="bulk-pay-method" data-method="wallet">کیف پول (آنی)</button>
     <button type="button" class="nxf-bulk-btn ${state.bulk.payMethod==='card_to_card'?'is-primary':''}" data-action="bulk-pay-method" data-method="card_to_card">کارت‌به‌کارت</button>
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:11px;cursor:pointer">
     <input type="checkbox" data-action="bulk-terms-toggle" ${state.bulk.terms?'checked':''}>
     <span>شرایط ثبت سفارش گروهی و بررسی سرور را می‌پذیرم.</span>
    </label>
    <button type="button" class="nxf-bulk-pay-btn" data-action="bulk-checkout" data-svc="${svcKey}" ${(quote&&quote.can_checkout&&state.bulk.terms&&!state.bulk.busy)?'':'disabled'}>
     ${state.bulk.busy?'در حال ثبت و پرداخت سفارش گروهی…':'ثبت و پرداخت یک‌باره سفارش گروهی'}
    </button>
   </div>`:''}

   ${state.bulk.result&&state.bulk.result.parent_order?`<div class="nxf-prem-success-banner" role="status">
    <span>سفارش مادر ${escapeHtml(state.bulk.result.parent_order.parent_order_code)} با ${formatNumber((state.bulk.result.children||[]).length)} زیرسفارش ثبت شد (وضعیت: ${escapeHtml(state.bulk.result.parent_order.overall_status)}).</span>
   </div>`:''}
  </div>`:''}
 </section>`;
}

function r100SyncPremiumUsername(val,products){
 const v=String(val??'').trim();
 (Array.isArray(products)?products:[]).forEach(p=>{
  const pid=String(Number(p?.id||0));
  if(!pid||pid==='0')return;
  if(!state.serviceFormDrafts[pid])state.serviceFormDrafts[pid]={};
  state.serviceFormDrafts[pid].recipient_username=v;
  const schema=Array.isArray(p?.form_schema)?p.form_schema:[];
  schema.forEach(f=>{
   if(f&&(f.key==='recipient_username'||f.type==='username')){
    state.serviceFormDrafts[pid][f.key]=v;
   }
  });
  if(state.serviceFormErrors[pid])delete state.serviceFormErrors[pid].recipient_username;
 });
}
function r100PremiumIconForMonths(m){
 if(m===3)return imagePath('icons/premium/prem-3m.webp');
 if(m===6)return imagePath('icons/premium/prem-6m.webp');
 if(m===12)return imagePath('icons/premium/prem-12m.webp');
 return imagePath('icons/premium/prem-6m.webp');
}
function r100PremiumSubtitle(m,p){
 if(m===3)return 'شروع سریع و حرفه‌ای';
 if(m===6)return 'انتخاب بیشتر کاربران';
 if(m===12)return 'یک سال کامل · کمترین هزینه ماهانه';
 if(m===1)return 'آزمایش امکانات پرمیوم';
 return p?.short_description||'اشتراک رسمی تلگرام';
}
function r100SelfTelegramUsername(){
 const u1=String(state.bootstrap?.profile?.username||'').trim();
 const u2=String(window.Telegram?.WebApp?.initDataUnsafe?.user?.username||'').trim();
 const raw=(u1||u2||'').replace(/^@/,'');
 return raw?'@'+raw:'';
}
function r100ClosePremSheet(){
 const el=document.getElementById('nxf-px-sheet-root');
 if(el){
  el.classList.remove('is-open');
  setTimeout(()=>{if(el.parentNode&&!el.classList.contains('is-open'))el.remove();},240);
 }
}
function r100OpenPremQuickBuy(product){
 if(!product)return;
 r100ClosePremSheet();
 const pid=Number(product.id||0);
 const m=premiumMonths(product);
 const selfU=r100SelfTelegramUsername();
 const iconSrc=r100PremiumIconForMonths(m);
 const priceNum=Number(product.price||0);
 const currency=product.currency||'تومان';
 const priceFormatted=product.price_available?`${formatNumber(priceNum)} ${escapeHtml(currency)}`:'در انتظار قیمت';
 const title=m?`تلگرام پرمیوم ${formatNumber(m)} ماهه`:escapeHtml(product.name||'تلگرام پرمیوم');
 const walletBal=Number(window.__NXF_PREVIEW_DB?.wallet?.balance??state.bootstrap?.profile?.wallet_balance??window.__NXF_LIVE_STATS__?.balance??0);
 const walletEnough=walletBal>=priceNum&&priceNum>0;

 const st={
  step:1,
  target:selfU?'self':'other',
  username:selfU||'',
  payMethod:walletEnough?'wallet':'card_to_card'
 };

 const root=document.createElement('div');
 root.id='nxf-px-sheet-root';
 root.className='nxf-px-sheet-backdrop is-open';
 document.body.appendChild(root);

 const renderStep=()=>{
  const recipientDisplay=st.target==='self'?(selfU||'حساب فعلی شما'):(st.username.trim()?(st.username.trim().startsWith('@')?st.username.trim():'@'+st.username.trim()):'');
  if(st.step===1){
   root.innerHTML=`<div class="nxf-px-sheet" role="dialog" aria-modal="true" aria-label="خرید سریع تلگرام پرمیوم">
    <span class="nxf-px-sheet-handle" aria-hidden="true"></span>
    <div class="nxf-px-sheet-head">
     <div class="nxf-px-sheet-prod">
      <div class="nxf-px-sheet-ico"><img src="${iconSrc}" alt=""></div>
      <div>
       <span class="nxf-px-sheet-kicker">خرید سریع · الماسی</span>
       <h3>${title}</h3>
      </div>
     </div>
     <button type="button" class="nxf-px-sheet-close" data-px-close="1" aria-label="بستن">×</button>
    </div>

    <div class="nxf-px-sheet-price-strip">
     <span>مبلغ قابل پرداخت</span>
     <strong>${priceFormatted}</strong>
    </div>

    <div class="nxf-px-sheet-label">این اشتراک برای چه کسی فعال شود؟</div>
    <div class="nxf-px-seg" role="tablist">
     <button type="button" role="tab" aria-selected="${st.target==='self'?'true':'false'}" class="nxf-px-seg-btn ${st.target==='self'?'is-active':''}" data-px-target="self">
      <span class="nxf-px-seg-ic" aria-hidden="true">✦</span>
      <span>برای خودم</span>
     </button>
     <button type="button" role="tab" aria-selected="${st.target==='other'?'true':'false'}" class="nxf-px-seg-btn ${st.target==='other'?'is-active':''}" data-px-target="other">
      <span class="nxf-px-seg-ic" aria-hidden="true">🎁</span>
      <span>برای دیگران</span>
     </button>
    </div>

    ${st.target==='self'
     ?`<div class="nxf-px-self-card">
       <span class="nxf-px-self-badge">✓ انتخاب خودکار</span>
       <div class="nxf-px-self-info">
        <small>آیدی تلگرام شما</small>
        <strong dir="ltr">${escapeHtml(selfU||'حساب متصل به ربات')}</strong>
       </div>
      </div>`
     :`<div class="nxf-px-other-box">
       <label for="nxf-px-other-inp">آیدی تلگرام گیرنده</label>
       <div class="nxf-px-other-field">
        <span aria-hidden="true">@</span>
        <input id="nxf-px-other-inp" type="text" dir="ltr" value="${escapeHtml(st.username.replace(/^@/,''))}" placeholder="username" autocomplete="off" autocapitalize="none" spellcheck="false">
       </div>
       <div class="nxf-px-other-err" id="nxf-px-other-err" hidden></div>
      </div>`
    }

    <button type="button" class="nxf-px-sheet-cta" data-px-next="1">
     <img src="${imagePath('icons/premium/prem-bolt.webp')}" alt="" aria-hidden="true">
     <span>ادامه و انتخاب روش پرداخت</span>
    </button>
   </div>`;
  }else{
   const methods=[
    {id:'wallet',title:'کیف پول نکست‌فای',sub:walletEnough?`موجودی: ${formatNumber(walletBal)} ${currency} · پرداخت آنی`:`موجودی: ${formatNumber(walletBal)} ${currency} (نیاز به شارژ)`,badge:walletEnough?'آنی و بدون کارمزد':'ناکافی',icon:'💎',accent:'is-violet',disabled:false},
    {id:'card_to_card',title:'کارت به کارت بانکی',sub:'انتقال بانکی شتاب و ثبت رسید',badge:'پیشنهادی',icon:'💳',accent:'is-gold',disabled:false},
    {id:'ton',title:'رمزارز تون (TON)',sub:'پرداخت مستقیم روی شبکه TON',badge:'سریع',icon:'◈',accent:'is-sapphire',disabled:false},
    {id:'gateway',title:'درگاه پرداخت آنلاین',sub:'پرداخت مستقیم با کارت‌های شتاب',badge:'به‌زودی',icon:'🌐',accent:'is-muted',disabled:true}
   ];
   root.innerHTML=`<div class="nxf-px-sheet is-step2" role="dialog" aria-modal="true" aria-label="انتخاب روش پرداخت">
    <span class="nxf-px-sheet-handle" aria-hidden="true"></span>
    <div class="nxf-px-sheet-head">
     <div class="nxf-px-sheet-prod">
      <div class="nxf-px-sheet-ico"><img src="${iconSrc}" alt=""></div>
      <div>
       <span class="nxf-px-sheet-kicker">مرحله نهایی · پرداخت امن</span>
       <h3>انتخاب روش پرداخت</h3>
      </div>
     </div>
     <button type="button" class="nxf-px-sheet-close" data-px-close="1" aria-label="بستن">×</button>
    </div>

    <div class="nxf-px-order-mini">
     <div><span>${title}</span><strong dir="ltr">${escapeHtml(recipientDisplay||'—')}</strong></div>
     <div class="nxf-px-order-mini-price">${priceFormatted}</div>
    </div>

    <div class="nxf-px-pay-list" role="radiogroup" aria-label="روش‌های پرداخت">
     ${methods.map(mt=>{
      const sel=st.payMethod===mt.id&&!mt.disabled;
      return `<button type="button" class="nxf-px-pay-card ${mt.accent} ${sel?'is-selected':''} ${mt.disabled?'is-disabled':''}" data-px-pay="${mt.id}" ${mt.disabled?'disabled':''} aria-pressed="${sel?'true':'false'}">
       <span class="nxf-px-pay-ic" aria-hidden="true">${mt.icon}</span>
       <span class="nxf-px-pay-txt">
        <strong>${mt.title}</strong>
        <small>${mt.sub}</small>
       </span>
       <span class="nxf-px-pay-tag">${mt.badge}</span>
      </button>`;
     }).join('')}
    </div>

    <button type="button" class="nxf-px-sheet-cta" data-px-confirm="1">
     <img src="${imagePath('icons/premium/prem-shield.webp')}" alt="" aria-hidden="true">
     <span>تایید و ادامه پرداخت</span>
    </button>
    <button type="button" class="nxf-px-sheet-back" data-px-prev="1">بازگشت به انتخاب گیرنده</button>
    <div class="nxf-px-sheet-sec">
     <span aria-hidden="true">🔒</span>
     <span>پرداخت شما در بستر امن و رمزگذاری‌شده نکست‌فای انجام می‌شود</span>
    </div>
   </div>`;
  }
 };

 renderStep();
 requestAnimationFrame(()=>root.classList.add('is-open'));

 root.addEventListener('click',ev=>{
  if(ev.target===root||ev.target.closest('[data-px-close]')){r100ClosePremSheet();return;}
  const tgt=ev.target.closest('[data-px-target]');
  if(tgt){
   st.target=tgt.dataset.pxTarget;
   if(st.target==='self')st.username=selfU||'';
   else if(st.username===selfU)st.username='';
   renderStep();
   if(st.target==='other'){
    setTimeout(()=>{const i=document.getElementById('nxf-px-other-inp');if(i)i.focus();},60);
   }
   return;
  }
  if(ev.target.closest('[data-px-next]')){
   if(st.target==='other'){
    const inp=document.getElementById('nxf-px-other-inp');
    const raw=String(inp?inp.value:st.username).trim().replace(/^@/,'');
    const errEl=document.getElementById('nxf-px-other-err');
    if(!raw||!/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(raw)){
     if(errEl){errEl.hidden=false;errEl.textContent='لطفاً یک آیدی تلگرام معتبر وارد کنید (حروف انگلیسی، 4 تا 32 نویسه).';}
     if(inp)inp.focus();
     return;
    }
    st.username='@'+raw;
   }else{
    st.username=selfU||'@me';
   }
   // Sync username to real state draft for actual checkout
   if(!state.serviceFormDrafts[String(pid)])state.serviceFormDrafts[String(pid)]={};
   state.serviceFormDrafts[String(pid)].recipient_username=st.username;
   state.selectedProductByService.premium=pid;
   st.step=2;
   renderStep();
   return;
  }
  if(ev.target.closest('[data-px-prev]')){st.step=1;renderStep();return;}
  const payBtn=ev.target.closest('[data-px-pay]');
  if(payBtn&&!payBtn.disabled){st.payMethod=payBtn.dataset.pxPay;renderStep();return;}
  if(ev.target.closest('[data-px-confirm]')){
   const chosen=st.payMethod;
   r100ClosePremSheet();
   const payLabel=chosen==='wallet'?'کیف پول نکست‌فای':(chosen==='card_to_card'?'کارت به کارت بانکی':'رمزارز TON');
   state.premSuccess=`سفارش ${title} برای ${st.username} با روش «${payLabel}» آماده پرداخت است.`;
   showToast(`انتقال به پرداخت (${payLabel}) برای ${st.username}`);
   // Hook seamlessly into real app flows
   if(chosen==='wallet'&&!walletEnough){setPage('wallet-topup');return;}
   if(chosen==='wallet'){renderStore();return;}
   if(chosen==='card_to_card'||chosen==='ton'){
    setPage('wallet');
    return;
   }
  }
 });

 root.addEventListener('input',ev=>{
  if(ev.target&&ev.target.id==='nxf-px-other-inp'){
   st.username=ev.target.value;
   const errEl=document.getElementById('nxf-px-other-err');
   if(errEl)errEl.hidden=true;
  }
 });
}
function r100RenderPremium(svc,products){
 const list=(Array.isArray(products)?products:[]).slice().sort((a,b)=>(premiumMonths(a)||99)-(premiumMonths(b)||99));
 const sel=r100PickSelected('premium',list);
 const isBuying=!!state.premBuying;

 const plan3=list.find(p=>premiumMonths(p)===3)||null;
 const plan6=list.find(p=>premiumMonths(p)===6)||null;
 const plan12=list.find(p=>premiumMonths(p)===12)||null;
 const usedIds=new Set([plan3,plan6,plan12].filter(Boolean).map(p=>Number(p.id)));
 const extras=list.filter(p=>!usedIds.has(Number(p.id)));

 // Top 2-column order (RTL: 3m right, 6m left)
 const topPair=[];
 if(plan3)topPair.push(plan3);
 if(plan6)topPair.push(plan6);
 extras.forEach(p=>topPair.push(p));

 const boltIcon=imagePath('icons/premium/prem-bolt.webp');
 const cartIcon=imagePath('icons/premium/prem-cart.webp');
 const shieldIcon=imagePath('icons/premium/prem-shield.webp');

 const renderCard=(p,isWide=false)=>{
  const pid=Number(p.id||0);
  const m=premiumMonths(p);
  const isSel=sel&&Number(sel.id)===pid;
  const live=!!(p.available&&p.price_available&&p.active&&!p.activation_required);
  const isFeatured=(m===6||!!p.recommended||!!p.is_recommended);
  const isFlagship=(m===12||isWide);
  const monthly=(p.price_available&&m>0)?Math.round(Number(p.price||0)/m):0;
  const iconSrc=r100PremiumIconForMonths(m);
  const title=m?`${formatNumber(m)} ماهه`:escapeHtml(p.name||'اشتراک پرمیوم');
  const sub=escapeHtml(r100PremiumSubtitle(m,p));
  const priceHtml=p.price_available
   ?`<div class="nxf-px-price"><strong>${formatNumber(Number(p.price||0))}</strong><span>${escapeHtml(p.currency||'تومان')}</span></div>`
   :`<div class="nxf-px-price is-pending"><strong>در انتظار قیمت</strong></div>`;
  const monthlyHtml=monthly
   ?`<div class="nxf-px-monthly">ماهانه <span>${formatNumber(monthly)}</span> ${escapeHtml(p.currency||'تومان')}</div>`
   :'';
  const themeCls=m===3?'is-emerald':(m===12?'is-ruby':'is-sapphire');
  const ribbon=isFeatured
   ?`<span class="nxf-px-ribbon" aria-label="برگزیده الماس">برگزیده الماس</span>`
   :(isFlagship&&m===12?`<span class="nxf-px-flag-pill">صرفه‌ی ممتاز</span>`:'');
  const statusDot=!live?`<span class="nxf-px-draft-tag">پیش‌نویس</span>`:'';

  if(isWide){
   return `<article class="nxf-px-card is-wide ${themeCls} ${isSel?'is-selected':''}" data-px-card="${pid}">
    ${ribbon}${statusDot}
    <div class="nxf-px-wide-top" data-action="svc-select" data-svc="premium" data-id="${pid}">
     <div class="nxf-px-icon-wrap is-wide"><span class="nxf-px-icon-glow"></span><img class="nxf-px-anim-box" src="${iconSrc}" alt="${title}" loading="lazy" decoding="async"></div>
     <div class="nxf-px-wide-meta">
      <div class="nxf-px-wide-title">
       <h3>${title}</h3>
       ${m===12?'<span class="nxf-px-save-tag">بیشترین صرفه‌جویی</span>':''}
      </div>
      <p class="nxf-px-sub">${sub}</p>
      <div class="nxf-px-wide-price-row">${priceHtml}${monthlyHtml}</div>
     </div>
    </div>
    <div class="nxf-px-divider" aria-hidden="true"></div>
    <div class="nxf-px-actions is-wide">
     <button type="button" class="nxf-px-btn nxf-px-btn-quick ${isBuying&&isSel?'is-loading':''}" data-action="prem-quick-buy" data-id="${pid}" ${(!live||isBuying)?'disabled':''}>
      <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
      <span>خرید سریع</span>
     </button>
     <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="prem-add-go-cart" data-id="${pid}" ${(!live||isBuying)?'disabled':''}>
      <img class="nxf-px-btn-ico is-cart nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
      <span>افزودن به سبد خرید</span>
     </button>
    </div>
   </article>`;
  }

  return `<article class="nxf-px-card ${themeCls} ${isFeatured?'is-featured':''} ${isSel?'is-selected':''}" data-px-card="${pid}">
   ${ribbon}${statusDot}
   <div class="nxf-px-card-head" data-action="svc-select" data-svc="premium" data-id="${pid}">
    <div class="nxf-px-icon-wrap"><span class="nxf-px-icon-glow"></span><img class="nxf-px-anim-box" src="${iconSrc}" alt="${title}" loading="lazy" decoding="async"></div>
    <h3>${title}</h3>
    <p class="nxf-px-sub">${sub}</p>
   </div>
   <div class="nxf-px-divider" aria-hidden="true"></div>
   <div class="nxf-px-price-block">
    ${priceHtml}
    ${monthlyHtml}
   </div>
   <div class="nxf-px-actions">
    <button type="button" class="nxf-px-btn nxf-px-btn-quick ${isBuying&&isSel?'is-loading':''}" data-action="prem-quick-buy" data-id="${pid}" ${(!live||isBuying)?'disabled':''}>
     <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
     <span>خرید سریع</span>
    </button>
    <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="prem-add-go-cart" data-id="${pid}" ${(!live||isBuying)?'disabled':''}>
     <img class="nxf-px-btn-ico is-cart nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
     <span>افزودن به سبد خرید</span>
    </button>
   </div>
  </article>`;
 };

 return `<section class="nxf-page nxf-px-page" aria-label="پرمیوم تلگرام">
  <div class="nxf-px-top-only">
   <button type="button" class="nxf-px-back" data-action="back" aria-label="بازگشت">
    <span class="nxf-px-back-chev" aria-hidden="true">${icons.back}</span>
    <span>بازگشت</span>
   </button>
  </div>

  ${state.premSuccess?`<div class="nxf-prem-success-banner nxf-px-success" role="status"><span>${escapeHtml(state.premSuccess)}</span></div>`:''}

  ${list.length?`
   <div class="nxf-px-grid" role="list">
    ${topPair.map(p=>renderCard(p,false)).join('')}
   </div>
   ${plan12?renderCard(plan12,true):''}
  `:`<div class="nxf-empty">در حال حاضر محصول فعالی برای تلگرام پرمیوم در کاتالوگ ثبت نشده است.</div>`}

  <section class="nxf-px-guarantee" aria-label="ضمانت قطعی تحویل">
   <div class="nxf-px-guarantee-icon" aria-hidden="true">
    <img class="nxf-px-anim-shield" src="${shieldIcon}" alt="" loading="lazy" decoding="async">
   </div>
   <div class="nxf-px-guarantee-copy">
    <strong>ضمانت قطعی تحویل و بازگشت وجه</strong>
    <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
   </div>
  </section>
 </section>`;
}
function r100NormalizeDigits(val){
 return String(val||'').replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}
function r100CrystalStarSvg(cls='nxf-str-star-svg'){
 return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="nxfGxStarMiniG" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#FFF8EF"/><stop offset="42%" stop-color="#F9E9C2"/><stop offset="76%" stop-color="#D9A441"/><stop offset="100%" stop-color="#9B6615"/>
   </linearGradient>
  </defs>
  <path d="M12 2.4L14.8 8.4L21.4 9.2L16.5 13.7L17.8 20.2L12 17L6.2 20.2L7.5 13.7L2.6 9.2L9.2 8.4L12 2.4Z" fill="url(#nxfGxStarMiniG)" stroke="#8F5E14" stroke-opacity=".45" stroke-width="1" stroke-linejoin="round"/>
  <path d="M12 2.4L13.6 9.5L12 17L10.4 9.5L12 2.4Z" fill="#FFFFFF" fill-opacity=".45"/>
 </svg>`;
}
function r100GalaxyStar3dSvg(){
 return `<svg class="nxf-gx-star-3d" viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="nxfGxStarFaceA" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#FFFDF8"/><stop offset="38%" stop-color="#F9E9C2"/><stop offset="74%" stop-color="#D9A441"/><stop offset="100%" stop-color="#8C5910"/>
   </linearGradient>
   <linearGradient id="nxfGxStarRim" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#FFFFFF"/><stop offset="50%" stop-color="#F9E9C2"/><stop offset="100%" stop-color="#9E6A16"/>
   </linearGradient>
  </defs>
  <path d="M32 6L39.8 22.4L57.8 24.8L44.6 37.3L48 55.2L32 46.5L16 55.2L19.4 37.3L6.2 24.8L24.2 22.4L32 6Z" fill="url(#nxfGxStarFaceA)" stroke="url(#nxfGxStarRim)" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M32 6L32 33.5L19.4 37.3L24.2 22.4L32 6Z" fill="#FFFFFF" fill-opacity=".38"/>
  <path d="M32 33.5L57.8 24.8L44.6 37.3L32 33.5Z" fill="#7B4B0A" fill-opacity=".18"/>
  <path d="M32 33.5L48 55.2L32 46.5L32 33.5Z" fill="#7B4B0A" fill-opacity=".22"/>
  <path d="M32 14L33.8 21.5L32 25L30.2 21.5Z" fill="#FFFFFF" fill-opacity=".75"/>
 </svg>`;
}
function r100IsLowPowerDevice(){
 try{
  if(typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches)return true;
  if(typeof navigator!=='undefined'&&Number(navigator.hardwareConcurrency)>0&&Number(navigator.hardwareConcurrency)<=2)return true;
  if(typeof navigator!=='undefined'&&Number(navigator.deviceMemory)>0&&Number(navigator.deviceMemory)<=1)return true;
 }catch(_){}
 return false;
}
function r100ScheduleStarsQuote(qty){
 if(state.starsQuoteTimer){clearTimeout(state.starsQuoteTimer);state.starsQuoteTimer=null;}
 const numQty=Number(r100NormalizeDigits(qty));
 if(!Number.isInteger(numQty)||numQty<=0){
  state.starsQuote={loading:false,data:null,error:'',qty:0,token:(state.starsQuote?.token||0)+1};
  r100SyncStarsQuoteDom();
  return;
 }
 const token=(state.starsQuote?.token||0)+1;
 state.starsQuote={loading:true,data:null,error:'',qty:numQty,token};
 r100SyncStarsQuoteDom();
 state.starsQuoteTimer=setTimeout(async ()=>{
  try{
   const res=await api('/api/miniapp/stars/quote',{method:'POST',body:{quantity:numQty}});
   if(state.starsQuote.token!==token)return;
   state.starsQuote={loading:false,data:res,error:'',qty:numQty,token};
  }catch(e){
   if(state.starsQuote.token!==token)return;
   state.starsQuote={loading:false,data:null,error:e.message||'دریافت قیمت از سرور انجام نشد.',qty:numQty,token};
  }
  r100SyncStarsQuoteDom();
 },220);
}
function r100SyncStarsQuoteDom(){
 const wrap=document.querySelector('.nxf-str-wrap');
 if(!wrap)return;
 const bar=wrap.querySelector('#nxf-str-quote-bar');
 const sumPrice=wrap.querySelector('#nxf-str-sum-price');
 const sumTotal=wrap.querySelector('#nxf-str-sum-total');
 const buyBtn=wrap.querySelector('[data-action="svc-buy-now"]');
 const cartBtn=wrap.querySelector('[data-action="svc-cart-add"]');
 const qState=state.starsQuote||{};
 let txt='در انتظار محاسبه';
 let isErr=false;
 if(qState.loading){txt='در حال استعلام قیمت واقعی…';}
 else if(qState.error){txt=qState.error;isErr=true;}
 else if(qState.data&&Number(qState.data.total_price_toman)>0){txt=formatMoney(qState.data.total_price_toman,'تومان');}
 if(bar){
  bar.className=`nxf-str-quote-bar${isErr?' is-error':''}`;
  const strong=bar.querySelector('strong');
  if(strong)strong.textContent=txt;
 }
 if(sumPrice)sumPrice.textContent=txt;
 if(sumTotal)sumTotal.textContent=txt;
 const canOrder=!!(!qState.loading&&!qState.error&&qState.data&&Number(qState.data.total_price_toman)>0&&!state.starsBuying);
 if(buyBtn)buyBtn.disabled=!canOrder;
 if(cartBtn)cartBtn.disabled=!canOrder;
}
const NXF_STAR_PACK_TIERS=[
 {qty:50,sub:'بسته شروع',tier:'t1',stars:1},
 {qty:75,sub:'هدیه جمع‌وجور',tier:'t1',stars:2},
 {qty:100,sub:'انتخاب سریع',tier:'t2',stars:2},
 {qty:250,sub:'پرفروش روز',tier:'t2',stars:3},
 {qty:500,sub:'انتخاب بیشتر کاربران',tier:'featured',stars:3,ribbon:'برگزیده الماس'},
 {qty:1000,sub:'حرفه‌ای و اقتصادی',tier:'t3',stars:3,badge:'محبوب'},
 {qty:2000,sub:'مناسب کانال‌ها',tier:'t3',stars:3},
 {qty:3000,sub:'برای خریدهای بزرگ',tier:'flagship',stars:3,pill:'صرفه‌ی ممتاز'}
];
function r100StarsUnitPrice(products){
 const list=Array.isArray(products)?products:[];
 if(state.starsQuote?.data&&Number(state.starsQuote.data.total_price_toman)>0&&Number(state.starsQuote.qty)>0){
  return Number(state.starsQuote.data.total_price_toman)/Number(state.starsQuote.qty);
 }
 for(const p of list){
  const q=Number(p.star_amount||0);
  const pr=Number(p.price||0);
  if(q>0&&pr>0&&p.price_available)return pr/q;
 }
 const p100=list.find(p=>Number(p.price||0)>0);
 if(p100&&Number(p100.price)>0){
  const m=String(p100.name||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/(\d[\d,]*)/);
  const n=m?Number(m[1].replace(/,/g,'')):0;
  if(n>0)return Number(p100.price)/n;
 }
 return 1850;
}
function r100RenderStarVisual(starSrc,tier,count){
 if(count<=1){
  return `<div class="nxf-st-ico-wrap ${tier}"><span class="nxf-st-glow"></span><img class="nxf-px-anim-box nxf-st-img-main" src="${starSrc}" alt=""></div>`;
 }
 if(count===2){
  return `<div class="nxf-st-ico-wrap ${tier}"><span class="nxf-st-glow"></span><span class="nxf-st-pos-a"><img class="nxf-px-anim-box" src="${starSrc}" alt=""></span><span class="nxf-st-pos-b"><img class="nxf-px-anim-box" style="animation-delay:-1s" src="${starSrc}" alt=""></span></div>`;
 }
 return `<div class="nxf-st-ico-wrap ${tier}"><span class="nxf-st-glow"></span><span class="nxf-st-pos-l"><img class="nxf-px-anim-box" style="animation-delay:-.7s" src="${starSrc}" alt=""></span><span class="nxf-st-pos-r"><img class="nxf-px-anim-box" style="animation-delay:-1.7s" src="${starSrc}" alt=""></span><span class="nxf-st-pos-c"><img class="nxf-px-anim-box" src="${starSrc}" alt=""></span></div>`;
}
function r100OpenStarsQuickBuy(qty,totalPrice,prod){
 const productObj={
  id:Number(prod?.id||4),
  category:'stars',
  name:`بسته ${formatNumber(qty)} استارز تلگرام`,
  price:Math.round(totalPrice),
  currency:prod?.currency||'تومان',
  price_available:true,
  available:true,
  active:true,
  star_amount:qty
 };
 // Temporarily swap icon resolver inside existing luxury quick-buy sheet by passing a stars-friendly product
 r100OpenPremQuickBuy(productObj);
 // Replace sheet icon with crisp golden Telegram Stars image
 setTimeout(()=>{
  const img=document.querySelector('#nxf-px-sheet-root .nxf-px-sheet-ico img');
  if(img)img.src=imagePath('icons/reference/home-stars.webp');
  const kicker=document.querySelector('#nxf-px-sheet-root .nxf-px-sheet-kicker');
  if(kicker)kicker.textContent='خرید سریع · استارز الماسی';
 },10);
}
function r100RenderStars(svc,products){
 const list=Array.isArray(products)?products:[];
 const customProd=list.find(p=>!!p.custom_stars)||null;
 const minQty=customProd&&customProd.custom_stars_min?Number(customProd.custom_stars_min):50;
 const maxQty=customProd&&customProd.custom_stars_max?Number(customProd.custom_stars_max):100000;
 if(!state.starsQtyDirty){state.starsQty=String(minQty);}
 const rawNorm=r100NormalizeDigits(state.starsQty).trim();
 const parsedQty=rawNorm&&/^[0-9]{1,7}$/.test(rawNorm)?Number(rawNorm):0;
 const qtyValid=Number.isInteger(parsedQty)&&parsedQty>=minQty&&parsedQty<=maxQty;

 const unit=r100StarsUnitPrice(list);
 const activeTotal=qtyValid?Math.round(parsedQty*unit):0;
 const currency='تومان';
 const baseProd=customProd||list[0]||{id:4,currency:'تومان'};

 const starIcon=imagePath('icons/reference/home-stars.webp');
 const customStarIcon=imagePath('icons/stars/stars-custom.webp');
 const boltIcon=imagePath('icons/premium/prem-bolt.webp');
 const cartIcon=imagePath('icons/premium/prem-cart.webp');
 const shieldIcon=imagePath('icons/premium/prem-shield.webp');

 const cardsHtml=NXF_STAR_PACK_TIERS.map(t=>{
  const match=list.find(p=>Number(p.star_amount||0)===t.qty)||null;
  const price=(match&&match.price_available&&Number(match.price)>0)?Math.round(Number(match.price)):Math.round(t.qty*unit);
  const pid=Number(match?.id||baseProd.id||4);
  const isFeatured=t.tier==='featured';
  const isFlagship=t.tier==='flagship';
  const ribbon=t.ribbon?`<span class="nxf-px-ribbon">${t.ribbon}</span>`:'';
  const pill=t.pill?`<span class="nxf-px-flag-pill">${t.pill}</span>`:(t.badge?`<span class="nxf-st-mini-pill">${t.badge}</span>`:'');
  const cardCls=`nxf-px-card nxf-st-card is-${t.tier} ${isFeatured?'is-featured':''} ${isFlagship?'is-flagship':''}`;

  return `<article class="${cardCls}" data-st-qty="${t.qty}">
   ${ribbon}${pill}
   <div class="nxf-px-card-head">
    <div class="nxf-st-custom-pack-wrap ${t.tier}"><span class="nxf-st-glow"></span><img class="nxf-st-pack-img" style="animation-delay:${-((t.qty%7)*0.45).toFixed(2)}s" src="${imagePath('icons/stars/stars-'+t.qty+'.webp')}" alt="${formatNumber(t.qty)} استارز" loading="lazy" decoding="async"></div>
    <h3>${formatNumber(t.qty)} استارز</h3>
    <p class="nxf-px-sub">${t.sub}</p>
   </div>
   <div class="nxf-px-divider" aria-hidden="true"></div>
   <div class="nxf-px-price-block">
    <div class="nxf-px-price"><strong>${formatNumber(price)}</strong><span>${currency}</span></div>
   </div>
   <div class="nxf-px-actions">
    <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="stars-quick-buy" data-qty="${t.qty}" data-price="${price}" data-id="${pid}">
     <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
     <span>خرید سریع</span>
    </button>
    <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="stars-add-go-cart" data-qty="${t.qty}" data-price="${price}" data-id="${pid}">
     <img class="nxf-px-btn-ico is-cart nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
     <span>افزودن به سبد خرید</span>
    </button>
   </div>
  </article>`;
 }).join('');

 return `<section class="nxf-page nxf-px-page nxf-st-page" aria-label="استارز تلگرام">
  <div class="nxf-px-top-only">
   <button type="button" class="nxf-px-back" data-action="back" aria-label="بازگشت">
    <span class="nxf-px-back-chev" aria-hidden="true">${icons.back}</span>
    <span>بازگشت</span>
   </button>
  </div>

  <section class="nxf-st-custom-card" aria-label="مقدار دلخواه استارز">
   <div class="nxf-st-custom-head">
    <div class="nxf-st-custom-ico"><img class="nxf-px-anim-box" src="${customStarIcon}" alt="" aria-hidden="true"></div>
    <div>
     <h2>مقدار دلخواه استارز</h2>
     <small>تحویل آنی · هر تعداد بین ${formatNumber(minQty)} تا ${formatNumber(maxQty)}</small>
    </div>
   </div>

   <div class="nxf-st-input-box ${(!qtyValid&&state.starsQty)?'has-error':''}">
    <input lang="en" data-en-digits="1" id="nxf-st-custom-qty" type="text" inputmode="numeric" dir="ltr" value="${escapeHtml(state.starsQty||String(minQty))}" placeholder="عدد وارد کنید" aria-label="تعداد استارز دلخواه" style="all:unset;flex:1;min-width:0;width:100%;display:block;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;text-align:center;font-size:21px;font-weight:900;color:#1F1638;padding:0 6px;margin:0;line-height:1.2;caret-color:#6E3AFF;-webkit-appearance:none;appearance:none;font-variant-numeric:tabular-nums;">
    <span class="nxf-st-input-unit">استارز</span>
   </div>

   <div class="nxf-st-live-row">
    <div class="nxf-st-live-unit">میانگین هر استارز: <strong id="nxf-st-unit-txt">${formatNumber(Math.round(unit))}</strong> ${currency}</div>
    <div class="nxf-st-live-total" id="nxf-st-total-txt">${qtyValid?`<strong>${formatNumber(activeTotal)}</strong><span>${currency}</span>`:`<span class="is-err">حداقل ${formatNumber(minQty)} استارز</span>`}</div>
   </div>

   <div class="nxf-px-actions is-wide">
    <button type="button" class="nxf-px-btn nxf-px-btn-quick" id="nxf-st-custom-buy" data-action="stars-quick-buy" data-qty="${parsedQty}" data-price="${activeTotal}" data-id="${Number(baseProd.id||4)}" ${!qtyValid?'disabled':''}>
     <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
     <span>خرید سریع</span>
    </button>
    <button type="button" class="nxf-px-btn nxf-px-btn-cart" id="nxf-st-custom-cart" data-action="stars-add-go-cart" data-qty="${parsedQty}" data-price="${activeTotal}" data-id="${Number(baseProd.id||4)}" ${!qtyValid?'disabled':''}>
     <img class="nxf-px-btn-ico is-cart nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
     <span>افزودن به سبد خرید</span>
    </button>
   </div>
  </section>

  <div class="nxf-st-sec-note">
   <span>بسته‌های پیشنهادی استارز تلگرام</span>
   <small>8 بسته · قیمت لحظه‌ای</small>
  </div>

  <div class="nxf-px-grid nxf-st-grid" role="list">
   ${cardsHtml}
  </div>

  <section class="nxf-px-guarantee" aria-label="ضمانت قطعی تحویل">
   <div class="nxf-px-guarantee-icon" aria-hidden="true">
    <img class="nxf-px-anim-shield" src="${shieldIcon}" alt="" loading="lazy" decoding="async">
   </div>
   <div class="nxf-px-guarantee-copy">
    <strong>ضمانت قطعی تحویل و بازگشت وجه</strong>
    <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
   </div>
  </section>
 </section>`;
}

function r100GiftBox3dSvg(){
 return `<svg class="nxf-gft-box-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="nxfGfBoxBody" x1="12" y1="26" x2="52" y2="56" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#FDECF4"/><stop offset="48%" stop-color="#E89EC5"/><stop offset="100%" stop-color="#7800A8"/>
   </linearGradient>
   <linearGradient id="nxfGfBoxGold" x1="10" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#FFFDF8"/><stop offset="42%" stop-color="#F9E9C2"/><stop offset="78%" stop-color="#D9A441"/><stop offset="100%" stop-color="#8F5E14"/>
   </linearGradient>
   <radialGradient id="nxfGfBoxGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#FFFFFF"/><stop offset="55%" stop-color="#F9E9C2"/><stop offset="100%" stop-color="#F9E9C2" stop-opacity="0"/>
   </radialGradient>
  </defs>
  <ellipse cx="32" cy="56" rx="18" ry="3.5" fill="#45105F" fill-opacity=".16"/>
  <circle class="nxf-gf-box-glow" cx="32" cy="24" r="18" fill="url(#nxfGfBoxGlow)"/>
  <g class="nxf-gf-box-prize">
   <path d="M32 10L38 20L32 29L26 20Z" fill="#FFFFFF" stroke="url(#nxfGfBoxGold)" stroke-width="1.4"/>
   <path d="M32 10L38 20L32 20Z" fill="#F9E9C2" fill-opacity=".7"/>
  </g>
  <rect x="14" y="27" width="36" height="26" rx="5" fill="url(#nxfGfBoxBody)" stroke="url(#nxfGfBoxGold)" stroke-width="1.5"/>
  <rect x="29" y="27" width="6" height="26" fill="url(#nxfGfBoxGold)"/>
  <g class="nxf-gf-box-lid">
   <rect x="11" y="20" width="42" height="8.5" rx="3.5" fill="url(#nxfGfBoxBody)" stroke="url(#nxfGfBoxGold)" stroke-width="1.5"/>
   <rect x="29" y="20" width="6" height="8.5" fill="url(#nxfGfBoxGold)"/>
   <path d="M32 20C27 12 20 13 21 17.5C22 20 27 20 32 20Z" fill="url(#nxfGfBoxGold)" stroke="#8F5E14" stroke-width=".9"/>
   <path d="M32 20C37 12 44 13 43 17.5C42 20 37 20 32 20Z" fill="url(#nxfGfBoxGold)" stroke="#8F5E14" stroke-width=".9"/>
   <circle cx="32" cy="19.5" r="2.8" fill="#FFFDF8" stroke="#D9A441" stroke-width="1.1"/>
  </g>
 </svg>`;
}
const NXF_GIFT_CATALOG=[
 {key:'heart',name:'گیفت قلب',sub:'نماد محبت و علاقه',stars:15,theme:'is-rose',icon:'icons/gifts/gift-heart.webp',anim:'pulse',ribbon:'برگزیده الماس'},
 {key:'teddy',name:'گیفت تدی',sub:'خرس عروسکی محبوب',stars:15,theme:'is-champagne',icon:'icons/gifts/gift-teddy.webp',anim:'float',badge:'پرفروش'},
 {key:'rose',name:'گیفت گل رز',sub:'شاخه رز سرخ کلاسیک',stars:25,theme:'is-crimson',icon:'icons/gifts/gift-rose.webp',anim:'sway'},
 {key:'box',name:'گیفت کادو',sub:'جعبه هدیه روبان‌دار',stars:25,theme:'is-violet',icon:'icons/gifts/gift-box.webp',anim:'float'},
 {key:'bouquet',name:'گیفت گل',sub:'دسته‌گل رنگارنگ جشن',stars:50,theme:'is-rose',icon:'icons/gifts/gift-bouquet.webp',anim:'sway'},
 {key:'cake',name:'گیفت کیک',sub:'کیک تولد با شمع روشن',stars:50,theme:'is-violet',icon:'icons/gifts/gift-cake.webp',anim:'float',badge:'جشن'},
 {key:'rocket',name:'گیفت سفینه',sub:'راکت فضایی در حال پرتاب',stars:50,theme:'is-sapphire',icon:'icons/gifts/gift-rocket.webp',anim:'launch'},
 {key:'bottle',name:'گیفت بطری',sub:'بطری جشن با فوران طلایی',stars:50,theme:'is-emerald',icon:'icons/gifts/gift-bottle.webp',anim:'tilt'},
 {key:'ring',name:'گیفت حلقه',sub:'انگشتر طلا با نگین الماس',stars:100,theme:'is-sapphire',icon:'icons/gifts/gift-ring.webp',anim:'pulse',badge:'لوکس'},
 {key:'trophy',name:'گیفت جام',sub:'جام طلایی قهرمانی',stars:100,theme:'is-gold',icon:'icons/gifts/gift-trophy.webp',anim:'float'},
 {key:'diamond',name:'گیفت الماس',sub:'الماس آبی درخشان',stars:100,theme:'is-diamond',icon:'icons/gifts/gift-diamond.webp',anim:'shine',pill:'ویژه'}
];
const NXF_FRAGMENT_COLLECTIONS_DEFAULT=[
 {key:'plushpepe',slug:'plushpepe',name:'Plush Pepes',fa:'قورباغه پلاس پهپه',sub:'محبوب‌ترین کلکسیون رسمی',icon:'icons/gifts/frag-plushpepe.webp',url:'https://fragment.com/gifts/plushpepe',tag:'برتر Fragment',rentable:true},
 {key:'durovscap',slug:'durovscap',name:"Durov's Caps",fa:'کلاه دوروف',sub:'کلکسیون شاخص تلگرام',icon:'icons/gifts/frag-durovscap.webp',url:'https://fragment.com/gifts/durovscap',tag:'کمیاب',rentable:true},
 {key:'heartlocket',slug:'heartlocket',name:'Heart Lockets',fa:'آویز قلب طلایی',sub:'طراحی کلاسیک و کلکسیونی',icon:'icons/gifts/frag-heartlocket.webp',url:'https://fragment.com/gifts/heartlocket',tag:'لوکس',rentable:true},
 {key:'scaredcat',slug:'scaredcat',name:'Scared Cats',fa:'گربه ترسیده',sub:'محبوب در بازار TON',icon:'icons/gifts/frag-scaredcat.webp',url:'https://fragment.com/gifts/scaredcat',tag:'پرطرفدار',rentable:true},
 {key:'swisswatch',slug:'swisswatch',name:'Swiss Watches',fa:'ساعت سوئیسی',sub:'سبک رسمی پروفایل',icon:'icons/gifts/frag-swisswatch.webp',url:'https://fragment.com/gifts/swisswatch',tag:'کلکسیونی',rentable:true},
 {key:'preciouspeach',slug:'preciouspeach',name:'Precious Peaches',fa:'هلو قیمتی',sub:'نسخه محدود با تقاضای بالا',icon:'icons/gifts/frag-preciouspeach.webp',url:'https://fragment.com/gifts/preciouspeach',tag:'محدود',rentable:true}
];
const NXF_NFT_SHOWCASE=NXF_FRAGMENT_COLLECTIONS_DEFAULT;
/* === NXF NFT ADMIN SETTINGS & LIVE FRAGMENT ENGINE === */
window.NXF_FREE_GIFT_APIS=[
 {key:'server',label:'سرور خودتان',url:'/api/miniapp/fragment/collections'},
 {key:'tggifts',label:'tggifts.com (رایگان)',url:'https://tggifts.com/api'},
 {key:'toncenter',label:'TON Center v3 (رایگان)',url:'https://toncenter.com/api/v3/nft/collections'},
 {key:'tonapi',label:'TonAPI Free (1 RPS)',url:'https://tonapi.io/v2/nfts/collections'}
];
window.nxfGetNftSettings=function(){
 const def={
  buyMode:'manual',
  rentMode:'manual',
  hideSoldOut:true,
  mediaMode:'fragment_live',
  autoSyncSeconds:45,
  fragmentApiUrl:'/api/miniapp/fragment/collections',
  saveApiUrl:'/api/miniapp/admin/nft-settings'
 };
 try{
  const raw=localStorage.getItem('nxf_nft_settings_v1');
  if(raw){
   const parsed=JSON.parse(raw);
   return Object.assign({},def,parsed);
  }
 }catch(_){}
 return Object.assign({},def,window.__NXF_NFT_SETTINGS__||{});
};
window.nxfSaveNftSettings=async function(patch,silent){
 const next=Object.assign({},window.nxfGetNftSettings(),patch||{});
 window.__NXF_NFT_SETTINGS__=next;
 window.NXF_FRAGMENT_API_URL=next.fragmentApiUrl||'/api/miniapp/fragment/collections';
 try{localStorage.setItem('nxf_nft_settings_v1',JSON.stringify(next));}catch(_){}
 try{
  if(typeof fetch==='function'&&next.saveApiUrl){
   fetch(next.saveApiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(next)}).catch(()=>{});
  }
 }catch(_){}
 if(typeof window.nxfStartFragmentAutoSync==='function') window.nxfStartFragmentAutoSync();
 if(!silent&&typeof showToast==='function') showToast('تنظیمات تحویل و اتصال زنده Fragment ذخیره شد');
 return next;
};
window.nxfBuildFragmentMediaUrls=function(slug,id){
 const s=String(slug||'').toLowerCase().trim();
 const n=String(id||'').trim();
 if(!s||!n) return null;
 return {
  image:`https://nft.fragment.com/gift/${s}-${n}.medium.jpg`,
  large:`https://nft.fragment.com/gift/${s}-${n}.large.jpg`,
  lottie:`https://nft.fragment.com/gift/${s}-${n}.lottie.json`,
  tgs:`https://nft.fragment.com/gift/${s}-${n}.tgs`,
  meta:`https://nft.fragment.com/gift/${s}-${n}.json`
 };
};
window.nxfStartFragmentAutoSync=function(){
 try{if(window.__NXF_FRAG_POLL_TIMER__) clearInterval(window.__NXF_FRAG_POLL_TIMER__);}catch(_){}
 const cfg=window.nxfGetNftSettings();
 const sec=Math.max(15,Number(cfg.autoSyncSeconds||45));
 window.__NXF_FRAG_POLL_TIMER__=setInterval(()=>{
  if(document.visibilityState==='hidden') return;
  if(state&&state.page==='store'&&(state.giftsTab==='nft'||state.giftsTab==='rent')){
   if(typeof window.nxfRefreshFragmentCollections==='function'){
    window.nxfRefreshFragmentCollections(true);
   }
  }
 },sec*1000);
};
window.nxfRenderAdminNftCard=function(){
 const cfg=window.nxfGetNftSettings();
 const buyAuto=cfg.buyMode==='auto';
 const rentAuto=cfg.rentMode==='auto';
 const syncedAt=window.__NXF_FRAGMENT_SYNCED_AT__||'آماده اتصال';
 const fragCount=(typeof window.nxfGetFragmentCollections==='function'?window.nxfGetFragmentCollections().length:6);
 return `<section class="nxf-adm-nft-card" dir="rtl" aria-label="تنظیمات تحویل و اتصال زنده Fragment NFT">
  <div class="nxf-adm-nft-head">
   <div>
    <h3>تنظیمات تحویل و اتصال زنده Fragment NFT</h3>
    <small>مدیریت خرید و اجاره (دستی / خودکار) و همگام‌سازی لحظه‌ای کلکسیون‌ها</small>
   </div>
   <span class="nxf-adm-nft-pill">${syncedAt==='آماده اتصال'?'آماده اتصال':`بروز: ${escapeHtml(syncedAt)}`}</span>
  </div>

  <div class="nxf-adm-nft-row">
   <div class="nxf-adm-nft-meta">
    <strong>حالت تحویل خرید NFT</strong>
    <small>${buyAuto?'خرید و انتقال خودکار روی شبکه TON / API':'بررسی و تحویل دستی تاییدشده توسط ادمین'}</small>
   </div>
   <div class="nxf-adm-seg">
    <button type="button" class="${!buyAuto?'is-active':''}" data-action="adm-nft-buymode" data-mode="manual">دستی</button>
    <button type="button" class="${buyAuto?'is-active is-auto':''}" data-action="adm-nft-buymode" data-mode="auto">خودکار ⚡</button>
   </div>
  </div>

  <div class="nxf-adm-nft-row">
   <div class="nxf-adm-nft-meta">
    <strong>حالت تحویل اجاره NFT</strong>
    <small>${rentAuto?'ارسال خودکار لینک تایید (login_url) برای نمایش در پروفایل':'تایید و فعال‌سازی دستی توسط تیم مدیریت'}</small>
   </div>
   <div class="nxf-adm-seg">
    <button type="button" class="${!rentAuto?'is-active':''}" data-action="adm-nft-rentmode" data-mode="manual">دستی</button>
    <button type="button" class="${rentAuto?'is-active is-auto':''}" data-action="adm-nft-rentmode" data-mode="auto">خودکار ⚡</button>
   </div>
  </div>

  <div class="nxf-adm-nft-row">
   <div class="nxf-adm-nft-meta">
    <strong>حذف خودکار آیتم‌های فروخته‌شده</strong>
    <small>هر موردی که در Fragment فروخته یا حذف شود فوری از لیست خارج شود</small>
   </div>
   <button type="button" class="nxf-adm-toggle ${cfg.hideSoldOut?'is-on':''}" data-action="adm-nft-hidesold">${cfg.hideSoldOut?'فعال ✓':'غیرفعال'}</button>
  </div>

  <div class="nxf-adm-nft-row">
   <div class="nxf-adm-nft-meta">
    <strong>منبع آیکون‌های واقعی Fragment</strong>
    <small>${cfg.mediaMode==='proxy'?'دریافت واقعی از طریق پراکسی کش سرور (بهینه ایران)':'اتصال مستقیم به nft.fragment.com (نقطه به نقطه واقعی)'}</small>
   </div>
   <div class="nxf-adm-seg">
    <button type="button" class="${cfg.mediaMode!=='proxy'?'is-active':''}" data-action="adm-nft-mediamode" data-mode="fragment_live">مستقیم</button>
    <button type="button" class="${cfg.mediaMode==='proxy'?'is-active':''}" data-action="adm-nft-mediamode" data-mode="proxy">پراکسی</button>
   </div>
  </div>

  <div class="nxf-adm-nft-row">
   <div class="nxf-adm-nft-meta">
    <strong>بازه بروزرسانی زنده لیست</strong>
    <small>${formatNumber(fragCount)} کلکسیون فعال در لیست فعلی</small>
   </div>
   <div class="nxf-adm-seg">
    ${[30,45,60].map(s=>`<button type="button" class="${Number(cfg.autoSyncSeconds)===s?'is-active':''}" data-action="adm-nft-syncsec" data-sec="${s}">${formatNumber(s)}ث</button>`).join('')}
   </div>
  </div>

  <div class="nxf-adm-free-apis" aria-label="سرویس‌های رایگان پیشنهادی">
   <small>انتخاب سریع API رایگان و استاندارد:</small>
   <div class="nxf-adm-free-row">
    ${window.NXF_FREE_GIFT_APIS.map(a=>`<button type="button" class="nxf-adm-api-chip ${cfg.fragmentApiUrl===a.url?'is-active':''}" data-action="adm-nft-apipreset" data-apiurl="${escapeHtml(a.url)}">${escapeHtml(a.label)}</button>`).join('')}
   </div>
  </div>
  <div class="nxf-adm-nft-row nxf-adm-free-row">
   <div class="nxf-adm-nft-meta">
    <strong>اتصال سریع به API رایگان (بدون کلید)</strong>
    <small>tggifts.com/api · رایگان برای نمایش کف قیمت Fragment (TON/CoinGecko)</small>
   </div>
   <button type="button" class="nxf-adm-toggle is-free-btn" data-action="adm-nft-use-free">تنظیم رایگان</button>
  </div>
  <label class="nxf-nft-pill-field nxf-adm-api-field" for="nxf-adm-frag-api">
   <span class="nxf-nft-field-ico" aria-hidden="true">API</span>
   <input id="nxf-adm-frag-api" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(cfg.fragmentApiUrl)}" placeholder="/api/miniapp/fragment/collections" autocomplete="off" spellcheck="false">
  </label>

  <div class="nxf-adm-nft-actions">
   <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-adm-save-btn" data-action="adm-nft-save">ذخیره تنظیمات NFT</button>
   <button type="button" class="nxf-px-btn nxf-px-btn-cart nxf-adm-sync-btn" data-action="frag-refresh">↻ تست همگام‌سازی</button>
  </div>
 </section>`;
};

window.NXF_FRAGMENT_API_URL=window.NXF_FRAGMENT_API_URL||'/api/miniapp/fragment/collections';
window.NXF_FRAGMENT_MEDIA_SPEC={
 image:'https://nft.fragment.com/gift/{slug}-{id}.medium.jpg',
 lottie:'https://nft.fragment.com/gift/{slug}-{id}.lottie.json',
 tgs:'https://nft.fragment.com/gift/{slug}-{id}.tgs',
 meta:'https://nft.fragment.com/gift/{slug}-{id}.json'
};
window.nxfGetFragmentCollections=function(){
 const cfg=window.nxfGetNftSettings();
 const live=window.__NXF_FRAGMENT_LIVE_COLLECTIONS__;
 const base=(Array.isArray(live)&&live.length)?live:NXF_FRAGMENT_COLLECTIONS_DEFAULT;
 return cfg.hideSoldOut?base.filter(it=>it.available!==false):base;
};
window.nxfRefreshFragmentCollections=async function(silent){
 try{
  const res=await fetch(window.NXF_FRAGMENT_API_URL,{cache:'no-store'});
  if(!res.ok) throw new Error('offline');
  const data=await res.json();
  const items=Array.isArray(data)?data:(Array.isArray(data?.items)?data.items:[]);
  if(items.length){
   window.__NXF_FRAGMENT_LIVE_COLLECTIONS__=items.map(it=>({
    key:it.slug||it.key,
    slug:it.slug||it.key,
    name:it.name||it.title,
    fa:it.fa||it.subtitle_fa||'',
    sub:it.sub||'کلکسیون زنده Fragment',
    icon:it.icon||`icons/gifts/frag-${it.slug||'plushpepe'}.webp`,
    icon_url:it.icon_url||it.image_url||'',
    url:it.url||`https://fragment.com/gifts/${it.slug||''}`,
    floor_ton:it.floor_ton||null,
    tag:it.tag||'Fragment',
    rentable:it.rentable!==false
   }));
   window.__NXF_FRAGMENT_SYNCED_AT__=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
   if(!silent) showToast('لیست کلکسیون‌های Fragment بروزرسانی شد');
   if(typeof renderStore==='function') renderStore();
   return true;
  }
 }catch(_){
  if(!silent) showToast('در حالت پیش‌نمایش؛ پس از اتصال سرور، نرخ و آیکون زنده Fragment خودکار لود می‌شود');
 }
 return false;
};
function r100OpenGiftQuickBuy(gift,totalPrice,prod){
 r100ClosePremSheet();
 const pid=Number(prod?.id||6);
 const selfU=r100SelfTelegramUsername();
 const iconSrc=imagePath(gift.icon);
 const currency=prod?.currency||'تومان';
 const priceNum=Math.round(totalPrice);
 const priceFormatted=`${formatNumber(priceNum)} ${escapeHtml(currency)}`;
 const walletBal=Number(window.__NXF_PREVIEW_DB?.wallet?.balance??state.bootstrap?.profile?.wallet_balance??window.__NXF_LIVE_STATS__?.balance??0);
 const walletEnough=walletBal>=priceNum&&priceNum>0;

 const st={
  step:1,
  target:'other',
  username:'',
  message:'',
  msgMode:'inline',
  anon:false,
  payMethod:walletEnough?'wallet':'card_to_card'
 };
 const root=document.createElement('div');
 root.id='nxf-px-sheet-root';
 root.className='nxf-px-sheet-backdrop is-open';
 document.body.appendChild(root);

 const renderStep=()=>{
  const recipientDisplay=st.target==='self'?(selfU||'حساب فعلی شما'):(st.username.trim()?(st.username.trim().startsWith('@')?st.username.trim():'@'+st.username.trim()):'');
  if(st.step===1){
   root.innerHTML=`<div class="nxf-px-sheet" role="dialog" aria-modal="true" aria-label="ارسال هدیه تلگرام">
    <span class="nxf-px-sheet-handle" aria-hidden="true"></span>
    <div class="nxf-px-sheet-head">
     <div class="nxf-px-sheet-prod">
      <div class="nxf-px-sheet-ico"><img src="${iconSrc}" alt=""></div>
      <div>
       <span class="nxf-px-sheet-kicker">ارسال گیفت · ${formatNumber(gift.stars)} استارز</span>
       <h3>${escapeHtml(gift.name)}</h3>
      </div>
     </div>
     <button type="button" class="nxf-px-sheet-close" data-px-close="1" aria-label="بستن">×</button>
    </div>

    <div class="nxf-px-sheet-price-strip">
     <span>مبلغ قابل پرداخت</span>
     <strong>${priceFormatted}</strong>
    </div>

    <div class="nxf-px-sheet-label">این هدیه برای چه کسی ارسال شود؟</div>
    <div class="nxf-px-seg" role="tablist">
     <button type="button" role="tab" aria-selected="${st.target==='self'?'true':'false'}" class="nxf-px-seg-btn ${st.target==='self'?'is-active':''}" data-px-target="self">
      <span class="nxf-px-seg-ic" aria-hidden="true">✦</span>
      <span>برای خودم</span>
     </button>
     <button type="button" role="tab" aria-selected="${st.target==='other'?'true':'false'}" class="nxf-px-seg-btn ${st.target==='other'?'is-active':''}" data-px-target="other">
      <span class="nxf-px-seg-ic" aria-hidden="true">🎁</span>
      <span>برای دیگران</span>
     </button>
    </div>

    ${st.target==='self'
     ?`<div class="nxf-px-self-card">
       <span class="nxf-px-self-badge">✓ انتخاب خودکار</span>
       <div class="nxf-px-self-info"><small>آیدی تلگرام شما</small><strong dir="ltr">${escapeHtml(selfU||'حساب متصل به ربات')}</strong></div>
      </div>`
     :`<div class="nxf-px-other-box">
       <label for="nxf-px-other-inp">آیدی تلگرام گیرنده هدیه</label>
       <div class="nxf-px-other-field"><span aria-hidden="true">@</span><input id="nxf-px-other-inp" type="text" dir="ltr" value="${escapeHtml(st.username.replace(/^@/,''))}" placeholder="username" autocomplete="off" autocapitalize="none" spellcheck="false"></div>
       <div class="nxf-px-other-err" id="nxf-px-other-err" hidden></div>
      </div>`
    }

    <div class="nxf-gft-msg-box">
     <div class="nxf-gft-msg-head">
      <label for="nxf-gft-msg-inp">متن پیام روی هدیه <small>(اختیاری)</small></label>
      ${st.msgMode==='inline'?`<span class="nxf-gft-char-cnt" id="nxf-gft-char-cnt">${String(st.message||'').length}/128</span>`:'<span class="nxf-gft-char-cnt is-bot">پشتیبانی از انیمیشن</span>'}
     </div>
     <div class="nxf-gft-msg-tabs" role="tablist" aria-label="نحوه ثبت پیام هدیه">
      <button type="button" class="nxf-gft-mtab ${st.msgMode==='inline'?'is-active':''}" data-gmsg-mode="inline">نوشتن در همین صفحه</button>
      <button type="button" class="nxf-gft-mtab ${st.msgMode==='bot_chat'?'is-active is-bot':''}" data-gmsg-mode="bot_chat">ایموجی متحرک (چت ربات) ✨</button>
     </div>
     ${st.msgMode==='inline'
      ?`<textarea id="nxf-gft-msg-inp" rows="2" maxlength="128" placeholder="مثلاً: تولدت مبارک! با آرزوی بهترین‌ها ✨">${escapeHtml(st.message)}</textarea>
        <div class="nxf-gft-emoji-hint"><span>😊</span><small>ایموجی دلخواهتان را آزادانه از کیبورد گوشی وارد کنید. برای ایموجی متحرک پرمیوم، گزینه «ایموجی متحرک (چت ربات)» را بزنید.</small></div>`
      :`<div class="nxf-gft-bot-explain" role="region" aria-label="راهنمای ارسال ایموجی متحرک در چت ربات">
        <div class="nxf-gft-bot-glow" aria-hidden="true"></div>
        <div class="nxf-gft-bot-head">
         <span class="nxf-gft-bot-ico" aria-hidden="true">✨</span>
         <div>
          <strong>ثبت دقیق ایموجی‌های متحرک پرمیوم تلگرام</strong>
          <small>وب‌ویو مینی‌اپ فقط ایموجی معمولی (Unicode) را می‌پذیرد؛ برای حفظ کامل ایموجی متحرک و اختصاصی، پیام را مستقیم در چت ربات بفرستید.</small>
         </div>
        </div>
        <div class="nxf-gft-bot-steps">
         <div class="nxf-gft-bstep"><b>1</b><span>ادامه و ثبت سفارش</span></div>
         <i class="nxf-gft-bdot"></i>
         <div class="nxf-gft-bstep"><b>2</b><span>ارسال متن در چت ربات</span></div>
         <i class="nxf-gft-bdot"></i>
         <div class="nxf-gft-bstep"><b>3</b><span>ذخیره انیمیشن و پیوست</span></div>
        </div>
        <button type="button" class="nxf-gft-bot-btn" data-gmsg-sendbot="1">آماده ارسال پیام از چت ربات</button>
        <p class="nxf-gft-bot-note">سفارش با وضعیت <strong>«در انتظار پیام در چت ربات»</strong> ثبت می‌شود و <code>entities</code> رسمی تلگرام دقیقاً بدون تغییر ذخیره خواهد شد.</p>
       </div>`
     }
    </div>

    <label class="nxf-gft-anon-row">
     <input type="checkbox" id="nxf-gft-anon-chk" ${st.anon?'checked':''}>
     <span>ارسال به‌صورت ناشناس (نام شما مخفی بماند)</span>
    </label>

    <button type="button" class="nxf-px-sheet-cta" data-px-next="1">
     <img src="${imagePath('icons/premium/prem-bolt.webp')}" alt="" aria-hidden="true">
     <span>ادامه و انتخاب روش پرداخت</span>
    </button>
   </div>`;
  }else{
   const methods=[
    {id:'wallet',title:'کیف پول نکست‌فای',sub:walletEnough?`موجودی: ${formatNumber(walletBal)} ${currency} · پرداخت آنی`:`موجودی: ${formatNumber(walletBal)} ${currency} (نیاز به شارژ)`,badge:walletEnough?'آنی و بدون کارمزد':'ناکافی',icon:'💎',accent:'is-violet',disabled:false},
    {id:'card_to_card',title:'کارت به کارت بانکی',sub:'انتقال بانکی شتاب و ثبت رسید',badge:'پیشنهادی',icon:'💳',accent:'is-gold',disabled:false},
    {id:'ton',title:'رمزارز تون (TON)',sub:'پرداخت مستقیم روی شبکه TON',badge:'سریع',icon:'◈',accent:'is-sapphire',disabled:false},
    {id:'gateway',title:'درگاه پرداخت آنلاین',sub:'پرداخت مستقیم با کارت‌های شتاب',badge:'به‌زودی',icon:'🌐',accent:'is-muted',disabled:true}
   ];
   root.innerHTML=`<div class="nxf-px-sheet is-step2" role="dialog" aria-modal="true" aria-label="انتخاب روش پرداخت">
    <span class="nxf-px-sheet-handle" aria-hidden="true"></span>
    <div class="nxf-px-sheet-head">
     <div class="nxf-px-sheet-prod">
      <div class="nxf-px-sheet-ico"><img src="${iconSrc}" alt=""></div>
      <div><span class="nxf-px-sheet-kicker">مرحله نهایی · پرداخت امن</span><h3>انتخاب روش پرداخت</h3></div>
     </div>
     <button type="button" class="nxf-px-sheet-close" data-px-close="1" aria-label="بستن">×</button>
    </div>

    <div class="nxf-px-order-mini">
     <div><span>${escapeHtml(gift.name)}${st.anon?' (ناشناس)':''}${st.msgMode==='bot_chat'?' · پیام در چت ربات':''}</span><strong dir="ltr">${escapeHtml(recipientDisplay||'—')}</strong></div>
     <div class="nxf-px-order-mini-price">${priceFormatted}</div>
    </div>

    <div class="nxf-px-pay-list" role="radiogroup" aria-label="روش‌های پرداخت">
     ${methods.map(mt=>{
      const sel=st.payMethod===mt.id&&!mt.disabled;
      return `<button type="button" class="nxf-px-pay-card ${mt.accent} ${sel?'is-selected':''} ${mt.disabled?'is-disabled':''}" data-px-pay="${mt.id}" ${mt.disabled?'disabled':''}>
       <span class="nxf-px-pay-ic" aria-hidden="true">${mt.icon}</span>
       <span class="nxf-px-pay-txt"><strong>${mt.title}</strong><small>${mt.sub}</small></span>
       <span class="nxf-px-pay-tag">${mt.badge}</span>
      </button>`;
     }).join('')}
    </div>

    <button type="button" class="nxf-px-sheet-cta" data-px-confirm="1">
     <img src="${imagePath('icons/premium/prem-shield.webp')}" alt="" aria-hidden="true">
     <span>تایید و ارسال هدیه</span>
    </button>
    <button type="button" class="nxf-px-sheet-back" data-px-prev="1">بازگشت به مشخصات هدیه</button>
    <div class="nxf-px-sheet-sec"><span aria-hidden="true">🔒</span><span>پرداخت شما در بستر امن و رمزگذاری‌شده نکست‌فای انجام می‌شود</span></div>
   </div>`;
  }
 };

 renderStep();
 requestAnimationFrame(()=>root.classList.add('is-open'));

 root.addEventListener('click',ev=>{
  if(ev.target===root||ev.target.closest('[data-px-close]')){r100ClosePremSheet();return;}
  const gm=ev.target.closest('[data-gmsg-mode]');
   if(gm){st.msgMode=gm.dataset.gmsgMode||'inline';renderStep();return}
   const sb=ev.target.closest('[data-gmsg-sendbot]');
   if(sb){st.msgMode='bot_chat';if(typeof showToast==='function')showToast('عالی! سفارش با حالت ارسال پیام در چت ربات آماده شد؛ پس از پرداخت پیام خود را در چت بفرستید');try{if(window.Telegram?.WebApp?.sendData&&state.previewMode!==true){/* ready hook for backend */}}catch(_){}return}
   const tgt=ev.target.closest('[data-px-target]');
  if(tgt){
   st.target=tgt.dataset.pxTarget;
   if(st.target==='self')st.username=selfU||'';
   else if(st.username===selfU)st.username='';
   renderStep();
   return;
  }
  if(ev.target.closest('[data-px-next]')){
   if(st.target==='other'){
    const inp=document.getElementById('nxf-px-other-inp');
    const raw=String(inp?inp.value:st.username).trim().replace(/^@/,'');
    const errEl=document.getElementById('nxf-px-other-err');
    if(!raw||!/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(raw)){
     if(errEl){errEl.hidden=false;errEl.textContent='لطفاً یک آیدی تلگرام معتبر وارد کنید.';}
     if(inp)inp.focus();
     return;
    }
    st.username='@'+raw;
   }else{st.username=selfU||'@me';}
   st.step=2;renderStep();return;
  }
  if(ev.target.closest('[data-px-prev]')){st.step=1;renderStep();return;}
  const payBtn=ev.target.closest('[data-px-pay]');
  if(payBtn&&!payBtn.disabled){st.payMethod=payBtn.dataset.pxPay;renderStep();return;}
  if(ev.target.closest('[data-px-confirm]')){
   const chosen=st.payMethod;
   r100ClosePremSheet();
   showToast(`سفارش «${gift.name}» برای ${st.username} ثبت شد`);
   if(chosen==='wallet'&&!walletEnough){setPage('wallet-topup');return;}
   setPage(chosen==='wallet'?'orders':'wallet');
  }
 });
 root.addEventListener('input',ev=>{
  if(ev.target?.id==='nxf-px-other-inp'){st.username=ev.target.value;const e=document.getElementById('nxf-px-other-err');if(e)e.hidden=true;}
  if(ev.target?.id==='nxf-gft-msg-inp'){st.message=ev.target.value;}
 });
 root.addEventListener('change',ev=>{
  if(ev.target?.id==='nxf-gft-anon-chk'){st.anon=!!ev.target.checked;}
 });
}
function r100RenderGifts(svc,products){
 const allProds=Array.isArray(products)?products:[];
 const activeTab=state.giftsTab||'official';
 const unitStar=r100StarsUnitPrice(allProds)||1850;
 const starTiny=imagePath('icons/reference/home-stars.webp');
 const boltIcon=imagePath('icons/premium/prem-bolt.webp');
 const cartIcon=imagePath('icons/premium/prem-cart.webp');
 const shieldIcon=imagePath('icons/premium/prem-shield.webp');
 const nftHeroIcon=imagePath('icons/gifts/gift-nft.webp');
 const selfU=r100SelfTelegramUsername();
 const fragList=window.nxfGetFragmentCollections();
 const syncedAt=window.__NXF_FRAGMENT_SYNCED_AT__||'';
 const rentDays=Number(state.nftRentDays||7);
 const nftCfg=window.nxfGetNftSettings();
 const buyIsAuto=nftCfg.buyMode==='auto';
 const rentIsAuto=nftCfg.rentMode==='auto';
 const buyModeBadge=buyIsAuto?'⚡ تحویل خودکار آنی':'✓ تحویل دستی تاییدشده';
 const rentModeBadge=rentIsAuto?'⚡ اجاره خودکار آنی':'✓ اجاره دستی تاییدشده';

 const renderFragCard=(it,idx,mode)=>{
  const icoSrc=it.icon_url?escapeHtml(it.icon_url):imagePath(it.icon);
  const priceLine=it.floor_ton
   ?`<span class="nxf-nft-floor-chip is-live">کف بازار: ${escapeHtml(String(it.floor_ton))} TON</span>`
   :`<span class="nxf-nft-floor-chip">${mode==='rent'?'اجاره 1 تا 30 روزه · نرخ لحظه‌ای':'نرخ لحظه‌ای Fragment'}</span>`;
  const btnAct=mode==='rent'?'nft-rent-collection':'nft-ask-collection';
  const btnLbl=mode==='rent'?'درخواست اجاره':'استعلام قیمت';
  return `<article class="nxf-px-card nxf-nft-card ${mode==='rent'?'is-rent':''}">
   <span class="nxf-st-mini-pill nxf-frag-badge">${escapeHtml(it.tag||'Fragment')}</span>
   <div class="nxf-px-card-head">
    <div class="nxf-gf-ico-wrap"><span class="nxf-gf-glow is-nft-glow"></span><img class="nxf-gf-img nxf-gf-anim-float" style="animation-delay:${-(idx*0.45).toFixed(2)}s" src="${icoSrc}" alt="${escapeHtml(it.name)}" loading="lazy"></div>
    <h3>${escapeHtml(it.name)}</h3>
    <p class="nxf-px-sub">${escapeHtml(it.fa||it.sub)}</p>
    ${priceLine}
   </div>
   <div class="nxf-px-divider" aria-hidden="true"></div>
   <div class="nxf-nft-card-foot">
    <a class="nxf-frag-link-pill" href="${escapeHtml(it.url)}" target="_blank" rel="noopener noreferrer">مشاهده در Fragment ↗</a>
    <button type="button" class="nxf-px-btn ${mode==='rent'?'nxf-px-btn-quick':'nxf-px-btn-cart'} nxf-nft-card-btn" data-action="${btnAct}" data-cname="${escapeHtml(it.name)}" data-curl="${escapeHtml(it.url)}">
     <span>${btnLbl}</span>
    </button>
   </div>
  </article>`;
 };

 let bodyHtml='';
 if(activeTab==='nft'){
  const nftTarget=state.nftTarget||'self';
  const nftUrl=String(state.nftLinkDraft||'');
  const nftUser=String(state.nftUserDraft||selfU||'');
  bodyHtml=`
   <section class="nxf-nft-hero" aria-label="خرید گیفت NFT تلگرام">
    <div class="nxf-nft-hero-ico"><span class="nxf-gf-glow is-nft-glow"></span><img class="nxf-gf-anim-float" src="${nftHeroIcon}" alt="گیفت NFT"></div>
    <div class="nxf-nft-hero-text">
     <h2>خرید گیفت‌های NFT کلکسیونی</h2>
     <p>مالکیت واقعی روی شبکه <strong>TON</strong> — قابل نمایش در پروفایل تلگرام و خریدوفروش در بازار رسمی Fragment.</p>
    </div>
   </section>

   <section class="nxf-nft-steps" aria-label="مراحل خرید NFT">
    <div class="nxf-nft-step"><b>1</b><span>انتخاب یا چسباندن لینک از Fragment</span></div>
    <div class="nxf-nft-step"><b>2</b><span>انتخاب آیدی گیرنده</span></div>
    <div class="nxf-nft-step"><b>3</b><span>استعلام لحظه‌ای و تحویل امن</span></div>
   </section>

   <section class="nxf-nft-order-card" aria-label="فرم استعلام و خرید NFT">
    <div class="nxf-nft-form-head">
     <div>
      <strong>ثبت سفارش خرید NFT</strong>
      <small>پشتیبانی از لینک‌های Fragment · Getgems · Tonnel · t.me/nft</small>
     </div>
     <span class="nxf-nft-pill-tag ${buyIsAuto?'is-auto-tag':''}">${buyModeBadge}</span>
    </div>
    <label class="nxf-nft-pill-field" for="nxf-nft-link-inp">
     <span class="nxf-nft-field-ico" aria-hidden="true">🔗</span>
     <input id="nxf-nft-link-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(nftUrl)}" placeholder="https://fragment.com/gifts/... یا t.me/nft/..." autocomplete="off" spellcheck="false">
    </label>
    <div class="nxf-px-seg nxf-nft-seg" role="tablist">
     <button type="button" class="nxf-px-seg-btn ${nftTarget==='self'?'is-active':''}" data-action="nft-target" data-ntgt="self">✦ برای خودم</button>
     <button type="button" class="nxf-px-seg-btn ${nftTarget==='other'?'is-active':''}" data-action="nft-target" data-ntgt="other">🎁 برای دیگران</button>
    </div>
    ${nftTarget==='other'
     ?`<label class="nxf-nft-pill-field" for="nxf-nft-user-inp"><span class="nxf-nft-field-ico" aria-hidden="true">@</span><input id="nxf-nft-user-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(nftUser)}" placeholder="username گیرنده" autocomplete="off" spellcheck="false"></label>`
     :`<div class="nxf-px-self-card nxf-nft-self"><span class="nxf-px-self-badge">✓ خودکار</span><div class="nxf-px-self-info"><small>تحویل مستقیم روی حساب شما</small><strong dir="ltr">${escapeHtml(selfU||'حساب متصل به ربات')}</strong></div></div>`
    }
    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-nft-submit" data-action="nft-submit">
     <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
     <span>${buyIsAuto?'خرید و تحویل خودکار NFT ⚡':'استعلام قیمت و ثبت سفارش NFT'}</span>
    </button>
    <p class="nxf-nft-note">قیمت گیفت‌های NFT به‌صورت لحظه‌ای بر اساس کف قیمت Fragment و نرخ TON محاسبه می‌شود.</p>
   </section>

   <div class="nxf-st-sec-note nxf-frag-sec-head">
    <div class="nxf-frag-title-wrap">
     <span>کلکسیون‌های محبوب Fragment</span>
     <small>${syncedAt?`آخرین بروزرسانی: ${syncedAt}`:'آماده اتصال زنده به Fragment.com'}</small>
    </div>
    <button type="button" class="nxf-frag-sync-btn" data-action="frag-refresh">↻ بروزرسانی</button>
   </div>
   <div class="nxf-px-grid nxf-gf-grid nxf-nft-grid">
    ${fragList.map((it,idx)=>renderFragCard(it,idx,'buy')).join('')}
   </div>
  `;
 }else if(activeTab==='rent'){
  const rentTarget=state.nftRentTarget||'self';
  const rentUrl=String(state.nftRentLinkDraft||'');
  const rentUser=String(state.nftRentUserDraft||selfU||'');
  const durations=[1,3,7,14,30];
  bodyHtml=`
   <section class="nxf-nft-hero is-rent-hero" aria-label="اجاره گیفت NFT تلگرام">
    <div class="nxf-nft-hero-ico"><span class="nxf-gf-glow is-rent-glow"></span><img class="nxf-gf-anim-float" src="${nftHeroIcon}" alt="اجاره گیفت NFT"></div>
    <div class="nxf-nft-hero-text">
     <h2>اجاره گیفت‌های NFT تلگرام</h2>
     <p>بدون نیاز به خرید کامل، گیفت‌های کمیاب Fragment را برای <strong>نمایش در پروفایل</strong> خود به‌صورت موقت اجاره کنید.</p>
    </div>
   </section>

   <section class="nxf-nft-steps" aria-label="مراحل اجاره NFT">
    <div class="nxf-nft-step"><b>1</b><span>انتخاب مدت اجاره و کلکسیون</span></div>
    <div class="nxf-nft-step"><b>2</b><span>ثبت آیدی تلگرام نمایش‌دهنده</span></div>
    <div class="nxf-nft-step"><b>3</b><span>${rentIsAuto?'تایید در تلگرام و فعال‌سازی آنی':'تایید ادمین و پایان خودکار'}</span></div>
   </section>

   <section class="nxf-nft-order-card is-rent-card" aria-label="فرم درخواست اجاره NFT">
    <div class="nxf-nft-form-head">
     <div>
      <strong>فرم درخواست اجاره گیفت NFT</strong>
      <small>نمایش رسمی روی پروفایل · بدون نیاز به انتقال کامل</small>
     </div>
     <span class="nxf-nft-pill-tag ${rentIsAuto?'is-auto-tag':'is-rent-tag'}">${rentModeBadge} · ${formatNumber(rentDays)} روز</span>
    </div>

    <div class="nxf-rent-dur-label">مدت زمان اجاره را انتخاب کنید:</div>
    <div class="nxf-rent-dur-row" role="tablist" aria-label="مدت اجاره">
     ${durations.map(d=>`<button type="button" class="nxf-rent-dur-pill ${rentDays===d?'is-active':''}" data-action="nft-rent-days" data-rdays="${d}">${formatNumber(d)} روز</button>`).join('')}
    </div>

    <label class="nxf-nft-pill-field" for="nxf-rent-link-inp">
     <span class="nxf-nft-field-ico" aria-hidden="true">🔗</span>
     <input id="nxf-rent-link-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(rentUrl)}" placeholder="لینک گیفت مورد نظر یا نام کلکسیون (اختیاری)" autocomplete="off" spellcheck="false">
    </label>

    <div class="nxf-px-seg nxf-nft-seg" role="tablist">
     <button type="button" class="nxf-px-seg-btn ${rentTarget==='self'?'is-active':''}" data-action="nft-rent-target" data-rtgt="self">✦ برای خودم</button>
     <button type="button" class="nxf-px-seg-btn ${rentTarget==='other'?'is-active':''}" data-action="nft-rent-target" data-rtgt="other">🎁 برای دیگران</button>
    </div>
    ${rentTarget==='other'
     ?`<label class="nxf-nft-pill-field" for="nxf-rent-user-inp"><span class="nxf-nft-field-ico" aria-hidden="true">@</span><input id="nxf-rent-user-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(rentUser)}" placeholder="username گیرنده" autocomplete="off" spellcheck="false"></label>`
     :`<div class="nxf-px-self-card nxf-nft-self"><span class="nxf-px-self-badge">✓ خودکار</span><div class="nxf-px-self-info"><small>فعال‌سازی روی پروفایل شما</small><strong dir="ltr">${escapeHtml(selfU||'حساب متصل به ربات')}</strong></div></div>`
    }
    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-nft-submit" data-action="nft-rent-submit">
     <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
     <span>${rentIsAuto?`اجاره خودکار (${formatNumber(rentDays)} روزه) ⚡`:`ثبت درخواست اجاره (${formatNumber(rentDays)} روزه)`}</span>
    </button>
    <p class="nxf-nft-note">مالکیت اصلی NFT در قرارداد امن نگهداری می‌شود؛ هزینه اجاره بر اساس نرخ لحظه‌ای بازار و مدت انتخابی اعلام خواهد شد.</p>
   </section>

   <div class="nxf-st-sec-note nxf-frag-sec-head">
    <div class="nxf-frag-title-wrap">
     <span>کلکسیون‌های آماده اجاره</span>
     <small>مرجع قیمت و تصویر: Fragment.com</small>
    </div>
    <button type="button" class="nxf-frag-sync-btn" data-action="frag-refresh">↻ بروزرسانی</button>
   </div>
   <div class="nxf-px-grid nxf-gf-grid nxf-nft-grid">
    ${fragList.filter(it=>it.rentable!==false).map((it,idx)=>renderFragCard(it,idx,'rent')).join('')}
   </div>
  `;
 }else{
  const cardsHtml=NXF_GIFT_CATALOG.map((g,idx)=>{
   const price=Math.round(g.stars*unitStar);
   const pid=Number(allProds[idx%Math.max(1,allProds.length)]?.id||6);
   const isFeatured=g.key==='heart';
   const isFlagship=g.key==='diamond';
   const ribbon=g.ribbon?`<span class="nxf-px-ribbon">${g.ribbon}</span>`:'';
   const pill=g.pill?`<span class="nxf-px-flag-pill">${g.pill}</span>`:(g.badge?`<span class="nxf-st-mini-pill">${g.badge}</span>`:'');
   const animCls=`nxf-gf-anim-${g.anim||'float'}`;
   return `<article class="nxf-px-card nxf-gf-card ${g.theme} ${isFeatured?'is-featured':''} ${isFlagship?'is-flagship':''}" data-gf-key="${g.key}">
    ${ribbon}${pill}
    <div class="nxf-px-card-head">
     <div class="nxf-gf-ico-wrap"><span class="nxf-gf-glow"></span><img class="nxf-gf-img ${animCls}" style="animation-delay:${-((idx%5)*0.42).toFixed(2)}s" src="${imagePath(g.icon)}" alt="${escapeHtml(g.name)}" loading="lazy" decoding="async"></div>
     <h3>${escapeHtml(g.name)}</h3>
     <p class="nxf-px-sub">${escapeHtml(g.sub)}</p>
     <span class="nxf-gf-star-chip"><img src="${starTiny}" alt="" aria-hidden="true">${formatNumber(g.stars)} استارز</span>
    </div>
    <div class="nxf-px-divider" aria-hidden="true"></div>
    <div class="nxf-px-price-block">
     <div class="nxf-px-price"><strong>${formatNumber(price)}</strong><span>تومان</span></div>
    </div>
    <div class="nxf-px-actions">
     <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="gift-quick-buy" data-gkey="${g.key}" data-price="${price}" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
      <span>خرید سریع</span>
     </button>
     <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="gift-add-go-cart" data-gkey="${g.key}" data-price="${price}" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
      <span>افزودن به سبد خرید</span>
     </button>
    </div>
   </article>`;
  }).join('');

  bodyHtml=`
   <div class="nxf-st-sec-note">
    <span>گیفت استارزی تلگرام</span>
    <small>${formatNumber(NXF_GIFT_CATALOG.length)} گیفت رسمی · نرخ لحظه‌ای</small>
   </div>
   <div class="nxf-px-grid nxf-gf-grid">
    ${cardsHtml}
   </div>
  `;
 }

 return `<section class="nxf-px-page nxf-gf-page" dir="rtl" aria-label="گیفت تلگرام">
  <div class="nxf-px-top-row">
   <button type="button" class="nxf-px-back" data-action="close-service" aria-label="بازگشت">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg>
    <span>بازگشت</span>
   </button>
  </div>
  <div class="nxf-gf-tabs is-three-tabs" role="tablist" aria-label="نوع گیفت تلگرام">
   <button type="button" class="nxf-gf-tab ${activeTab==='official'?'is-active':''}" data-action="gift-tab" data-gtab="official">
    <span>گیفت استارزی</span>
   </button>
   <button type="button" class="nxf-gf-tab ${activeTab==='nft'?'is-active':''}" data-action="gift-tab" data-gtab="nft">
    <span>خرید NFT ✨</span>
   </button>
   <button type="button" class="nxf-gf-tab ${activeTab==='rent'?'is-active':''}" data-action="gift-tab" data-gtab="rent">
    <span>اجاره NFT</span>
   </button>
  </div>
  ${bodyHtml}
  <section class="nxf-px-guarantee" aria-label="ضمانت تحویل سفارش">
   <div class="nxf-px-g-ico"><img class="nxf-px-anim-shield" src="${shieldIcon}" alt="" aria-hidden="true"></div>
   <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
  </section>
 </section>`;
}
function r100BoostLinkValid(raw){
 const v=String(raw||'').trim();
 if(!v)return {state:'empty',text:'لینک کانال یا گروه تلگرام (t.me/...) را وارد کنید تا فرمت آن بررسی شود.'};
 if(/^(?:password|code|otp|رمز|کد\s*ورود)/i.test(v))return {state:'invalid',text:'نیازی به رمز عبور یا کد ورود تلگرام نیست؛ فقط لینک کانال یا گروه را وارد کنید.'};
 if(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/(?:\+|joinchat\/)[A-Za-z0-9_-]{6,}/i.test(v)){
  return {state:'valid',kind:'private',text:'لینک دعوت خصوصی شناسایی شد؛ بررسی نهایی دسترسی و ظرفیت مقصد پیش از تحویل توسط مدیریت انجام می‌شود.'};
 }
 if(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/[A-Za-z0-9_]{4,64}\/?$/i.test(v)){
  return {state:'valid',kind:'public',text:'لینک عمومی تلگرام معتبر است؛ بررسی لحظه‌ای سطح تلگرام به API متصل نیست و شرایط مقصد پیش از تحویل تأیید می‌شود.'};
 }
 if(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/[A-Za-z0-9_+/=-]+/i.test(v)){
  return {state:'valid',kind:'link',text:'فرمت لینک تلگرام معتبر است؛ بررسی نهایی شرایط مقصد هنگام ثبت سفارش انجام می‌شود.'};
 }
 return {state:'invalid',text:'فرمت لینک معتبر نیست؛ لینک باید با t.me/ یا telegram.me/ شروع شود (مثال: https://t.me/yourchannel).'};
}
const NXF_BOOST_PLANS={
 guaranteed:{
  key:'guaranteed',
  title:'با جبران ریزش (تضمینی)',
  badge:'تضمینی ✓',
  desc:'در صورت کاهش بوست در مدت ضمانت، تا رسیدن به تعداد سفارش رایگان جبران می‌شود.',
  icon:'icons/boost/boost-guaranteed.webp',
  anim:'pulse',
  durations:[
   {key:'g_1_3',label:'1 تا 3 روز تضمینی',sub:'شروع سریع با ضمانت',unitPrice:4500,icon:'icons/boost/boost-dur-short.webp',anim:'sway'},
   {key:'g_14_30',label:'14 تا 30 روز تضمینی',sub:'محبوب‌ترین انتخاب',unitPrice:9900,icon:'icons/boost/boost-dur-med.webp',anim:'float',ribbon:'برگزیده الماس'},
   {key:'g_30_60',label:'30 تا 60 روز تضمینی',sub:'پایداری بلندمدت',unitPrice:16500,icon:'icons/boost/boost-dur-long.webp',anim:'launch'},
   {key:'g_60_90',label:'60 تا 90 روز تضمینی',sub:'حداکثر دوام و پوشش',unitPrice:24900,icon:'icons/boost/boost-dur-max.webp',anim:'shine',pill:'صرفه‌ی ممتاز'}
  ]
 },
 economy:{
  key:'economy',
  title:'بدون جبران ریزش (بدون تضمین)',
  badge:'اقتصادی',
  desc:'قیمت اقتصادی‌تر؛ پس از ثبت و تکمیل سفارش شامل جبران ریزش نمی‌شود.',
  icon:'icons/boost/boost-economy.webp',
  anim:'bolt',
  durations:[
   {key:'e_1',label:'1 روزه',sub:'مناسب رویداد و تست',unitPrice:1900,icon:'icons/boost/boost-dur-short.webp',anim:'sway'},
   {key:'e_7',label:'7 روزه',sub:'بازه کوتاه‌مدت به‌صرفه',unitPrice:3900,icon:'icons/boost/boost-dur-med.webp',anim:'float'},
   {key:'e_30',label:'30 روزه',sub:'اقتصادی یک‌ماهه',unitPrice:6900,icon:'icons/boost/boost-dur-long.webp',anim:'launch'}
  ]
 }
};
function r100FindBoostDur(durKey){
 for(const pk of Object.keys(NXF_BOOST_PLANS)){
  const plan=NXF_BOOST_PLANS[pk];
  const found=plan.durations.find(d=>d.key===durKey);
  if(found) return {plan,dur:found};
 }
 return {plan:NXF_BOOST_PLANS.guaranteed,dur:NXF_BOOST_PLANS.guaranteed.durations[1]};
}
function r100BoostDiscountPct(qty){
 const q=Math.floor(Number(qty)||0);
 if(q>=1000) return 10;
 if(q>=500) return 5;
 return 0;
}
function r100BoostLevelHint(qty){
 const q=Math.floor(Number(qty)||0);
 if(q>=50) return 'قابلیت‌های ویژه: استوری روزانه + شخصی‌سازی کامل ظاهر و تم کانال';
 if(q>=10) return 'قابلیت‌های قابل فعال‌سازی: ری‌اکشن سفارشی + پس‌زمینه و امضای کانال';
 if(q>=5) return 'قابلیت‌های قابل فعال‌سازی: ارسال استوری + رنگ اسم و کاور اختصاصی';
 if(q>=1) return 'شروع ارتقای سطح (Level) کانال یا گروه و نزدیک شدن به استوری';
 return '';
}
function r100BoostCalcTotal(unitPrice,qty){
 const q=Math.max(1,Math.min(20000,Math.floor(Number(qty)||1)));
 const disc=r100BoostDiscountPct(q);
 return Math.round(q*Number(unitPrice||0)*(1-disc/100));
}
function r100RenderBoost(svc,products){
 const list=Array.isArray(products)?products:[];
 const sel=r100PickSelected('boost',list);
 const pid=Number(sel?.id||list[0]?.id||8);
 const step=Math.max(1,Math.min(4,Number(state.boostStep||1)));
 const planKey=(state.boostPlanKey==='economy'||state.boostPlanKey==='guaranteed')?state.boostPlanKey:'guaranteed';
 const activePlan=NXF_BOOST_PLANS[planKey]||NXF_BOOST_PLANS.guaranteed;
 const {plan,dur}=r100FindBoostDur(state.boostDurKey||activePlan.durations[0].key);
 const rawQty=state.boostQtyDraft!==undefined?String(state.boostQtyDraft):'10';
 const qtyNum=Math.floor(Number(String(rawQty).replace(/[^\d]/g,''))||0);
 const qtyValid=qtyNum>=1&&qtyNum<=20000;
 const total=qtyValid?r100BoostCalcTotal(dur.unitPrice,qtyNum):0;
 const destType=state.boostTargetType==='group'?'group':'channel';
 const destLabel=destType==='group'?'گروه تلگرام':'کانال تلگرام';
 const linkVal=String(state.boostLinkDraft||'');
 const linkClean=linkVal.trim();
 const linkValid=/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]{3,}$/i.test(linkClean)||/^@[A-Za-z0-9_]{4,}$/.test(linkClean);

 const boltIcon=imagePath('icons/premium/prem-bolt.webp');
 const cartIcon=imagePath('icons/premium/prem-cart.webp');
 const shieldIcon=imagePath('icons/premium/prem-shield.webp');
 const qtyIcon=imagePath('icons/boost/boost-qty.webp');
 const chIcon=imagePath('icons/boost/boost-channel.webp');
 const grpIcon=imagePath('icons/boost/boost-group.webp');

 const stepperHtml=`<div class="nxf-bs-stepper is-four" role="tablist" aria-label="مراحل سفارش بوست">
  <button type="button" class="nxf-bs-st ${step===1?'is-active':(step>1?'is-done':'')}" data-action="boost-step-go" data-bstep="1"><b>1</b><span>طرح</span></button>
  <i class="nxf-bs-st-line ${step>1?'is-done':''}"></i>
  <button type="button" class="nxf-bs-st ${step===2?'is-active':(step>2?'is-done':'')}" data-action="boost-step-go" data-bstep="2"><b>2</b><span>مدت</span></button>
  <i class="nxf-bs-st-line ${step>2?'is-done':''}"></i>
  <button type="button" class="nxf-bs-st ${step===3?'is-active':(step>3?'is-done':'')}" data-action="boost-step-go" data-bstep="3"><b>3</b><span>تعداد</span></button>
  <i class="nxf-bs-st-line ${step>3?'is-done':''}"></i>
  <button type="button" class="nxf-bs-st ${step===4?'is-active':''}" data-action="boost-step-go" data-bstep="4"><b>4</b><span>خرید</span></button>
 </div>`;

 let bodyHtml='';
 if(step===1){
  const planCard=(p,isGuar)=>`<button type="button" class="nxf-bs-choice-card ${isGuar?'is-guar':'is-econ'} ${state.boostPlanKey===p.key?'is-selected':''}" data-action="boost-pick-plan" data-bplan="${p.key}">
   <span class="nxf-bs-badge ${isGuar?'is-guar':'is-econ'} nxf-bs-choice-badge">${escapeHtml(p.badge)}</span>
   <div class="nxf-bs-choice-ico"><img class="nxf-bs-anim-${p.anim}" src="${imagePath(p.icon)}" alt="${escapeHtml(p.title)}"></div>
   <h3>${escapeHtml(p.title)}</h3>
   <p>${escapeHtml(p.desc)}</p>
   <span class="nxf-bs-choice-cta">${formatNumber(p.durations.length)} گزینه مدت ←</span>
  </button>`;

  bodyHtml=`
   <div class="nxf-st-sec-note">
    <span>بوست تلگرام</span>
    <small>مرحله 1 از 4 · نوع طرح را انتخاب کنید</small>
   </div>
   <div class="nxf-bs-choice-stack">
    ${planCard(NXF_BOOST_PLANS.guaranteed,true)}
    ${planCard(NXF_BOOST_PLANS.economy,false)}
   </div>
  `;
 }else if(step===2){
  const isGuar=activePlan.key==='guaranteed';
  const durCards=activePlan.durations.map((d,idx)=>{
   const isSel=dur.key===d.key;
   const rib=d.ribbon?`<span class="nxf-px-ribbon">${d.ribbon}</span>`:'';
   const pl=d.pill?`<span class="nxf-px-flag-pill">${d.pill}</span>`:'';
   return `<button type="button" class="nxf-bs-dur-card ${isSel?'is-selected':''} ${isGuar?'is-guar':'is-econ'}" data-action="boost-pick-dur" data-bdur="${d.key}">
    ${rib}${pl}
    <div class="nxf-bs-dur-ico"><img class="nxf-bs-anim-${d.anim}" style="animation-delay:${-(idx*0.35).toFixed(2)}s" src="${imagePath(d.icon)}" alt=""></div>
    <strong>${escapeHtml(d.label)}</strong>
    <small>${escapeHtml(d.sub)}</small>
    <span class="nxf-bs-dur-price">هر بوست: <b>${formatNumber(d.unitPrice)}</b> تومان</span>
   </button>`;
  }).join('');

  bodyHtml=`
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <img class="nxf-bs-anim-${activePlan.anim}" src="${imagePath(activePlan.icon)}" alt="">
     <div>
      <small>مرحله 2 از 4 · انتخاب مدت زمان</small>
      <strong>${escapeHtml(activePlan.title)}</strong>
     </div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="boost-step-go" data-bstep="1">تغییر طرح</button>
   </div>
   <div class="nxf-bs-dur-grid nxf-bs-dur-stage">${durCards}</div>
  `;
 }else if(step===3){
  const quickQtys=[10,50,100,500,1000,5000];
  bodyHtml=`
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <img class="nxf-bs-anim-${dur.anim}" src="${imagePath(dur.icon)}" alt="">
     <div>
      <small>${escapeHtml(plan.title)}</small>
      <strong>${escapeHtml(dur.label)}</strong>
     </div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="boost-step-go" data-bstep="2">تغییر مدت</button>
   </div>

   <section class="nxf-bs-qty-card" aria-label="انتخاب تعداد بوست">
    <div class="nxf-bs-qty-head">
     <div class="nxf-bs-qty-ico"><img class="nxf-bs-anim-float" src="${qtyIcon}" alt="تعداد بوست"></div>
     <div>
      <h3>تعداد بوست مورد نیاز</h3>
      <small>حداقل 1 و حداکثر 20,000 بوست</small>
     </div>
    </div>

    <label class="nxf-bs-pill-field" for="nxf-bs-qty-inp">
     <span class="nxf-bs-unit-pill">بوست</span>
     <input id="nxf-bs-qty-inp" type="number" inputmode="numeric" min="1" max="20000" step="1" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(rawQty)}" placeholder="عدد وارد کنید" autocomplete="off">
    </label>

    <div class="nxf-bs-quick-qtys" role="group" aria-label="مقادیر پیشنهادی بوست">
     ${quickQtys.map(q=>`<button type="button" class="nxf-bs-qchip ${qtyNum===q?'is-active':''}" data-action="boost-set-qty" data-bqty="${q}">${formatNumber(q)}</button>`).join('')}
    </div>

    <div class="nxf-bs-ideas-box" aria-label="پیشنهادهای هوشمند هدف بوست">
     <div class="nxf-bs-ideas-head">پیشنهاد سریع بر اساس هدف شما:</div>
     <div class="nxf-bs-ideas-row">
      <button type="button" class="nxf-bs-idea-pill" data-action="boost-set-qty" data-bqty="10"><b>استوری سریع</b><small>10 بوست</small></button>
      <button type="button" class="nxf-bs-idea-pill" data-action="boost-set-qty" data-bqty="50"><b>رنگ و استایل</b><small>50 بوست</small></button>
      <button type="button" class="nxf-bs-idea-pill" data-action="boost-set-qty" data-bqty="200"><b>ارتقای حرفه‌ای</b><small>200 بوست</small></button>
     </div>
    </div>

    <div class="nxf-bs-tier-chips" aria-label="تخفیف پلکانی حجمی">
     <span class="nxf-bs-tchip ${qtyNum>=500&&qtyNum<1000?'is-on':''}">500+ بوست: 5% تخفیف</span>
     <span class="nxf-bs-tchip ${qtyNum>=1000?'is-on':''}">1,000+ بوست: 10% تخفیف</span>
    </div>
    <div class="nxf-bs-lvl-hint" id="nxf-bs-lvl-hint">${qtyValid?`✨ ${r100BoostLevelHint(qtyNum)}`:''}</div>

    <div class="nxf-bs-live-sum" id="nxf-bs-live-sum">
     ${qtyValid
      ?`<span>مجموع (${formatNumber(qtyNum)} × ${formatNumber(dur.unitPrice)} تومان)</span><strong>${formatNumber(total)} تومان</strong>`
      :`<span class="is-err">لطفاً عددی بین 1 تا 20,000 وارد کنید</span><strong>—</strong>`}
    </div>

    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-bs-next-btn" data-action="boost-go-step4" ${qtyValid?'':'disabled'}>
     <span>ادامه و وارد کردن لینک</span>
     <span class="nxf-bs-arrow">←</span>
    </button>
   </section>
  `;
 }else{
  bodyHtml=`
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <img class="nxf-bs-anim-${dur.anim}" src="${imagePath(dur.icon)}" alt="">
     <div>
      <small>${escapeHtml(plan.title)} · ${formatNumber(qtyNum)} بوست</small>
      <strong>${escapeHtml(dur.label)}</strong>
     </div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="boost-step-go" data-bstep="3">ویرایش تعداد</button>
   </div>

   <section class="nxf-bs-link-card" aria-label="لینک مقصد و نهایی‌سازی">
    <div class="nxf-bs-dest-grid" role="tablist" aria-label="انتخاب کانال یا گروه">
     <button type="button" class="nxf-bs-dest-card ${destType==='channel'?'is-active':''}" data-action="boost-target-type" data-dest="channel">
      <img class="nxf-bs-anim-sway" src="${chIcon}" alt="کانال تلگرام">
      <span>کانال تلگرام</span>
     </button>
     <button type="button" class="nxf-bs-dest-card ${destType==='group'?'is-active':''}" data-action="boost-target-type" data-dest="group">
      <img class="nxf-bs-anim-float" src="${grpIcon}" alt="گروه تلگرام">
      <span>گروه تلگرام</span>
     </button>
    </div>

    <div class="nxf-bs-field-label">لینک ${destLabel} را وارد کنید:</div>
    <label class="nxf-bs-pill-field is-link" for="nxf-bs-link-inp">
     <span class="nxf-bs-link-ico" aria-hidden="true">🔗</span>
     <input id="nxf-bs-link-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(linkVal)}" placeholder="https://t.me/yourchannel یا @id" autocomplete="off" spellcheck="false">
    </label>
    <div class="nxf-bs-link-hint ${linkClean?(linkValid?'is-ok':'is-err'):''}" id="nxf-bs-link-hint">
     ${linkClean?(linkValid?'✓ لینک مقصد معتبر است':'لینک باید با t.me/ یا @ شروع شود'):'کانال یا گروه باید عمومی باشد یا لینک دعوت معتبر داشته باشد.'}
    </div>

    <div class="nxf-bs-summary" aria-label="خلاصه سفارش بوست">
     <div class="nxf-bs-sum-head">خلاصه سفارش بوست</div>
     <div class="nxf-bs-sum-row"><span>نوع طرح</span><strong>${escapeHtml(plan.title)}</strong></div>
     <div class="nxf-bs-sum-row"><span>مدت زمان</span><strong>${escapeHtml(dur.label)}</strong></div>
     <div class="nxf-bs-sum-row"><span>تعداد بوست</span><strong>${formatNumber(qtyNum)} بوست</strong></div>
     <div class="nxf-bs-sum-row"><span>مقصد</span><strong>${destLabel}</strong></div>
     <div class="nxf-bs-sum-row is-total"><span>مبلغ نهایی</span><strong>${formatNumber(total)} تومان</strong></div>
     <div class="nxf-bs-remind-note">🔔 یادآوری خودکار تمدید پیش از پایان مدت بوست برای شما فعال می‌شود.</div>
    </div>

    <div class="nxf-px-actions nxf-bs-final-actions">
     <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="boost-final-quick" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
      <span>خرید سریع</span>
     </button>
     <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="boost-final-cart" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
      <span>افزودن به سبد خرید</span>
     </button>
    </div>
   </section>
  `;
 }

 return `<section class="nxf-px-page nxf-bs-page" dir="rtl" aria-label="بوست تلگرام">
  <div class="nxf-px-top-row">
   <button type="button" class="nxf-px-back" data-action="close-service" aria-label="بازگشت">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg>
    <span>بازگشت</span>
   </button>
  </div>
  ${stepperHtml}
  ${bodyHtml}
  <section class="nxf-px-guarantee" aria-label="ضمانت تحویل سفارش">
   <div class="nxf-px-g-ico"><img class="nxf-px-anim-shield" src="${shieldIcon}" alt="" aria-hidden="true"></div>
   <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
  </section>
 </section>`;
}
function r100ValidateMemberLink(raw){
 const s=String(raw||'').trim();
 if(!s)return {ok:false,kind:'',normalized:'',error:'لینک کانال یا گروه تلگرام را وارد کنید.'};
 if(/^(?:password|code|otp|رمز)/i.test(s))return {ok:false,kind:'invalid',normalized:'',error:'نیازی به رمز یا کد ورود نیست؛ فقط لینک کانال یا گروه را وارد کنید.'};
 if(/^@[A-Za-z0-9_]{4,32}$/.test(s)){
  return {ok:true,kind:'public',normalized:'https://t.me/'+s.slice(1),error:''};
 }
 const pub=s.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]{4,32})\/?$/i);
 if(pub&&!['joinchat','addlist'].includes(pub[1].toLowerCase())){
  return {ok:true,kind:'public',normalized:'https://t.me/'+pub[1],error:''};
 }
 const priv=s.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/(?:\+|joinchat\/)([A-Za-z0-9_-]{8,48})\/?$/i);
 if(priv){
  return {ok:true,kind:'private',normalized:'https://t.me/+'+priv[1],error:''};
 }
 return {ok:false,kind:'invalid',normalized:'',error:'فرمت لینک معتبر نیست؛ مثال: https://t.me/channel یا @username'};
}
function r100SyncMembersLinkDom(){
 const wrap=document.querySelector('.nxf-nxs-wrap');
 if(!wrap)return;
 const inp=wrap.querySelector('[data-members-url]');
 const msg=wrap.querySelector('#nxf-nxs-link-msg');
 const lv=r100ValidateMemberLink(state.membersTargetUrl);
 if(inp)inp.classList.toggle('has-error',Boolean(state.membersTargetUrl&&!lv.ok));
 if(msg){
  if(!state.membersTargetUrl){msg.textContent='لینک عمومی (@username یا t.me/name) یا لینک دعوت خصوصی (t.me/+...) وارد کنید.';msg.style.color='var(--nxf-muted,#77727C)';}
  else if(!lv.ok){msg.textContent=lv.error;msg.style.color='var(--nxf-error,#C74848)';}
  else{msg.textContent=lv.kind==='private'?'لینک دعوت خصوصی تشخیص داده شد ✓':'لینک عمومی معتبر تشخیص داده شد ✓';msg.style.color='var(--nxf-success,#38846A)';}
 }
}
function r100MatchMemberService(prod,svcKey){
 const hay=(String(prod?.name||'')+' '+String(prod?.description||'')+' '+String(prod?.service_type||'')).toLowerCase();
 const def=r100MemberServiceDefs.find(d=>d.key===svcKey);
 if(!def)return false;
 const matchedSpecific=r100MemberServiceDefs.some(d=>d.key!=='real'&&d.match.some(kw=>hay.includes(kw)));
 if(svcKey==='real')return !matchedSpecific||def.match.some(kw=>hay.includes(kw));
 return def.match.some(kw=>hay.includes(kw));
}
function nxfCleanDigits(val){
 return String(val||'')
  .replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
  .replace(/[^\d]/g,'');
}
const NXF_MEMBERS_TERMS_NOTE='این سرویس‌ها تا زمانی که توسط تلگرام شناسایی نشوند، بدون ریزش باقی می‌مانند. از آنجا که تلگرام همواره در حال به‌روزرسانی الگوریتم‌های خود است، مدت زمان دقیق شناسایی قابل پیش‌بینی نیست؛ بنابراین ممکن است یک سرویس 1 ماه، 6 ماه یا حتی بیشتر بدون ریزش باقی بماند.';
const NXF_MEMBERS_PLANS=[
 {
  key:'guaranteed',
  title:'ممبر با جبران ریزش (تضمینی)',
  duration:'ضمانت 3 ماهه (90 روز)',
  sub:'ماندگاری بالا با گارانتی جبران ریزش رایگان',
  badge:'برگزیده الماس',
  ribbon:'برگزیده الماس',
  unitPrice:180,
  min:100,
  max:100000,
  icon:'icons/members/mem-guaranteed.webp',
  anim:'pulse',
  isGuar:true
 },
 {
  key:'vip',
  title:'ممبر واقعی و پرمیوم (VIP)',
  duration:'پوشش 1 تا 6 ماهه · کیفیت ممتاز',
  sub:'اعضای واقعی و باکیفیت با بیشترین اعتبار کانال',
  badge:'صرفه‌ی ممتاز',
  pill:'صرفه‌ی ممتاز',
  unitPrice:420,
  min:100,
  max:100000,
  icon:'icons/members/mem-vip.webp',
  anim:'shine',
  isGuar:true
 },
 {
  key:'speed',
  title:'ممبر سرعت بالا (استارت آنی)',
  duration:'تکمیل فوری · حدود 1 تا 3 ماهه',
  sub:'تکمیل سریع مناسب کمپین‌ها و رشد فوری',
  badge:'سریع ⚡',
  unitPrice:125,
  min:100,
  max:100000,
  icon:'icons/members/mem-speed.webp',
  anim:'launch',
  isGuar:false
 },
 {
  key:'economy',
  title:'ممبر اقتصادی (بدون تضمین)',
  duration:'اقتصادی · بدون ضمانت زمانی',
  sub:'کمترین هزینه؛ پس از تکمیل شامل جبران ریزش نمی‌شود',
  badge:'اقتصادی',
  unitPrice:75,
  min:100,
  max:100000,
  icon:'icons/members/mem-economy.webp',
  anim:'float',
  isGuar:false
 }
];
function r100FindMemPlan(k){
 return NXF_MEMBERS_PLANS.find(p=>p.key===k)||NXF_MEMBERS_PLANS[0];
}
function r100MemCalcTotal(unitPrice,qty){
 const q=Math.max(100,Math.min(100000,Math.floor(Number(qty)||100)));
 return Math.round(q*Number(unitPrice||0));
}
function r100OpenMemTermsModal(planKey){
 const old=document.getElementById('nxf-mem-terms-root');
 if(old) old.remove();
 const p=r100FindMemPlan(planKey);
 const root=document.createElement('div');
 root.id='nxf-mem-terms-root';
 root.className='nxf-px-sheet-backdrop is-open';
 root.innerHTML=`<div class="nxf-px-sheet nxf-mem-terms-sheet" role="dialog" aria-modal="true" aria-label="توضیحات کامل و شرایط">
  <span class="nxf-px-sheet-handle" aria-hidden="true"></span>
  <div class="nxf-px-sheet-head">
   <div class="nxf-px-sheet-prod">
    <div class="nxf-px-sheet-ico"><img src="${imagePath(p.icon)}" alt=""></div>
    <div>
     <span class="nxf-px-sheet-kicker">توضیحات کامل و شرایط</span>
     <h3>${escapeHtml(p.title)}</h3>
    </div>
   </div>
   <button type="button" class="nxf-px-sheet-close" data-action="mem-terms-close" aria-label="بستن">×</button>
  </div>
  <div class="nxf-mem-terms-body">
   <div class="nxf-mem-terms-pills">
    <span>⏱ ${escapeHtml(p.duration)}</span>
    <span>حداقل 100 · حداکثر 100,000</span>
   </div>
   <p class="nxf-mem-terms-main">${NXF_MEMBERS_TERMS_NOTE}</p>
   <ul class="nxf-mem-terms-list">
    <li>مدت و پوشش این سرویس: <strong>${escapeHtml(p.duration)}</strong></li>
    <li>محدوده مجاز ثبت سفارش: حداقل <strong>100</strong> و حداکثر <strong>100,000</strong> ممبر.</li>
    <li>کانال یا گروه مقصد باید تا پایان تکمیل سفارش <strong>عمومی</strong> بماند و آیدی آن تغییر نکند.</li>
    <li>${p.isGuar?'این سرویس شامل پشتیبانی و بررسی جبران ریزش مطابق شرایط طرح انتخابی است.':'این سرویس اقتصادی بوده و پس از تکمیل سفارش شامل جبران ریزش نمی‌شود.'}</li>
   </ul>
   <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-mem-terms-ok" data-action="mem-terms-close">متوجه شدم</button>
  </div>
 </div>`;
 root.addEventListener('click',ev=>{if(ev.target===root||ev.target.closest('[data-action="mem-terms-close"]'))root.remove();});
 document.body.appendChild(root);
 try{root.style.opacity='1';root.style.pointerEvents='auto';const sh=root.querySelector('.nxf-px-sheet');if(sh){sh.style.transform='translateY(0)';sh.style.opacity='1';}}catch(_){}
}
window.r100OpenMemTermsModal=r100OpenMemTermsModal;
function r100RenderMembers(svc,products){
 const list=Array.isArray(products)?products:[];
 const pid=Number(list[0]?.id||9);
 const step=Number(state.memStep||1);
 const plan=r100FindMemPlan(state.memPlanKey||'guaranteed');
 const rawQty=state.memQtyDraft!==undefined?String(state.memQtyDraft):'500';
 const qtyNum=Math.floor(Number(String(rawQty).replace(/[^\d]/g,''))||0);
 const qtyValid=qtyNum>=plan.min&&qtyNum<=plan.max;
 const total=qtyValid?r100MemCalcTotal(plan.unitPrice,qtyNum):0;
 const destType=state.memDestType==='group'?'group':'channel';
 const destLabel=destType==='group'?'گروه تلگرام':'کانال تلگرام';
 const linkVal=String(state.memLinkDraft||'');
 const linkClean=linkVal.trim();
 const linkValid=/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+/\-]{3,}$/i.test(linkClean)||/^@[A-Za-z0-9_]{4,}$/.test(linkClean);

 const heroIcon=imagePath('icons/members/mem-hero.webp');
 const qtyIcon=imagePath('icons/members/mem-qty.webp');
 const infoIcon=imagePath('icons/members/mem-info.webp');
 const chIcon=imagePath('icons/members/mem-channel.webp');
 const grpIcon=imagePath('icons/members/mem-group.webp');
 const boltIcon=imagePath('icons/premium/prem-bolt.webp');
 const cartIcon=imagePath('icons/premium/prem-cart.webp');
 const shieldIcon=imagePath('icons/premium/prem-shield.webp');

 const stepperHtml=`<div class="nxf-bs-stepper" role="tablist" aria-label="مراحل سفارش ممبر">
  <button type="button" class="nxf-bs-st ${step===1?'is-active':(step>1?'is-done':'')}" data-action="mem-step-go" data-mstep="1"><b>1</b><span>نوع ممبر</span></button>
  <i class="nxf-bs-st-line ${step>1?'is-done':''}"></i>
  <button type="button" class="nxf-bs-st ${step===2?'is-active':(step>2?'is-done':'')}" data-action="mem-step-go" data-mstep="2"><b>2</b><span>تعداد</span></button>
  <i class="nxf-bs-st-line ${step>2?'is-done':''}"></i>
  <button type="button" class="nxf-bs-st ${step===3?'is-active':''}" data-action="mem-step-go" data-mstep="3"><b>3</b><span>لینک و خرید</span></button>
 </div>`;

 let bodyHtml='';
 if(step===1){
  const cards=NXF_MEMBERS_PLANS.map((p,idx)=>{
   const isSel=plan.key===p.key;
   const rib=p.ribbon?`<span class="nxf-px-ribbon">${p.ribbon}</span>`:'';
   const pl=p.pill?`<span class="nxf-px-flag-pill">${p.pill}</span>`:'';
   const per1k=Math.round(p.unitPrice*1000);
   return `<article class="nxf-bs-dur-card nxf-mem-plan-card ${isSel?'is-selected':''} ${p.isGuar?'is-guar':'is-econ'}">
    ${rib}${pl}
    <button type="button" class="nxf-mem-card-tap" data-action="mem-pick-plan" data-mplan="${p.key}">
     <div class="nxf-bs-dur-ico nxf-mem-ico"><img class="nxf-bs-anim-${p.anim}" style="animation-delay:${-(idx*0.35).toFixed(2)}s" src="${imagePath(p.icon)}" alt="${escapeHtml(p.title)}"></div>
     <strong>${escapeHtml(p.title)}</strong>
     <span class="nxf-mem-dur-pill">⏱ ${escapeHtml(p.duration)}</span>
     <small class="nxf-mem-limit-txt">حداقل 100 · حداکثر 100,000</small>
     <span class="nxf-bs-dur-price">هر 1,000 ممبر: <b>${formatNumber(per1k)}</b> تومان</span>
    </button>
    <button type="button" class="nxf-mem-terms-btn" data-action="mem-open-terms" data-mplan="${p.key}">مشاهده توضیحات کامل و شرایط</button>
   </article>`;
  }).join('');

  bodyHtml=`
   <section class="nxf-mem-hero" aria-label="ممبر تلگرام">
    <div class="nxf-mem-hero-ico"><img class="nxf-bs-anim-float" src="${heroIcon}" alt="ممبر تلگرام"></div>
    <div>
     <h2>ممبر تلگرام</h2>
     <p>افزایش واقعی و هدفمند اعضای کانال و گروه با تحویل منظم و نرخ شفاف.</p>
    </div>
   </section>
   <div class="nxf-st-sec-note">
    <span>انتخاب نوع ممبر</span>
    <small>4 سرویس فعال · نرخ هر 1,000 نفر</small>
   </div>
   <div class="nxf-bs-dur-grid nxf-mem-grid">${cards}</div>
   <div class="nxf-mem-info-strip">
    <img class="nxf-bs-anim-pulse" src="${infoIcon}" alt="">
    <span>سفارش‌ها با حداقل 100 و حداکثر 100,000 ممبر ثبت می‌شوند. نرخ‌های نمایشی نمونه پیش‌نمایش هستند.</span>
   </div>
  `;
 }else if(step===2){
  const quickQtys=[100,500,1000,5000,10000,50000];
  bodyHtml=`
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <img class="nxf-bs-anim-${plan.anim}" src="${imagePath(plan.icon)}" alt="">
     <div>
      <small>${escapeHtml(plan.duration)}</small>
      <strong>${escapeHtml(plan.title)}</strong>
     </div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="mem-step-go" data-mstep="1">تغییر طرح</button>
   </div>

   <section class="nxf-bs-qty-card" aria-label="انتخاب تعداد ممبر">
    <div class="nxf-bs-qty-head">
     <div class="nxf-bs-qty-ico"><img class="nxf-bs-anim-float" src="${qtyIcon}" alt="تعداد ممبر"></div>
     <div>
      <h3>تعداد ممبر مورد نیاز</h3>
      <small>حداقل ${formatNumber(plan.min)} و حداکثر ${formatNumber(plan.max)} نفر · ${escapeHtml(plan.duration)}</small>
     </div>
    </div>

    <label class="nxf-bs-pill-field" for="nxf-mem-qty-inp">
     <span class="nxf-bs-unit-pill">ممبر</span>
     <input id="nxf-mem-qty-inp" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" min="${plan.min}" max="${plan.max}" step="50" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(rawQty)}" placeholder="عدد وارد کنید" autocomplete="off">
    </label>

    <div class="nxf-bs-quick-qtys" role="group" aria-label="مقادیر پیشنهادی ممبر">
     ${quickQtys.map(q=>`<button type="button" class="nxf-bs-qchip ${qtyNum===q?'is-active':''}" data-action="mem-set-qty" data-mqty="${q}">${formatNumber(q)}</button>`).join('')}
    </div>

    <div class="nxf-bs-live-sum" id="nxf-mem-live-sum">
     ${qtyValid
      ?`<span>مجموع (${formatNumber(qtyNum)} ممبر)</span><strong>${formatNumber(total)} تومان</strong>`
      :`<span class="is-err">لطفاً عددی بین ${formatNumber(plan.min)} تا ${formatNumber(plan.max)} وارد کنید</span><strong>—</strong>`}
    </div>

    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-bs-next-btn" data-action="mem-go-step3" ${qtyValid?'':'disabled'}>
     <span>ادامه و وارد کردن لینک</span>
     <span class="nxf-bs-arrow">←</span>
    </button>
   </section>
  `;
 }else{
  bodyHtml=`
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <img class="nxf-bs-anim-${plan.anim}" src="${imagePath(plan.icon)}" alt="">
     <div>
      <small>${formatNumber(qtyNum)} ممبر</small>
      <strong>${escapeHtml(plan.title)}</strong>
     </div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="mem-step-go" data-mstep="2">ویرایش</button>
   </div>

   <section class="nxf-bs-link-card" aria-label="لینک مقصد و نهایی‌سازی ممبر">
    <div class="nxf-bs-dest-grid" role="tablist" aria-label="انتخاب کانال یا گروه">
     <button type="button" class="nxf-bs-dest-card ${destType==='channel'?'is-active':''}" data-action="mem-dest-type" data-mdest="channel">
      <img class="nxf-bs-anim-sway" src="${chIcon}" alt="کانال تلگرام">
      <span>کانال تلگرام</span>
     </button>
     <button type="button" class="nxf-bs-dest-card ${destType==='group'?'is-active':''}" data-action="mem-dest-type" data-mdest="group">
      <img class="nxf-bs-anim-float" src="${grpIcon}" alt="گروه تلگرام">
      <span>گروه تلگرام</span>
     </button>
    </div>

    <div class="nxf-bs-field-label">لینک ${destLabel} را وارد کنید:</div>
    <label class="nxf-bs-pill-field is-link" for="nxf-mem-link-inp">
     <span class="nxf-bs-link-ico" aria-hidden="true">🔗</span>
     <input id="nxf-mem-link-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(linkVal)}" placeholder="https://t.me/yourchannel یا @id" autocomplete="off" spellcheck="false">
    </label>
    <div class="nxf-bs-link-hint ${linkClean?(linkValid?'is-ok':'is-err'):''}" id="nxf-mem-link-hint">
     ${linkClean?(linkValid?'✓ لینک مقصد معتبر است':'لینک باید با t.me/ یا @ شروع شود'):'کانال یا گروه باید عمومی باشد تا ارسال بدون خطا انجام شود.'}
    </div>

    <div class="nxf-mem-info-strip is-compact">
     <img src="${infoIcon}" alt="">
     <span>تا پایان تکمیل سفارش، آیدی یا وضعیت عمومی مقصد را تغییر ندهید.</span>
    </div>

    <div class="nxf-bs-summary" aria-label="خلاصه سفارش ممبر">
     <div class="nxf-bs-sum-head">خلاصه سفارش ممبر</div>
     <div class="nxf-bs-sum-row"><span>نوع طرح</span><strong>${escapeHtml(plan.title)}</strong></div>
     <div class="nxf-bs-sum-row"><span>مدت / پوشش</span><strong>${escapeHtml(plan.duration)}</strong></div>
     <div class="nxf-bs-sum-row"><span>تعداد ممبر</span><strong>${formatNumber(qtyNum)} نفر</strong></div>
     <div class="nxf-bs-sum-row"><span>مقصد</span><strong>${destLabel}</strong></div>
     <div class="nxf-bs-sum-row is-total"><span>مبلغ نهایی</span><strong>${formatNumber(total)} تومان</strong></div>
    </div>

    <div class="nxf-px-actions nxf-bs-final-actions">
     <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="mem-final-quick" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
      <span>خرید سریع</span>
     </button>
     <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="mem-final-cart" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
      <span>افزودن به سبد خرید</span>
     </button>
    </div>
   </section>
  `;
 }

 return `<section class="nxf-px-page nxf-bs-page nxf-mem-page" dir="rtl" aria-label="ممبر تلگرام">
  <div class="nxf-px-top-row">
   <button type="button" class="nxf-px-back" data-action="close-service" aria-label="بازگشت">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg>
    <span>بازگشت</span>
   </button>
  </div>
  ${stepperHtml}
  ${bodyHtml}
  <section class="nxf-px-guarantee" aria-label="ضمانت تحویل سفارش">
   <div class="nxf-px-g-ico"><img class="nxf-px-anim-shield" src="${shieldIcon}" alt="" aria-hidden="true"></div>
   <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
  </section>
 </section>`;
}
function r100ValidateRxPostUrl(raw,destType){
 const s=String(raw||'').trim();
 if(!s)return {ok:false,kind:'',postId:'',err:'لینک پست تلگرام را وارد کنید.'};
 if(/^\s*(password|code|otp)/i.test(s))return {ok:false,kind:'',postId:'',err:'نیازی به رمز یا کد ورود نیست؛ فقط لینک پست را وارد کنید.'};
 const pub=s.match(/^https?:\/\/(?:t\.me|telegram\.me)\/([A-Za-z0-9_]{4,32})\/([0-9]{1,10})(?:\?.*)?$/i);
 if(pub)return {ok:true,kind:'public',channel:pub[1],postId:pub[2],err:''};
 const priv=s.match(/^https?:\/\/(?:t\.me|telegram\.me)\/c\/([0-9]{5,18})\/([0-9]{1,10})(?:\?.*)?$/i);
 if(priv)return {ok:true,kind:'private',channel:'c/'+priv[1],postId:priv[2],err:''};
 const onlyChan=s.match(/^https?:\/\/(?:t\.me|telegram\.me)\/(?:\+|[A-Za-z0-9_]{4,32})\/?$/i);
 if(onlyChan)return {ok:false,kind:'',postId:'',err:`لینک ${destType==='group'?'گروه':'کانال'} باید شامل شماره پست باشد (مثلاً /123).`};
 return {ok:false,kind:'',postId:'',err:'فرمت لینک معتبر نیست. نمونه صحیح: https://t.me/channel/123'};
}
function r100SyncRxValidationDom(){
 const wrap=document.querySelector('.nxf-rx-wrap');
 if(!wrap)return;
 const v=r100ValidateRxPostUrl(state.rxPostUrl,state.rxDestType);
 const inp=wrap.querySelector('[data-rx-post-url]');
 const errEl=wrap.querySelector('#nxf-rx-url-err');
 const kindEl=wrap.querySelector('#nxf-rx-url-kind');
 if(inp)inp.classList.toggle('has-error',!!(state.rxPostUrl&&!v.ok));
 if(errEl)errEl.textContent=state.rxPostUrl&&!v.ok?v.err:'';
 if(kindEl)kindEl.textContent=v.ok?(v.kind==='private'?`لینک خصوصی · پست #${v.postId}`:`لینک عمومی · پست #${v.postId}`):'—';
}
function r100ScheduleRxQuote(pid,qty){
 if(state.rxQuoteTimer){clearTimeout(state.rxQuoteTimer);state.rxQuoteTimer=null;}
 const numQty=Number(r100NormalizeDigits(qty));
 if(!pid||!Number.isInteger(numQty)||numQty<=0){
  state.rxQuote={loading:false,data:null,error:'',pid:pid||0,qty:0,token:(state.rxQuote?.token||0)+1};
  return;
 }
 const token=(state.rxQuote?.token||0)+1;
 state.rxQuote={loading:true,data:null,error:'',pid,qty:numQty,token};
 state.rxQuoteTimer=setTimeout(async ()=>{
  try{
   const res=await api('/api/miniapp/reactions/quote',{method:'POST',body:{product_id:pid,quantity:numQty,destination_type:state.rxDestType||'channel',target_url:state.rxPostUrl||''}});
   if(state.rxQuote.token!==token)return;
   state.rxQuote={loading:false,data:res,error:'',pid,qty:numQty,token};
  }catch(e){
   if(state.rxQuote.token!==token)return;
   state.rxQuote={loading:false,data:null,error:e.message||'محاسبه قیمت سرور انجام نشد.',pid,qty:numQty,token};
  }
  if(state.page==='store'&&state.category==='reactions')renderStore();
 },220);
}
const NXF_RX_PRESETS={
 normal:['❤️','🔥','👍','🎉','🤩','🥰','👏','😁','🤔','🤯','😱','😢','🤬','👎','💯','🤝','🫡','👀','💋','⚡','🏆','💎','🕊️','🌭','🍌','🍓','🍾','😈','🤡','🗿'],
 premium:['👑','💎','🚀','🔥','❤️‍🔥','🤩','✨','💯','🦄','🥂','🌟','🏆','💫','🎭','🫡','🫶','😎','🦋','⚡','🎯'],
 star:['⭐','🌟','✨','💫','🏆','👑','💎','🔥','❤️']
};
const NXF_RX_TIERS={
 normal:{key:'normal',title:'ری‌اکشن عادی',short:'عادی',badge:'سریع',unitPrice:35,minQty:10,maxQty:100000,desc:'واکنش‌های کلاسیک و رسمی تلگرام برای پست‌های کانال و گروه',icon:'icons/reference/home-reactions.webp',quick:[50,100,500,1000,5000]},
 premium:{key:'premium',title:'ری‌اکشن پرمیوم',short:'پرمیوم',badge:'ویژه ✨',unitPrice:180,minQty:10,maxQty:100000,desc:'واکنش‌های انحصاری و ایموجی‌های پرمیوم با جلوه متمایز',icon:'icons/reference/home-premium.webp',quick:[25,50,100,500,1000]},
 star:{key:'star',title:'ری‌اکشن استارزی',short:'استارزی',badge:'ستاره‌دار ⭐',unitPrice:1850,minQty:1,maxQty:50000,desc:'واکنش رسمی ستاره‌دار (Telegram Stars) برای حمایت مستقیم از پست',icon:'icons/reference/home-stars.webp',quick:[1,5,10,25,50]}
};
function r100ParseRxLinks(raw){
 const parts=String(raw||'').split(/[\n,;\s]+/).map(x=>x.trim()).filter(Boolean);
 const valid=[];
 const seen=new Set();
 for(const p of parts){
  if(/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]+/i.test(p)){
   const norm=/^https?:\/\//i.test(p)?p:'https://'+p;
   if(!seen.has(norm)){seen.add(norm);valid.push(norm);}
  }
 }
 return valid;
}
const NXF_RX_NORMAL_48=[
 '❤️','👍','👎','🔥','🥰','👏','😁','🤔','🤯','😱','🤬','😢',
 '🎉','🤩','🤮','💩','🙏','👌','🕊','🤡','🥱','🥴','😍','🐳',
 '❤️‍🔥','🌚','🌭','💯','🤣','⚡','🍌','🏆','💔','🤨','😐','🍓',
 '🍾','💋','🖕','😈','😴','😭','🤓','👻','👨‍💻','👀','🎃','🙈'
];
const NXF_RX_META={
 normal:{key:'normal',label:'ری‌اکشن عادی',short:'عادی',sub:'48 ایموجی رسمی تلگرام',unit:120,minQty:100,icon:'icons/reactions/rx-normal.webp',anim:'pulse',palette:NXF_RX_NORMAL_48},
 premium:{key:'premium',label:'ری‌اکشن پرمیوم',short:'پرمیوم',sub:'ایموجی‌های ویژه و خاص',unit:290,minQty:100,icon:'icons/reactions/rx-premium.webp',anim:'shine',ribbon:'برگزیده الماس',palette:[]},
 star:{key:'star',label:'ری‌اکشن استارزی',short:'استارزی',sub:'حمایت رسمی با استارز',unit:2100,minQty:1,icon:'icons/reactions/rx-star.webp',anim:'float',pill:'ویژه',palette:['⭐']}
};
function r100RxSplitGraphemes(str){
 const s=String(str||'').trim();
 if(!s) return [];
 try{
  if(typeof Intl!=='undefined'&&Intl.Segmenter){
   const seg=new Intl.Segmenter('en',{granularity:'grapheme'});
   return Array.from(seg.segment(s),x=>x.segment).map(x=>x.trim()).filter(Boolean);
  }
 }catch(_){}
 return s.split(/\s+/).filter(Boolean);
}
function r100RxParseLinks(raw){
 const lines=String(raw||'').split(/[\n,\s]+/).map(x=>x.trim()).filter(Boolean);
 const valid=[];
 for(const ln of lines){
  if(/^(https?:\/\/)?(t\.me|telegram\.me)\/(c\/\d+|[A-Za-z0-9_]{4,})\/\d+/i.test(ln)){
   if(!valid.includes(ln)) valid.push(ln);
  }
 }
 return valid;
}
function r100RxCalcSummary(tierKey,qtyVal,linkRaw){
 const meta=NXF_RX_META[tierKey]||NXF_RX_META.normal;
 const minQ=Number(meta.minQty||1);
 const q=Math.floor(Number(String(qtyVal||'').replace(/[^\d]/g,''))||0);
 const qOk=q>=minQ;
 const links=r100RxParseLinks(linkRaw);
 const postCount=Math.max(1,links.length);
 const total=qOk?Math.round(q*meta.unit*postCount):0;
 return {meta,minQ,q,qOk,links,postCount,total};
}
const NXF_RX_PREMIUM_PICKER=['💎','👑','🚀','⚡','🔥','❤️‍🔥','✨','🌟','💯','🏆','🎯','🎉','💰','💸','🦁','🐺','🦅','🌹','🌸','🦋','🎭','🎶','🪐','💫','🔮','🧿','🛡️','⚔️','🤝','🫡','🤩','😎','🥳','🫶','💜','🖤','🤍','💛','💙','💚'];
const NXF_RX_MAX_MIX=10;
function r100RenderReactions(svc,products){
 const allList=Array.isArray(products)?products:[];
 const pid=Number(allList[0]?.id||10);
 const rxStep=Math.max(1,Math.min(3,Number(state.rxV3Step||1)));
 const tierKey=NXF_RX_META[state.rxV3Tier]?state.rxV3Tier:'normal';
 const meta=NXF_RX_META[tierKey];
 const minQ=Number(meta.minQty||1);
 const isMix=tierKey!=='star'&&state.rxV3Mode==='mix';
 if(tierKey==='star'){
  state.rxV3Emojis=['⭐'];
 }else if(tierKey==='normal'){
  if(!Array.isArray(state.rxV3Emojis)) state.rxV3Emojis=['❤️'];
  state.rxV3Emojis=state.rxV3Emojis.filter(e=>NXF_RX_NORMAL_48.includes(e)).slice(0,NXF_RX_MAX_MIX);
  if(!state.rxV3Emojis.length) state.rxV3Emojis=['❤️'];
 }else{
  if(!Array.isArray(state.rxV3Emojis)) state.rxV3Emojis=[];
  if(state.rxV3Emojis.length>NXF_RX_MAX_MIX) state.rxV3Emojis=state.rxV3Emojis.slice(0,NXF_RX_MAX_MIX);
 }
 const picked=state.rxV3Emojis;
 const rawQty=state.rxV3QtyDraft!==undefined?String(state.rxV3QtyDraft):String(minQ);
 const rawLink=String(state.rxV3LinkDraft||'');
 const sum=r100RxCalcSummary(tierKey,rawQty,rawLink);
 const customEmojiDraft=String(state.rxV3CustomEmoji||'');

 const rxDest=state.rxV3Dest==='group'?'group':'channel';
 const rxDestLabel=rxDest==='group'?'گروه تلگرام':'کانال تلگرام';
 const rxRuleText=rxDest==='group'
  ?(tierKey==='premium'
    ?'طبق قانون تلگرام: سوپرگروه باید امکان ری‌اکشن پرمیوم (فعال‌شده توسط ادمین / سطح بوست مجاز) را باز داشته باشد و لینک پیام معتبر باشد.'
    :'طبق قانون تلگرام: گروه باید عمومی (یا دارای لینک معتبر پیام) باشد و ارسال ری‌اکشن برای اعضا فعال باشد.')
  :(tierKey==='premium'
    ?'طبق قانون تلگرام: کانال باید عمومی باشد و ایموجی‌های پرمیوم مجاز روی تنظیمات کانال فعال باشند.'
    :'طبق قانون تلگرام: پست باید در کانال عمومی منتشر شده باشد و ری‌اکشن در تنظیمات کانال باز باشد.');
 const rxChIcon=imagePath('icons/boost/boost-channel.webp');
 const rxGrpIcon=imagePath('icons/boost/boost-group.webp');
 const boltIcon=imagePath('icons/premium/prem-bolt.webp');
 const cartIcon=imagePath('icons/premium/prem-cart.webp');
 const shieldIcon=imagePath('icons/premium/prem-shield.webp');
 const icoCustom=imagePath('icons/reactions/rx-custom.webp');
 const icoQty=imagePath('icons/reactions/rx-qty.webp');
 const icoLink=imagePath('icons/reactions/rx-link.webp');
 const icoStar=imagePath('icons/reactions/rx-star.webp');

 const tierCards=['normal','premium','star'].map((k,idx)=>{
  const m=NXF_RX_META[k];
  const active=tierKey===k;
  const rib=m.ribbon?`<span class="nxf-px-ribbon">${m.ribbon}</span>`:'';
  const pl=m.pill?`<span class="nxf-px-flag-pill">${m.pill}</span>`:'';
  return `<button type="button" class="nxf-rx3-tier ${active?'is-active':''} is-${k}" data-action="rx3-tier" data-rtier="${k}">
   ${rib}${pl}
   <div class="nxf-rx3-tier-ico"><img class="nxf-bs-anim-${m.anim}" style="animation-delay:${-(idx*0.35).toFixed(2)}s" src="${imagePath(m.icon)}" alt="${escapeHtml(m.label)}"></div>
   <strong>${escapeHtml(m.short)}</strong>
   <small>${escapeHtml(m.sub)}</small>
   <span class="nxf-rx3-tier-price">${formatNumber(m.unit)} تومان</span>
  </button>`;
 }).join('');

 let pickerBody='';
 if(tierKey==='star'){
  pickerBody=`
   <div class="nxf-rx4-star-only">
    <div class="nxf-rx4-star-ico"><img class="nxf-bs-anim-float" src="${icoStar}" alt="⭐"></div>
    <div class="nxf-rx4-star-text">
     <strong>⭐ ری‌اکشن استارزی</strong>
    </div>
   </div>
  `;
 }else if(tierKey==='normal'){
  const paletteHtml=NXF_RX_NORMAL_48.map(em=>{
   const isSel=picked.includes(em);
   return `<button type="button" class="nxf-rx3-em nxf-rx4-em ${isSel?'is-active':''}" data-action="rx3-emoji" data-emoji="${escapeHtml(em)}" aria-pressed="${isSel?'true':'false'}">${em}</button>`;
  }).join('');
  pickerBody=`
   <div class="nxf-rx4-mode-row" role="tablist">
    <button type="button" class="nxf-rx4-mode-btn ${!isMix?'is-active':''}" data-action="rx3-mode" data-rmode="single">تکی</button>
    <button type="button" class="nxf-rx4-mode-btn ${isMix?'is-active':''}" data-action="rx3-mode" data-rmode="mix">ترکیبی (${formatNumber(picked.length)}/${formatNumber(NXF_RX_MAX_MIX)})</button>
   </div>
   <div class="nxf-rx4-grid-48" aria-label="ایموجی‌های عادی">
    ${paletteHtml}
   </div>
  `;
 }else{
    const postLinkRaw=String(state.rxV3LinkDraft||'').trim();
  const postLinkValid=/^(https?:\/\/)?(t\.me|telegram\.me)\/(c\/\d+\/[\d]+|[A-Za-z0-9_+\/\-]+\/\d+)$/i.test(postLinkRaw)||/^@[A-Za-z0-9_]{4,}\/\d+$/i.test(postLinkRaw);
  const autoStatus=postLinkValid
   ?`<div class="nxf-rx-auto-state is-ready">
      <span class="nxf-rx-auto-ico" aria-hidden="true">✓</span>
      <div>
       <strong>آماده ثبت خودکار روی این پست</strong>
       <small>فقط ری‌اکشن‌های پرمیوم فعال و مجاز روی همین پست به‌صورت خودکار تشخیص داده و ثبت می‌شوند.</small>
      </div>
     </div>`
   :`<div class="nxf-rx-auto-state is-waiting">
      <span class="nxf-rx-auto-ico" aria-hidden="true">✦</span>
      <div>
       <strong>انتخاب خودکار بر اساس تنظیمات پست</strong>
       <small>نیازی به لینک ایموجی یا انتخاب دستی نیست؛ لینک پست را پایین وارد کنید تا فقط ری‌اکشن‌های مجاز آن اعمال شوند.</small>
      </div>
     </div>`;
  state.rxV3Emojis=['auto_eligible_from_post'];
  pickerBody=`
   <div class="nxf-rx-auto-card" aria-label="ثبت هوشمند ری‌اکشن پرمیوم">
    <div class="nxf-rx-auto-head">
     <strong>تشخیص هوشمند ری‌اکشن پرمیوم</strong>
     <span class="nxf-rx-auto-pill">${postLinkValid?'لینک پست تأیید شد':'خودکار'}</span>
    </div>
    ${autoStatus}
    <div class="nxf-rx-auto-chips">
     <span>بدون نیاز به لینک ایموجی</span>
     <span>بدون انتخاب دستی</span>
     <span>سازگار با تنظیمات پست</span>
    </div>
   </div>
  `;
 }
 const quickQtys=tierKey==='star'?[1,5,10,25,50,100]:[100,250,500,1000,2500,5000];

 return `<section class="nxf-px-page nxf-rx3-page" dir="rtl" aria-label="ری‌اکشن تلگرام">
  <div class="nxf-px-top-row">
   <button type="button" class="nxf-px-back" data-action="close-service" aria-label="بازگشت">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg>
    <span>بازگشت</span>
   </button>
  </div>

  <div class="nxf-bs-stepper nxf-rx-stepper" role="tablist" aria-label="مراحل سفارش ری‌اکشن">
   <button type="button" class="nxf-bs-st ${rxStep===1?'is-active':(rxStep>1?'is-done':'')}" data-action="rx3-step" data-rstep="1"><b>1</b><span>نوع و ایموجی</span></button>
   <i class="nxf-bs-st-line ${rxStep>1?'is-done':''}"></i>
   <button type="button" class="nxf-bs-st ${rxStep===2?'is-active':(rxStep>2?'is-done':'')}" data-action="rx3-step" data-rstep="2"><b>2</b><span>تعداد</span></button>
   <i class="nxf-bs-st-line ${rxStep>2?'is-done':''}"></i>
   <button type="button" class="nxf-bs-st ${rxStep===3?'is-active':''}" data-action="rx3-step" data-rstep="3"><b>3</b><span>لینک و خرید</span></button>
  </div>
  <div class="nxf-step-pane ${rxStep===1?'is-active':''}">
  <div class="nxf-st-sec-note">
   <span>ری‌اکشن تلگرام</span>
   <small>نوع واکنش را انتخاب کنید</small>
  </div>

  <div class="nxf-rx3-tier-grid" role="tablist" aria-label="نوع ری‌اکشن">
   ${tierCards}
  </div>

  ${tierKey!=='star'?`
  <section class="nxf-rx3-card nxf-rx-dest-card" aria-label="مقصد ری‌اکشن">
   <div class="nxf-rx-dest-head">
    <strong>مقصد ری‌اکشن</strong>
    <small>مطابق قانون رسمی تلگرام</small>
   </div>
   <div class="nxf-bs-dest-grid nxf-rx-dest-grid" role="tablist" aria-label="انتخاب کانال یا گروه">
    <button type="button" class="nxf-bs-dest-card nxf-rx-dcard ${rxDest==='channel'?'is-active':''}" data-action="rx3-dest" data-rdest="channel">
     <img class="nxf-bs-anim-sway" src="${rxChIcon}" alt="کانال تلگرام">
     <span>کانال تلگرام</span>
    </button>
    <button type="button" class="nxf-bs-dest-card nxf-rx-dcard ${rxDest==='group'?'is-active':''}" data-action="rx3-dest" data-rdest="group">
     <img class="nxf-bs-anim-float" src="${rxGrpIcon}" alt="گروه تلگرام">
     <span>گروه تلگرام</span>
    </button>
   </div>
   <p class="nxf-rx-rule-note" role="note">${rxRuleText}</p>
  </section>`:''}

  <section class="nxf-rx3-card" aria-label="انتخاب ایموجی">
   ${tierKey==='star'?'':`<div class="nxf-rx3-card-head">
    <div class="nxf-rx3-head-ico"><img class="nxf-bs-anim-float" src="${icoCustom}" alt=""></div>
    <div class="nxf-rx3-head-meta">
     <h3>${tierKey==='premium'?'انتخاب ایموجی پرمیوم':'انتخاب ایموجی عادی'}</h3>
     <small>حداکثر ${formatNumber(NXF_RX_MAX_MIX)} ایموجی ترکیبی</small>
    </div>
   </div>`}
   ${pickerBody}
  </section>

   <div class="nxf-step-nav">
    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-step-next" data-action="rx3-step" data-rstep="2">
     <span>ادامه و انتخاب تعداد</span><span class="nxf-bs-arrow">←</span>
    </button>
   </div>
  </div>
  <div class="nxf-step-pane ${rxStep===2?'is-active':''}">
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <div><small>نوع انتخاب‌شده: ${escapeHtml(meta.title||tierKey)}</small><strong>${escapeHtml((picked||[]).slice(0,5).join(' '))} ${tierKey==='star'?'':'· '+rxDestLabel}</strong></div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="rx3-step" data-rstep="1">تغییر</button>
   </div>
  <section class="nxf-rx3-card" aria-label="تعداد ری‌اکشن">
   <div class="nxf-rx3-card-head">
    <div class="nxf-rx3-head-ico"><img class="nxf-bs-anim-pulse" src="${icoQty}" alt=""></div>
    <div class="nxf-rx3-head-meta">
     <h3>تعداد ری‌اکشن</h3>
     <small>حداقل ${formatNumber(minQ)} عدد</small>
    </div>
   </div>
   <label class="nxf-bs-pill-field" for="nxf-rx3-qty-inp">
    <span class="nxf-bs-unit-pill">عدد</span>
    <input id="nxf-rx3-qty-inp" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" min="${minQ}" step="1" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(rawQty)}" placeholder="عدد وارد کنید" autocomplete="off">
   </label>
   <div class="nxf-bs-quick-qtys">
    ${quickQtys.map(q=>`<button type="button" class="nxf-bs-qchip ${sum.q===q?'is-active':''}" data-action="rx3-set-qty" data-rqty="${q}">${formatNumber(q)}</button>`).join('')}
   </div>
  </section>

   <div class="nxf-step-nav is-dual">
    <button type="button" class="nxf-step-prev" data-action="rx3-step" data-rstep="1">→ مرحله قبل</button>
    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-step-next" data-action="rx3-step" data-rstep="3">
     <span>ادامه و وارد کردن لینک</span><span class="nxf-bs-arrow">←</span>
    </button>
   </div>
  </div>
  <div class="nxf-step-pane ${rxStep===3?'is-active':''}">
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <div><small>${escapeHtml(meta.title||tierKey)} · ${formatNumber(sum.q)} عدد</small><strong>${escapeHtml((picked||[]).slice(0,5).join(' '))}</strong></div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="rx3-step" data-rstep="2">ویرایش</button>
   </div>
  <section class="nxf-rx3-card" aria-label="لینک پست تلگرام">
   <div class="nxf-rx3-card-head">
    <div class="nxf-rx3-head-ico"><img class="nxf-bs-anim-sway" src="${icoLink}" alt=""></div>
    <div class="nxf-rx3-head-meta">
     <h3>لینک پست</h3>
     <small>هر لینک در یک خط</small>
    </div>
   </div>
   <label class="nxf-rx5-link-pill" for="nxf-rx3-link-inp">
    <span class="nxf-bs-link-ico" aria-hidden="true">🔗</span>
    <textarea id="nxf-rx3-link-inp" dir="ltr" rows="2" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" placeholder="${rxDest==='group'?'https://t.me/yourgroup/45 یا t.me/c/...':'https://t.me/yourchannel/123'}" spellcheck="false">${escapeHtml(rawLink)}</textarea>
   </label>
   <div class="nxf-bs-summary">
    <div class="nxf-bs-sum-row"><span>نوع</span><strong>${escapeHtml(meta.label)}</strong></div>
    <div class="nxf-bs-sum-row"><span>مقصد</span><strong>${rxDestLabel}</strong></div>
    <div class="nxf-bs-sum-row"><span>ایموجی</span><strong>${tierKey==='star'?'⭐':(tierKey==='premium'?'تشخیص خودکار مجاز پست':(picked.length?escapeHtml(picked.join(' ')):'—'))}</strong></div>
    <div class="nxf-bs-sum-row"><span>تعداد / پست</span><strong>${sum.qOk?`${formatNumber(sum.q)} عدد · ${formatNumber(sum.links.length||1)} پست`:`حداقل ${formatNumber(minQ)}`}</strong></div>
    <div class="nxf-bs-sum-row is-total"><span>مبلغ کل</span><strong id="nxf-rx4-total-lbl">${sum.qOk?`${formatNumber(sum.total)} تومان`:'—'}</strong></div>
   </div>
   <div class="nxf-px-actions nxf-bs-final-actions">
    <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="rx3-quick-buy" data-id="${pid}">
     <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
     <span>خرید سریع</span>
    </button>
    <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="rx3-add-cart" data-id="${pid}">
     <img class="nxf-px-btn-ico nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
     <span>افزودن به سبد خرید</span>
    </button>
   </div>
  </section>

  </div>
  <section class="nxf-px-guarantee" aria-label="ضمانت تحویل سفارش">
   <div class="nxf-px-g-ico"><img class="nxf-px-anim-shield" src="${shieldIcon}" alt="" aria-hidden="true"></div>
   <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
  </section>
 </section>`;
}
function r100InspectViewsLink(raw){
 const clean=String(raw||'').trim();
 if(!clean)return {valid:false,kind:'empty',clean:'',msg:'لینک پست تلگرام را وارد کن.'};
 const postRe=/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]{4,64})\/([0-9]{1,12})(?:\?.*)?$/i;
 const privRe=/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/c\/([0-9]{5,20})\/([0-9]{1,12})(?:\?.*)?$/i;
 const chanRe=/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]{4,64})\/?$/i;
 if(postRe.test(clean))return {valid:true,kind:'post',clean,msg:'ساختار لینک پست عمومی معتبر است.'};
 if(privRe.test(clean))return {valid:true,kind:'private_post',clean,msg:'لینک پست خصوصی (t.me/c) شناسایی شد؛ دسترسی کانال هنگام بررسی چک می‌شود.'};
 if(chanRe.test(clean))return {valid:true,kind:'channel',clean,msg:'لینک کانال شناسایی شد؛ برای سفارش دقیق‌تر لینک پست (با شماره پست) پیشنهاد می‌شود.'};
 return {valid:false,kind:'invalid',clean,msg:'ساختار لینک معتبر نیست. نمونه صحیح: https://t.me/channel/123'};
}
function r100SyncViewsLinkDom(){
 const wrap=document.querySelector('.nxf-snt-wrap');
 if(!wrap)return;
 const res=r100InspectViewsLink(state.viewsLinkInput);
 const box=wrap.querySelector('.nxf-snt-link-box');
 const st=wrap.querySelector('.nxf-snt-link-status');
 if(box){
  box.classList.toggle('is-valid',res.valid);
  box.classList.toggle('has-error',!res.valid&&res.kind==='invalid');
 }
 if(st){
  st.textContent=res.msg;
  st.className=`nxf-snt-link-status ${res.valid?'is-ok':(res.kind==='invalid'?'is-err':'')}`;
 }
}
function vwFmtNum(n){
 const x=Math.round(Number(n)||0);
 return x.toLocaleString('en-US');
}
function r100ViewsUnitPrice(speed){
 // Demo preview rates (Toman per 1,000 views); live backend overrides automatically when connected
 return speed==='fast'?18000:12000;
}
function r100ViewsCalcTotal(viewsQty,postsCount,mode,speed){
 const q=Math.max(100,Math.min(100000,Math.floor(Number(viewsQty)||100)));
 const p=mode==='multi'?Math.max(1,Math.min(100,Math.floor(Number(postsCount)||1))):1;
 const per1k=r100ViewsUnitPrice(speed);
 return Math.round((q/1000)*per1k*p);
}
function r100ViewsLinkOk(val,mode){
 const s=String(val||'').trim();
 if(!s) return {empty:true,valid:false};
 if(mode==='multi'){
  const ok=/^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_]{4,}(\/)?$/i.test(s)||/^@[A-Za-z0-9_]{4,}$/.test(s);
  return {empty:false,valid:ok};
 }
 const ok=/^(https?:\/\/)?(t\.me|telegram\.me)\/(c\/\d+|[A-Za-z0-9_]{4,})\/\d+$/i.test(s);
 return {empty:false,valid:ok};
}
function r100RenderViews(svc,products){
 const list=Array.isArray(products)?products:[];
 const pid=Number(list[0]?.id||10);
 const step=Number(state.vwStep||1);
 const mode=state.vwMode==='multi'?'multi':'single';
 const speed=state.vwSpeed==='fast'?'fast':'normal';
 const postsCount=Math.max(1,Math.min(100,Math.floor(Number(state.vwPostsCount||5)||5)));
 const rawQty=state.vwQtyDraft!==undefined?String(state.vwQtyDraft):'';
 const qtyNum=Math.floor(Number(String(rawQty).replace(/[^\d]/g,''))||0);
 const qtyValid=qtyNum>=100&&qtyNum<=100000;
 const total=qtyValid?r100ViewsCalcTotal(qtyNum,postsCount,mode,speed):0;
 const linkVal=String(state.vwLinkDraft||'');
 const lChk=r100ViewsLinkOk(linkVal,mode);
 const pkgs=[500,1000,5000,10000,25000,100000];
 const postOpts=[1,2,3,5,10,20,50,100];

 const singleIcon=imagePath('icons/views/views-single.webp');
 const multiIcon=imagePath('icons/views/views-multi.webp');
 const gradualIcon=imagePath('icons/views/views-gradual.webp');
 const instantIcon=imagePath('icons/views/views-instant.webp');
 const qtyIcon=imagePath('icons/views/views-qty.webp');
 const boltIcon=imagePath('icons/premium/prem-bolt.webp');
 const cartIcon=imagePath('icons/premium/prem-cart.webp');
 const shieldIcon=imagePath('icons/premium/prem-shield.webp');

 const modeLabel=mode==='multi'?`چند پست (${vwFmtNum(postsCount)} پست آخر)`:'پست تکی';
 const speedLabel=speed==='fast'?'فوری ⚡':'عادی و طبیعی';
 const modeIcon=mode==='multi'?multiIcon:singleIcon;

 const stepperHtml=`<div class="nxf-bs-stepper" role="tablist" aria-label="مراحل سفارش ویو">
  <button type="button" class="nxf-bs-st ${step===1?'is-active':(step>1?'is-done':'')}" data-action="vw-step-go" data-vstep="1"><b>1</b><span>نوع و سرعت</span></button>
  <i class="nxf-bs-st-line ${step>1?'is-done':''}"></i>
  <button type="button" class="nxf-bs-st ${step===2?'is-active':(step>2?'is-done':'')}" data-action="vw-step-go" data-vstep="2"><b>2</b><span>تعداد ویو</span></button>
  <i class="nxf-bs-st-line ${step>2?'is-done':''}"></i>
  <button type="button" class="nxf-bs-st ${step===3?'is-active':''}" data-action="vw-step-go" data-vstep="3"><b>3</b><span>لینک و خرید</span></button>
 </div>`;

 let bodyHtml='';
 if(step===1){
  bodyHtml=`
   <div class="nxf-st-sec-note">
    <span>ویو تلگرام</span>
    <small>نوع سفارش و سرعت ارسال را انتخاب کنید</small>
   </div>
   <section class="nxf-vw-card" aria-label="انتخاب نوع سفارش و سرعت">
    <div class="nxf-vw-sub-label" style="margin-top:0">نوع سفارش:</div>
    <div class="nxf-vw-tabs is-icon-tabs" style="margin:0" role="tablist" aria-label="نوع سفارش ویو">
     <button type="button" class="nxf-vw-tab ${mode==='single'?'is-active':''}" data-action="vw-mode" data-vmode="single">
      <img class="nxf-vw-tab-ico nxf-vw-anim-float" src="${singleIcon}" alt="">
      <span>پست تکی</span>
     </button>
     <button type="button" class="nxf-vw-tab ${mode==='multi'?'is-active':''}" data-action="vw-mode" data-vmode="multi">
      <img class="nxf-vw-tab-ico nxf-vw-anim-launch" src="${multiIcon}" alt="">
      <span>چند پست اخیر</span>
     </button>
    </div>

    ${mode==='multi'?`
     <div class="nxf-vw-sub-label">روی چند پست آخر کانال ثبت شود؟ (1 تا 100 پست)</div>
     <div class="nxf-vw-post-row is-grid-8" role="group" aria-label="تعداد پست">
      ${postOpts.map(c=>`<button type="button" class="nxf-vw-post-pill ${postsCount===c?'is-active':''}" data-action="vw-posts-count" data-vposts="${c}">${c} پست</button>`).join('')}
     </div>
     <label class="nxf-vw-pill-field is-posts-inp" for="nxf-vw-posts-inp">
      <span class="nxf-vw-unit-pill">پست آخر</span>
      <input id="nxf-vw-posts-inp" data-en-digits="1" type="text" inputmode="numeric" dir="ltr" maxlength="3" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;text-align:center!important;" value="${escapeHtml(state.vwPostsDraft!==undefined?String(state.vwPostsDraft):String(postsCount))}" placeholder="عدد وارد کنید" autocomplete="off">
     </label>
     <div class="nxf-vw-posts-hint" id="nxf-vw-posts-hint">انتخاب فعلی: <strong dir="ltr">${postsCount}</strong> پست آخر کانال</div>
    `:''}

    <div class="nxf-vw-sub-label">سرعت ارسال:</div>
    <div class="nxf-vw-speed-row" role="tablist" aria-label="سرعت تحویل">
     <button type="button" class="nxf-vw-speed-btn ${speed==='normal'?'is-active':''}" data-action="vw-speed" data-vspeed="normal">
      <img class="nxf-vw-spd-ico nxf-vw-anim-sway" src="${gradualIcon}" alt="">
      <div>
       <strong>عادی و طبیعی</strong>
       <small>12,000 تومان / هر 1,000</small>
      </div>
     </button>
     <button type="button" class="nxf-vw-speed-btn is-fast ${speed==='fast'?'is-active':''}" data-action="vw-speed" data-vspeed="fast">
      <img class="nxf-vw-spd-ico nxf-vw-anim-bolt" src="${instantIcon}" alt="">
      <div>
       <strong>فوری ⚡</strong>
       <small>18,000 تومان / هر 1,000</small>
      </div>
     </button>
    </div>

    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-bs-next-btn" data-action="vw-step-go" data-vstep="2">
     <span>ادامه و انتخاب تعداد ویو</span>
     <span class="nxf-bs-arrow">←</span>
    </button>
   </section>
  `;
 }else if(step===2){
  bodyHtml=`
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <img class="nxf-vw-anim-float" src="${modeIcon}" alt="">
     <div>
      <small>${escapeHtml(speedLabel)}</small>
      <strong>${escapeHtml(modeLabel)}</strong>
     </div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="vw-step-go" data-vstep="1">تغییر</button>
   </div>

   <section class="nxf-vw-card" aria-label="تنظیم تعداد ویو">
    <div class="nxf-vw-card-head is-with-ico">
     <div class="nxf-vw-head-left">
      <img class="nxf-vw-qty-ico nxf-vw-anim-shine" src="${qtyIcon}" alt="">
      <div>
       <strong>تعداد بازدید (ویو)</strong>
       <small>حداقل 100 تا 100,000 ویو برای هر پست</small>
      </div>
     </div>
    </div>

    <div class="nxf-vw-pkg-grid" role="group" aria-label="بسته‌های پیشنهادی ویو">
     ${pkgs.map(p=>`<button type="button" class="nxf-vw-pkg ${qtyNum===p?'is-active':''}" data-action="vw-pick-pkg" data-vqty="${p}">
      <b>${vwFmtNum(p)}</b>
      <span>ویو</span>
     </button>`).join('')}
    </div>

    <label class="nxf-vw-pill-field" for="nxf-vw-qty-inp">
     <span class="nxf-vw-unit-pill">ویو</span>
     <input id="nxf-vw-qty-inp" data-en-digits="1" type="text" inputmode="numeric" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;text-align:center!important;" value="${escapeHtml(window.nxfToEnDigits?window.nxfToEnDigits(rawQty):rawQty)}" placeholder="عدد وارد کنید" autocomplete="off">
    </label>

    <div class="nxf-bs-live-sum" id="nxf-vw-live-sum">
     ${qtyValid
      ?`<span>مجموع (${vwFmtNum(qtyNum)} ویو${mode==='multi'?` × ${vwFmtNum(postsCount)} پست`:''})</span><strong>${vwFmtNum(total)} تومان</strong>`
      :`<span class="is-err">لطفاً عددی بین 100 تا 100,000 برای هر پست وارد کنید</span><strong>—</strong>`}
    </div>

    <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-bs-next-btn" data-action="vw-go-step3" ${qtyValid?'':'disabled'}>
     <span>ادامه و وارد کردن لینک</span>
     <span class="nxf-bs-arrow">←</span>
    </button>
   </section>
  `;
 }else{
  bodyHtml=`
   <div class="nxf-bs-picked-bar">
    <div class="nxf-bs-picked-info">
     <img class="nxf-vw-anim-float" src="${modeIcon}" alt="">
     <div>
      <small>${escapeHtml(speedLabel)} · ${vwFmtNum(qtyNum)} ویو</small>
      <strong>${escapeHtml(modeLabel)}</strong>
     </div>
    </div>
    <button type="button" class="nxf-bs-change-btn" data-action="vw-step-go" data-vstep="2">ویرایش</button>
   </div>

   <section class="nxf-vw-card" aria-label="لینک پست یا کانال">
    <div class="nxf-vw-card-head">
     <strong>${mode==='multi'?'لینک یا آیدی کانال':'لینک دقیق پست تلگرام'}</strong>
     <small>${mode==='multi'?'مثال: @yourchannel':'مثال: t.me/channel/123'}</small>
    </div>

    <label class="nxf-vw-pill-field is-link" for="nxf-vw-link-inp">
     <span class="nxf-vw-link-ico" aria-hidden="true">${mode==='multi'?'@':'🔗'}</span>
     <input id="nxf-vw-link-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(linkVal)}" placeholder="${mode==='multi'?'https://t.me/yourchannel':'https://t.me/yourchannel/123'}" autocomplete="off" spellcheck="false">
    </label>
    <div class="nxf-vw-link-hint ${lChk.empty?'':(lChk.valid?'is-ok':'is-err')}" id="nxf-vw-link-hint">
     ${lChk.empty?(mode==='multi'?'کانال باید عمومی باشد تا ویو روی پست‌های آخر ثبت شود.':'لینک مستقیم پست عمومی تلگرام را وارد کنید.'):(lChk.valid?'✓ لینک معتبر است':'فرمت لینک صحیح نیست')}
    </div>

    <div class="nxf-vw-summary" id="nxf-vw-summary">
     <div class="nxf-vw-sum-row"><span>نوع سفارش</span><strong>${escapeHtml(modeLabel)}</strong></div>
     <div class="nxf-vw-sum-row"><span>تعداد ویو</span><strong>${qtyValid?`${vwFmtNum(qtyNum)} ویو`:'—'}</strong></div>
     <div class="nxf-vw-sum-row"><span>سرعت ارسال</span><strong>${escapeHtml(speedLabel)}</strong></div>
     <div class="nxf-vw-sum-row is-total"><span>مبلغ قابل پرداخت</span><strong>${qtyValid?`${vwFmtNum(total)} تومان`:'—'}</strong></div>
    </div>

    <div class="nxf-px-actions">
     <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="vw-buy-quick" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
      <span>خرید سریع</span>
     </button>
     <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="vw-buy-cart" data-id="${pid}">
      <img class="nxf-px-btn-ico nxf-px-anim-cart" src="${cartIcon}" alt="" aria-hidden="true">
      <span>افزودن به سبد خرید</span>
     </button>
    </div>
   </section>
  `;
 }

 return `<section class="nxf-px-page nxf-vw-page" dir="rtl" aria-label="ویو تلگرام">
  <div class="nxf-px-top-row">
   <button type="button" class="nxf-px-back" data-action="close-service" aria-label="بازگشت">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg>
    <span>بازگشت</span>
   </button>
  </div>
  ${stepperHtml}
  ${bodyHtml}
  <section class="nxf-px-guarantee" aria-label="ضمانت تحویل سفارش">
   <div class="nxf-px-g-ico"><img class="nxf-px-anim-shield" src="${shieldIcon}" alt="" aria-hidden="true"></div>
   <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
  </section>
 </section>`;
}
function r100RenderTelegramPkg(svcKey,svc,products){
 const meta={
  members:{badge:'رشد جامعه',title:'ممبر تلگرام',desc:'ثبت سفارش بسته‌های اعضای کانال و گروه تلگرام با لینک مقصد و پیگیری شفاف.',img:'telegram-members.webp'},
  reactions:{badge:'تعامل پست‌ها',title:'ری‌اکشن تلگرام',desc:'افزایش واکنش‌های پست‌های کانال تلگرام بر اساس بسته‌های ثبت‌شده در کاتالوگ.',img:'telegram-reactions.webp'},
  views:{badge:'بازدید پست',title:'ویو تلگرام',desc:'ثبت بسته‌های بازدید پست تلگرام با بررسی لینک و ظرفیت واقعی فروشگاه.',img:'telegram-views.webp'}
 }[svcKey];
 const sel=r100PickSelected(svcKey,products);
 return `<section class="nxf-page nxf-svc-page">${headerTitle(meta.title,svc?.desc||'خدمات تلگرام')}
  ${r100Hero(svcKey,meta.badge,meta.title,meta.desc,meta.img)}
  ${products.length?`
   <section class="nxf-panel"><h3 class="nxf-panel-title">انتخاب بسته</h3>
    <div class="nxf-pkg-grid">${products.map(p=>{
     const isSel=sel&&Number(sel.id)===Number(p.id);const live=p.available&&p.price_available&&!p.activation_required;
     return `<button type="button" class="nxf-pkg-card ${isSel?'is-selected':''}" data-action="svc-select" data-svc="${svcKey}" data-id="${Number(p.id)}">
      <span class="nxf-card-tag ${live?'is-live':'is-draft'}">${live?'موجود':'پیش‌نویس'}</span>
      <strong>${escapeHtml(p.name)}</strong>
      <small>${p.price_available?formatMoney(p.price,p.currency):'قیمت در حال بررسی'}</small>
     </button>`;
    }).join('')}</div>
   </section>
   ${r100SvcFormSection(sel,'لینک مقصد')}
   ${r100OrderSummaryBox(sel,svc)}
   ${r100ProductMetaPanels(sel)}
  `:`<div class="nxf-empty">محصولی در این دسته ثبت نشده است.</div>`}
 </section>`;
}

async function r100LoadAdsConfig(force=false){
 if(state.adsConfigLoading)return;
 if(state.adsConfig&&!force)return;
 state.adsConfigLoading=true;state.adsConfigError='';
 try{
  const res=await api('/api/miniapp/ads/config');
  state.adsConfig=res.config||null;
  state.adsCampaigns=Array.isArray(res.campaigns)?res.campaigns:[];
  if(state.adsConfig){
   if(!state.adsConfig.customer_managed_enabled&&state.adsConfig.nexfai_managed_enabled)state.adsMode='nexfai_managed';
   if(state.adsConfig.min_budget_toman&&!state.adsBudget)state.adsBudget=String(state.adsConfig.min_budget_toman);
  }
 }catch(e){
  state.adsConfigError=e.message||'دریافت تنظیمات تبلیغات رسمی از سرور انجام نشد.';
 }finally{
  state.adsConfigLoading=false;
  if(state.page==='store'&&state.category==='ads')renderStore();
 }
}
async function r100SuggestAdsCopy(){
 if(state.adsSuggesting)return;
 state.adsSuggesting=true;state.adveraMood='analyze';renderStore();
 try{
  const res=await api('/api/miniapp/ads/copy-suggest',{method:'POST',body:{destination_type:state.adsDestType,destination_link:state.adsDestLink,tone:state.adsTone,ad_text:state.adsText}});
  state.adsSuggestions=Array.isArray(res.suggestions)?res.suggestions:[];
 }catch(e){
  showToast(e.message||'خطا در پیشنهاد متن تبلیغ');
 }finally{
  state.adsSuggesting=false;state.adveraMood='idle';
  if(state.page==='store'&&state.category==='ads')renderStore();
 }
}
async function r100ValidateAds(){
 state.adsValidationError='';state.adveraMood='focus';
 try{
  const res=await api('/api/miniapp/ads/validate',{method:'POST',body:{
   destination_type:state.adsDestType,destination_link:state.adsDestLink,
   ad_text:state.adsText,target_channels:state.adsTargets,
   management_mode:state.adsMode,budget_toman:state.adsBudget
  }});
  state.adsQuote=res.quote||null;
  state.adsDestLink=res.destination_link||state.adsDestLink;
  state.adsTargets=Array.isArray(res.target_channels)?res.target_channels:state.adsTargets;
  showToast('اعتبارسنجی قوانین رسمی تلگرام با موفقیت انجام شد.');
 }catch(e){
  state.adsQuote=null;
  state.adsValidationError=e.message||'اطلاعات کمپین با قوانین رسمی مطابقت ندارد.';
 }finally{
  if(state.page==='store'&&state.category==='ads')renderStore();
 }
}
async function r100SubmitAdsCampaign(){
 if(state.adsSubmitting)return;
 if(!state.adsIdemKey)state.adsIdemKey=`ads-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
 state.adsSubmitting=true;state.adsValidationError='';state.adsSuccess=null;renderStore();
 try{
  const res=await api('/api/miniapp/ads/campaigns',{method:'POST',body:{
   destination_type:state.adsDestType,destination_link:state.adsDestLink,
   ad_title:state.adsTitle,ad_text:state.adsText,tone:state.adsTone,
   target_channels:state.adsTargets,management_mode:state.adsMode,
   budget_toman:state.adsBudget,terms_accepted:!!state.adsTermsAccepted,
   idempotency_key:state.adsIdemKey
  }});
  state.adsSuccess=res.campaign||null;
  state.adsIdemKey='';
  state.adveraMood='happy';
  if(res.campaign)state.adsCampaigns=[res.campaign,...(state.adsCampaigns||[]).filter(c=>c.id!==res.campaign.id)];
  showToast('درخواست کمپین با موفقیت در سامانه ثبت شد.');
 }catch(e){
  state.adsValidationError=e.message||'ثبت کمپین انجام نشد.';
 }finally{
  state.adsSubmitting=false;
  if(state.page==='store'&&state.category==='ads')renderStore();
 }
}
const NXF_ADS_MEDIA_MULT={text:1,image:1.5,video:1.7};
const NXF_ADS_BASE_CPM_TOMAN=24000; // نرخ نمونه هر 1,000 ویو (از سرور تنظیم می‌شود)
function r100AdsCalcPrice(views,mediaType){
 const v=Math.max(15000,Math.floor(Number(views)||15000));
 const mult=NXF_ADS_MEDIA_MULT[mediaType]||1;
 return Math.round((v/1000)*NXF_ADS_BASE_CPM_TOMAN*mult);
}
const NXF_ADS_STATUS_LABELS={
 pending_payment:'در انتظار پرداخت',
 paid:'پرداخت‌شده',
 pending_review:'در انتظار بررسی',
 preparing:'در حال آماده‌سازی',
 submitted_tg:'ارسال‌شده برای بررسی تلگرام',
 approved:'تأییدشده',
 running:'در حال اجرا',
 paused:'متوقف‌شده',
 rejected:'ردشده',
 completed:'تکمیل‌شده'
};
const NXF_ADS_DEFAULT_PLANS=[
 {key:'starter',name:'شروع تبلیغات',desc:'مناسب تست اولیه و جذب مخاطب هدفمند',budget:'تنظیم از مدیریت',cpm:'حداقل 0.1 TON',fee:'کارمزد از مدیریت',eta:'24 تا 48 ساعت',feats:['تنظیم کمپین','پیش‌نمایش رسمی']},
 {key:'pro',name:'تبلیغات حرفه‌ای',desc:'هدف‌گذاری کانال‌های پربازده مرتبط',budget:'تنظیم از مدیریت',cpm:'پیشنهادی مزایده',fee:'کارمزد از مدیریت',eta:'24 تا 48 ساعت',feats:['انتخاب کانال هدف','گزارش عملکرد']},
 {key:'scale',name:'تبلیغات گسترده',desc:'پوشش وسیع‌تر در چند دسته کانال',budget:'تنظیم از مدیریت',cpm:'پیشنهادی مزایده',fee:'کارمزد از مدیریت',eta:'24 تا 72 ساعت',feats:['مدیریت چندکمپین','بهینه‌سازی CPM']},
 {key:'custom',name:'کمپین اختصاصی',desc:'استراتژی و مدیریت کامل متناسب با برند',budget:'توافقی',cpm:'سفارشی',fee:'توافقی',feats:['مشاوره اختصاصی','پشتیبانی ویژه'],eta:'توافقی'}
];
function r100AdsEstImpressions(budget,cpm){
 const b=Number(budget)||0;
 const c=Number(cpm)||0;
 if(b<=0||c<=0) return 0;
 return Math.floor((b/c)*1000);
}
function r100AdsGetPlans(){
 const live=window.__NXF_ADS_PLANS__;
 return (Array.isArray(live)&&live.length)?live:NXF_ADS_DEFAULT_PLANS;
}
function r100AdsCleanLinkOk(v){
 const t=String(v||'').trim();
 if(!t) return false;
 return /^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_+\/\-]{3,}$/i.test(t)||/^@[A-Za-z0-9_]{4,}$/.test(t)||/^https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+$/i.test(t);
}
function r100AdsCalc(){
 const officialMinCpm=0.10;
 const minCampaignTon=1.00;
 const baseCpm=Math.max(officialMinCpm,parseFloat(String(state.adsBaseCpm!==undefined?state.adsBaseCpm:'0.10').replace(/,/g,'.'))||officialMinCpm);
 const views=Math.max(1000,Math.floor(Number(String(state.adsViews!==undefined?state.adsViews:'10000').replace(/[^\d]/g,''))||10000));
 const adTarget=state.adsV3Target||'channel';
 const isSearch=adTarget==='search';
 const isBot=adTarget==='bot';
 const addEmoji=(!isSearch)&&!!state.adsOptEmoji;
 const addProfile=(!isSearch)&&!!state.adsOptProfile;
 const addVideo=(!isSearch&&!isBot)&&!!state.adsOptVideo;
 const addBanner=(!isSearch&&!isBot)&&!!state.adsOptBanner && !addVideo;
 const bannerPct=Number(state.adsOptBannerPct||50)===80?80:50;
 const videoPct=Number(state.adsOptVideoPct||70)===100?100:70;
 const mediaPct=addVideo?videoPct:(addBanner?bannerPct:0);
 const avatarIncludedFree=!!(addProfile&&(addBanner||addVideo));
 const profilePct=(addProfile&&!avatarIncludedFree)?30:0;
 const emojiPct=addEmoji?50:0;
 const totalPct=mediaPct+profilePct+emojiPct;
 const finalCpm=baseCpm*(1+totalPct/100);
 const tonPer1k=finalCpm;
 const tonPer10k=finalCpm*10;
 const minViews=Math.max(1000,Math.ceil(((minCampaignTon/finalCpm)*1000)/1000)*1000);
 const totalTon=(views/1000)*finalCpm;
 const belowMinTon=totalTon<(minCampaignTon-0.0001);
 const tonRate=Number(window.__NXF_PREVIEW_DB?.rates?.ton_toman||window.__NXF_LIVE_STATS__?.ton_toman||185000);
 const feePct=Number(window.__NXF_ADS_FEE_PCT__||0);
 const totalToman=Math.round(totalTon*tonRate*(1+feePct/100));
 return {officialMinCpm,minCampaignTon,minViews,belowMinTon,baseCpm,views,addEmoji,addProfile,addBanner,bannerPct,addVideo,videoPct,mediaPct,profilePct,emojiPct,avatarIncludedFree,totalPct,finalCpm,tonPer1k,tonPer10k,totalTon,tonRate,feePct,totalToman};
}
function r100FmtTon(n){
 const v=Number(n||0);
 return (Math.round(v*1000)/1000).toFixed(v<1?2:2);
}
function r100AdsUpdateLiveDom(){
 const c=r100AdsCalc();
 const set=(id,val)=>{const el=document.getElementById(id);if(el)el.textContent=val;};
 set('nxf-ad3-s-basecpm',`${r100FmtTon(c.baseCpm)} TON`);
 set('nxf-ad3-s-pct',`+${c.totalPct}%`);
 set('nxf-ad3-s-finalcpm',`${r100FmtTon(c.finalCpm)} TON`);
 set('nxf-ad3-s-views',`${formatNumber(c.views)} نمایش`);
 set('nxf-ad3-s-ton',`${r100FmtTon(c.totalTon)} TON`);
 set('nxf-ad3-s-tmn',`${formatNumber(c.totalToman)} تومان`);
 set('nxf-ad3-formula',`${r100FmtTon(c.baseCpm)} × (1 + ${(c.totalPct/100).toFixed(2)}) = ${r100FmtTon(c.finalCpm)} TON`);
 const vEst=document.getElementById('nxf-ad3-est');
 if(vEst) vEst.textContent=`≈ ${formatNumber(c.totalToman)} تومان`;
 const minBar=document.getElementById('nxf-ad3-min-bar');
 if(minBar){
  minBar.className='nxf-ad3-min-bar '+(c.belowMinTon?'is-warn':'is-ok');
  minBar.innerHTML=c.belowMinTon
   ?`<span>حداقل کمپین 1 TON است (حداقل ${formatNumber(c.minViews)} نمایش)</span><button type="button" class="nxf-ad3-min-fix" data-action="ads-set-min-ton">تنظیم روی 1 TON</button>`
   :`<span>✓ حداقل کمپین رسمی (1.00 TON) تأیید شده است</span>`;
 }
 document.querySelectorAll('[data-action="ads3-quick"],[data-action="ads3-cart"]').forEach(b=>{b.disabled=c.belowMinTon;});
}
function r100RenderAds(svc,products){
 const tab=state.adsV3Tab||'ads';
 const adsStep=Math.max(1,Math.min(3,Number(state.adsV3Step||1)));
 const adTarget=state.adsV3Target||'channel';
 const destLink=String(state.adsV3Link||'');
 const adText=String(state.adsV3Text||'');
 const keywords=String(state.adsV3Keywords||'');
 const charLen=adText.length;
 const c=r100AdsCalc();

 const list=Array.isArray(products)?products:[];
 const pid=Number(list[0]?.id||10);

 const icoAdsHero=imagePath('icons/ads/ads-hero.webp');
 const icoCh=imagePath('icons/ads/ads-channel.webp');
 const icoBot=imagePath('icons/ads/ads-bot.webp');
 const icoSearch=imagePath('icons/ads/ads-search.webp');
 const icoBolt=imagePath('icons/premium/prem-bolt.webp');
 const icoCart=imagePath('icons/premium/prem-cart.webp');
 const icoShield=imagePath('icons/premium/prem-shield.webp');
 const icoText=imagePath('icons/ads/ads-text.webp');
 const icoMedia=imagePath('icons/ads/ads-media.webp');
 const icoProfile=imagePath('icons/ads/ads-profile.webp');
 const icoTarget=imagePath('icons/ads/ads-target.webp');
 const icoConfirm=imagePath('icons/ads/ads-confirm.webp');

 const tabsHtml=`<div class="nxf-ad3-tabs" role="tablist" aria-label="بخش‌های ادز رسمی تلگرام">
  <button type="button" class="nxf-ad3-tab ${tab==='ads'?'is-active':''}" data-action="ads3-tab" data-atab="ads">تبلیغات</button>
  <button type="button" class="nxf-ad3-tab ${tab==='platform'?'is-active':''}" data-action="ads3-tab" data-atab="platform">پلتفرم رسمی</button>
  <button type="button" class="nxf-ad3-tab ${tab==='rules'?'is-active':''}" data-action="ads3-tab" data-atab="rules">راهنما و قوانین</button>
  <button type="button" class="nxf-ad3-tab ${tab==='terms'?'is-active':''}" data-action="ads3-tab" data-atab="terms">شرایط استفاده</button>
 </div>`;

 let bodyHtml='';
 if(tab==='platform'){
  bodyHtml=`
   <section class="nxf-ad3-hero">
    <img class="nxf-bs-anim-float" src="${icoAdsHero}" alt="ادز رسمی تلگرام">
    <div>
     <h2>ادز تلگرام چیه؟</h2>
     <p>تبلیغ رسمی خود تلگرام که مستقیم زیر پست کانال‌های عمومی، داخل ربات‌ها یا بالای نتایج جستجو نمایش داده می‌شود؛ بدون واسطه و کاملاً هدفمند.</p>
    </div>
   </section>
   <div class="nxf-ad3-info-grid">
    <article class="nxf-ad3-info-card"><img class="nxf-ad3-info-ico nxf-bs-anim-pulse" src="${icoTarget}" alt=""><strong>هدفمند و واقعی</strong><small>نمایش دقیق در کانال‌ها و کلیدواژه‌های مرتبط</small></article>
    <article class="nxf-ad3-info-card"><b>👁</b><strong>حداقل CPM پایه</strong><small>شروع مزایده رسمی از 0.10 TON به‌ازای هر 1,000 نمایش</small></article>
    <article class="nxf-ad3-info-card"><b>⚡</b><strong>ضریب رسمی افزونه‌ها</strong><small>ایموجی (+50%)، لوگو (+30% تخمینی)، عکس (+50% تا +80%) و ویدیو (+70% تا +100%)</small></article>
    <article class="nxf-ad3-info-card"><b>💎</b><strong>محاسبه زنده TON و تومان</strong><small>نمایش دقیق فرمول و هزینه کل قبل از پرداخت</small></article>
   </div>
   <section class="nxf-ad-official-tbl-wrap" aria-label="جدول نرخ رسمی تبلیغات تلگرام">
    <div class="nxf-ad-tbl-head"><strong>جدول نرخ واقعی Telegram Ads (حداقل پایه 0.10 TON)</strong><small>محاسبه برای هر 1,000 و 10,000 نمایش</small></div>
    <table class="nxf-ad-official-tbl">
     <thead><tr><th>حالت تبلیغ</th><th>ضریب</th><th>1K نمایش</th><th>10K نمایش</th></tr></thead>
     <tbody>
      <tr><td>متنی ساده (پایه)</td><td>0%</td><td>0.10 TON</td><td>1.00 TON</td></tr>
      <tr><td>متن + لوگو پروفایل*</td><td>+30%</td><td>0.13 TON</td><td>1.30 TON</td></tr>
      <tr><td>متن + ایموجی سفارشی</td><td>+50%</td><td>0.15 TON</td><td>1.50 TON</td></tr>
      <tr><td>متن + عکس (موضوع / کانال)</td><td>+50% / +80%</td><td>0.15–0.18</td><td>1.50–1.80</td></tr>
      <tr><td>متن + ویدیو (موضوع / کانال)</td><td>+70% / +100%</td><td>0.17–0.20</td><td>1.70–2.00</td></tr>
      <tr><td>عکس کانال + ایموجی سفارشی</td><td>+130%</td><td>0.23 TON</td><td>2.30 TON</td></tr>
     </tbody>
    </table>
    <p class="nxf-ad-tbl-note">*نرخ‌های فوق حداقل قیمت پایه مزایده تلگرام (TON) هستند؛ در کانال‌های پرتقاضا قیمت واقعی ممکن است بالاتر برود. ضریب لوگو (+30%) به‌عنوان نرخ اختیاری/تخمینی محاسبه می‌شود.</p>
   </section>
   <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-ad3-cta" data-action="ads3-tab" data-atab="ads">شروع ساخت کمپین تبلیغاتی ←</button>
  `;
 }else if(tab==='rules'){
  bodyHtml=`
   <section class="nxf-ad3-panel">
    <div class="nxf-ad3-phead"><img class="nxf-ad3-ph-ico nxf-bs-anim-float" src="${icoConfirm}" alt=""><h3 class="nxf-ad3-ptitle">راهنما و قوانین رسمی Telegram Ads</h3></div>
    <ul class="nxf-ad3-list">
     <li><i>1</i><div><strong>متن تبلیغ حداکثر 160 کاراکتر</strong><small>یک پاراگراف ساده + لینک دکمه؛ بدون خط جدید و اغراق تبلیغاتی.</small></div></li>
     <li><i>2</i><div><strong>فقط لینک مستقیم تلگرام</strong><small>آدرس مقصد باید با <code>t.me/</code> یا <code>@</code> به کانال یا ربات عمومی اشاره کند.</small></div></li>
     <li><i>3</i><div><strong>بنر تصویری (عکس — فقط کانال)</strong><small>فرمت JPG/PNG، نسبت 16:9، حداقل عرض 640px و حداکثر حجم 5MB. در تبلیغ سرچ و ربات پشتیبانی نمی‌شود.</small></div></li>
     <li><i>4</i><div><strong>ویدیوی تبلیغاتی (فقط کانال)</strong><small>فرمت MP4، نسبت 16:9، مدت 3 تا 60 ثانیه و حداکثر حجم 20MB. در تبلیغ سرچ و ربات پشتیبانی نمی‌شود.</small></div></li>
     <li><i>5</i><div><strong>محتوای ممنوعه</strong><small>شرط‌بندی، کلاهبرداری مالی، داروی غیرمجاز، سیاست، سلاح و محتوای غیراخلاقی رد می‌شوند.</small></div></li>
    </ul>
   </section>
  `;
 }else if(tab==='terms'){
  bodyHtml=`
   <section class="nxf-ad3-panel">
    <div class="nxf-ad3-phead"><img class="nxf-ad3-ph-ico nxf-bs-anim-float" src="${icoConfirm}" alt=""><h3 class="nxf-ad3-ptitle">شرایط استفاده از سرویس تبلیغات</h3></div>
    <ul class="nxf-ad3-list">
     <li><i>✓</i><div><strong>بررسی و تایید تلگرام</strong><small>اکثر تبلیغ‌ها زیر 1 ساعت و تا حداکثر 24 ساعت بررسی می‌شوند.</small></div></li>
     <li><i>✓</i><div><strong>CPM مزایده‌ای</strong><small>0.10 TON حداقل پایه مزایده است؛ برای نمایش سریع‌تر در کانال‌های پررقابت CPM بالاتر پیشنهاد می‌شود.</small></div></li>
     <li><i>✓</i><div><strong>توقف یا عدم تایید کمپین</strong><small>در صورت رد شدن کمپین قبل از اجرا، مبلغ مصرف‌نشده به کیف پول شما برمی‌گردد.</small></div></li>
    </ul>
   </section>
  `;
 }else{
  const targets=[
   {k:'channel',t:'تبلیغ کانال',s:'زیر پست کانال‌ها',ico:icoCh,anim:'sway'},
   {k:'bot',t:'تبلیغ ربات',s:'داخل بات‌های تلگرام',ico:icoBot,anim:'float'},
   {k:'search',t:'تبلیغ سرچ',s:'بالای نتایج جستجو',ico:icoSearch,anim:'shine'}
  ];
  const targetLabel=adTarget==='bot'?'ربات':(adTarget==='search'?'سرچ تلگرام':'کانال');

  bodyHtml=`
   <section class="nxf-ad3-hero is-compact">
    <img class="nxf-bs-anim-float" src="${icoAdsHero}" alt="ادز رسمی">
    <div>
     <h2>ادز تلگرام | محاسبه زنده CPM</h2>
     <p>تمام افزونه‌ها اختیاری هستند · حداقل پایه <strong>0.10 TON</strong> به‌ازای هر 1,000 نمایش</p>
    </div>
   </section>

   <div class="nxf-ad3-sec-lbl">1. محل نمایش تبلیغ</div>
   <div class="nxf-ad3-targets" role="tablist">
    ${targets.map(tg=>`<button type="button" class="nxf-ad3-tcard ${adTarget===tg.k?'is-active':''}" data-action="ads3-target" data-atgt="${tg.k}">
     <img class="nxf-bs-anim-${tg.anim}" src="${tg.ico}" alt="${tg.t}">
     <strong>${tg.t}</strong>
     <small>${tg.s}</small>
    </button>`).join('')}
   </div>

   ${adTarget==='search'
    ?`<div class="nxf-ad3-sec-lbl">2. قالب واقعی تبلیغ سرچ تلگرام</div>
      <div class="nxf-ad-search-real-card" role="note" aria-label="مشخصات واقعی تبلیغ سرچ تلگرام">
       <div class="nxf-ad-opt-card is-base nxf-ad-sr-main">
        <div class="nxf-ad-opt-ico"><img src="${icoSearch}" alt=""></div>
        <div class="nxf-ad-opt-info">
         <strong>فقط نام و آواتار واقعی کانال یا ربات</strong>
         <small>در سرچ جهانی تلگرام هیچ متن تبلیغی، ایموجی سفارشی، عکس بنر یا ویدیویی نمایش داده نمی‌شود.</small>
        </div>
        <span class="nxf-ad-opt-pct is-zero">0% · واقعی</span>
       </div>
       <ul class="nxf-ad-sr-rules">
        <li><i>✓</i><span>لینک مقصد باید ساده (<code>@username</code> یا <code>t.me/username</code>) و بدون پارامتر ردیابی باشد.</span></li>
        <li><i>✓</i><span>نمایش بر اساس کلمات کلیدی انتخابی در بالای نتایج جستجوی تلگرام انجام می‌شود.</span></li>
        <li><i>✓</i><span>هزینه فقط بر اساس CPM پایه مزایده (شروع از 0.10 TON به‌ازای هر 1,000 نمایش) محاسبه می‌شود.</span></li>
       </ul>
      </div>`
    :`<div class="nxf-ad3-sec-lbl">2. گزینه‌های اختیاری نمایش (تاثیر روی CPM)</div>
      <div class="nxf-ad-opt-list">
       <div class="nxf-ad-opt-card is-base">
        <div class="nxf-ad-opt-ico"><img src="${icoText}" alt=""></div>
        <div class="nxf-ad-opt-info">
         <strong>متنی ساده (پایه)</strong>
         <small>حداکثر 160 کاراکتر متن + لینک دکمه</small>
        </div>
        <span class="nxf-ad-opt-pct is-zero">0% · فعال</span>
       </div>

       <div class="nxf-ad-opt-card is-expand ${c.addEmoji?'is-on':''}">
        <button type="button" class="nxf-ad-opt-top" data-action="ads-toggle-opt" data-opt="emoji" aria-pressed="${c.addEmoji?'true':'false'}">
         <div class="nxf-ad-opt-emoji">${escapeHtml((state.adsV3CustomEmoji&&state.adsV3CustomEmoji.glyph)||'✨')}</div>
         <div class="nxf-ad-opt-info">
          <strong>ایموجی سفارشی (پرمیوم متحرک)</strong>
          <small>انتخاب مستقیم از کیبورد تلگرام، لینک پک یا شناسه · +50% روی CPM</small>
         </div>
         <span class="nxf-ad-switch ${c.addEmoji?'is-on':''}"><i></i></span>
        </button>
        ${c.addEmoji?(()=>{
         const ce=state.adsV3CustomEmoji||null;
         const draftVal=String(state.adsV3EmojiInput||'');
         const presets=[
          {id:'preset_sparkle',glyph:'✨',label:'درخشش'},
          {id:'preset_fire',glyph:'🔥',label:'آتش'},
          {id:'preset_diamond',glyph:'💎',label:'الماس'},
          {id:'preset_rocket',glyph:'🚀',label:'راکت'},
          {id:'preset_crown',glyph:'👑',label:'تاج'},
          {id:'preset_bolt',glyph:'⚡',label:'صاعقه'},
          {id:'preset_target',glyph:'🎯',label:'هدف'},
          {id:'preset_gift',glyph:'🎁',label:'هدیه'}
         ];
         const selHtml=ce
          ?`<div class="nxf-ad-emj-picked">
            <div class="nxf-ad-emj-picked-info">
             <span class="nxf-ad-emj-glyph">${escapeHtml(ce.glyph||'✨')}</span>
             <div>
              <strong>${escapeHtml(ce.label||'ایموجی انتخاب‌شده')}</strong>
              <small dir="ltr">${escapeHtml(ce.value||ce.id)}</small>
             </div>
            </div>
            <button type="button" class="nxf-ad-emj-clear" data-action="ads-clear-emoji">حذف</button>
           </div>`
          :`<div class="nxf-ad-emj-empty">هنوز ایموجی سفارشی انتخاب نشده است.</div>`;
         return `<div class="nxf-ad-opt-sub nxf-ad-emj-panel nxf-emj-m1" dir="rtl">
          <div class="nxf-emj-m1-head">
           <strong>ایموجی پرمیوم تبلیغ (روش 1: پک + ارسال در ربات)</strong>
           <small>لینک پک را همین‌جا ثبت کنید، سپس پیام همراه با ایموجی واقعی را داخل چت ربات بفرستید.</small>
          </div>

          <div class="nxf-emj-m1-step">
           <div class="nxf-emj-m1-slabel"><b>1</b><span>لینک پک ایموجی پرمیوم</span></div>
           <div class="nxf-ad-emj-inp-row">
            <label class="nxf-ad-emj-pill" for="nxf-ad-emj-inp">
             <input id="nxf-ad-emj-inp" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(draftVal)}" placeholder="https://t.me/addemoji/... یا custom_emoji_id" autocomplete="off" spellcheck="false">
            </label>
            <button type="button" class="nxf-ad-emj-apply" data-action="ads-apply-emoji-inp">ثبت پک</button>
           </div>
           ${state.adsV3PackName
            ?`<div class="nxf-emj-m1-ok">✓ پک ثبت شد: <b dir="ltr">${escapeHtml(state.adsV3PackName)}</b></div>`
            :''}
          </div>

          <div class="nxf-emj-m1-step">
           <div class="nxf-emj-m1-slabel"><b>2</b><span>ارسال پیام با ایموجی واقعی داخل ربات</span></div>
           <p class="nxf-emj-m1-desc">چون داخل مینی‌اپ امکان تایپ ایموجی پرمیوم واقعی با <code>custom_emoji_id</code> وجود ندارد، با زدن دکمه زیر مستقیم وارد چت ربات می‌شوید و متن تبلیغ را همراه ایموجی واقعی می‌فرستید.</p>
           <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-ad-emj-tgbtn" data-action="ads-pick-emoji-tg">
            <span>انتقال به ربات برای ارسال ایموجی</span>
            <span class="nxf-ad-emj-tgico" aria-hidden="true">↗</span>
           </button>
           <div class="nxf-ad-emj-bot-row">
            <button type="button" class="nxf-ad-emj-syncbot-btn" data-action="ads-fetch-bot-emojis">↻ دریافت ایموجی‌های ارسالی به ربات</button>
            ${Array.isArray(state.adsV3BotEmojis)&&state.adsV3BotEmojis.length
             ?`<button type="button" class="nxf-ad-emj-clear-btn" data-action="ads-clear-bot-emojis">پاک‌سازی</button>`:''}
           </div>
           ${Array.isArray(state.adsV3BotEmojis)&&state.adsV3BotEmojis.length
            ?`<div class="nxf-ad-emj-pack-head">
                <strong>ایموجی‌های دریافت‌شده از چت ربات</strong>
                <small>${state.adsV3BotEmojis.length} مورد · برای انتخاب بزنید</small>
               </div>
               <div class="nxf-ad-emj-pack-grid" role="group" aria-label="ایموجی‌های ارسالی به ربات">
                ${state.adsV3BotEmojis.map(item=>{
                  const cid=String(item.custom_emoji_id||item.id||'');
                  const gl=String(item.glyph||item.emoji||'✨');
                  const act=ce&&String(ce.id)===cid;
                  return `<button type="button" class="nxf-ad-emj-pack-item ${act?'is-active':''}" data-action="ads-pick-pack-item" data-eid="${escapeHtml(cid)}" data-eglyph="${escapeHtml(gl)}" data-elabel="${escapeHtml(cid)}" title="${escapeHtml(cid)}"><span>${escapeHtml(gl)}</span></button>`;
                }).join('')}
               </div>`:''}
           ${ce&&ce.id==='tg_pending'
            ?`<div class="nxf-emj-m1-wait">⏳ در انتظار ارسال پیام با ایموجی پرمیوم در چت ربات</div>`
            :(ce&&ce.id&&!String(ce.id).startsWith('pack_')
              ?`<div class="nxf-emj-m1-ok">✓ ایموجی پرمیوم ثبت شد (<span dir="ltr">${escapeHtml(String(ce.id))}</span>)</div>`
              :'')}
          </div>

          ${state.adsV3PackLoading
           ?`<div class="nxf-ad-emj-pack-status">در حال دریافت ایموجی‌های واقعی پک از سرور...</div>`
           :(Array.isArray(state.adsV3PackItems)&&state.adsV3PackItems.length
            ?`<div class="nxf-ad-emj-pack-head">
               <strong>ایموجی‌های پک ${escapeHtml(state.adsV3PackName||'')}</strong>
               <small>${state.adsV3PackItems.length} مورد · برای انتخاب بزنید</small>
              </div>
              <div class="nxf-ad-emj-pack-grid" role="group" aria-label="انتخاب ایموجی از پک">
               ${state.adsV3PackItems.map(item=>{
                 const active=ce&&String(ce.id)===String(item.custom_emoji_id||item.id);
                 const thumb=item.thumb_url?`<img src="${escapeHtml(item.thumb_url)}" alt="${escapeHtml(item.emoji||'emoji')}" loading="lazy">`:`<span>${escapeHtml(item.emoji||'✨')}</span>`;
                 return `<button type="button" class="nxf-ad-emj-pack-item ${active?'is-active':''}" data-action="ads-pick-pack-item" data-eid="${escapeHtml(String(item.custom_emoji_id||item.id))}" data-eglyph="${escapeHtml(item.emoji||'✨')}" data-ethumb="${escapeHtml(item.thumb_url||'')}" title="${escapeHtml(item.custom_emoji_id||'')}">${thumb}</button>`;
               }).join('')}
              </div>`
            :'')}
         </div>`;
        })():''}
       </div>

       <button type="button" class="nxf-ad-opt-card ${c.addProfile?'is-on':''}" data-action="ads-toggle-opt" data-opt="profile" aria-pressed="${c.addProfile?'true':'false'}">
        <div class="nxf-ad-opt-ico"><img src="${icoProfile}" alt=""></div>
        <div class="nxf-ad-opt-info">
         <strong>نمایه / لوگو پروفایل</strong>
         <small>نمایش آواتار کانال/ربات کنار تبلیغ · +30% روی CPM</small>
        </div>
        <span class="nxf-ad-switch ${c.addProfile?'is-on':''}"><i></i></span>
       </button>

       ${adTarget==='channel'?`
       <div class="nxf-ad-opt-card is-expand ${c.addBanner?'is-on':''}">
        <button type="button" class="nxf-ad-opt-top" data-action="ads-toggle-opt" data-opt="banner" aria-pressed="${c.addBanner?'true':'false'}">
         <div class="nxf-ad-opt-ico"><img src="${icoMedia}" alt=""></div>
         <div class="nxf-ad-opt-info">
          <strong>بنر تصویری (عکس)</strong>
          <small>+${c.bannerPct}% روی CPM · JPG/PNG · 16:9 · تا 5MB</small>
         </div>
         <span class="nxf-ad-switch ${c.addBanner?'is-on':''}"><i></i></span>
        </button>
        ${c.addBanner?`<div class="nxf-ad-opt-sub">
         <span class="nxf-ad-spec">JPG/PNG · نسبت 16:9 · حداقل عرض 640px · حداکثر 5MB</span>
         <div class="nxf-ad-tier-row">
          <button type="button" class="${c.bannerPct===50?'is-active':''}" data-action="ads-banner-pct" data-pct="50">+50% (استاندارد)</button>
          <button type="button" class="${c.bannerPct===80?'is-active':''}" data-action="ads-banner-pct" data-pct="80">+80% (پراولیت)</button>
         </div>
        </div>`:''}
       </div>

       <div class="nxf-ad-opt-card is-expand ${c.addVideo?'is-on':''}">
        <button type="button" class="nxf-ad-opt-top" data-action="ads-toggle-opt" data-opt="video" aria-pressed="${c.addVideo?'true':'false'}">
         <div class="nxf-ad-opt-emoji">🎬</div>
         <div class="nxf-ad-opt-info">
          <strong>ویدیوی تبلیغاتی</strong>
          <small>+${c.videoPct}% روی CPM · MP4 · 16:9 · تا 20MB</small>
         </div>
         <span class="nxf-ad-switch ${c.addVideo?'is-on':''}"><i></i></span>
        </button>
        ${c.addVideo?`<div class="nxf-ad-opt-sub">
         <span class="nxf-ad-spec">MP4 · نسبت 16:9 · 3 تا 60 ثانیه · حداکثر 20MB</span>
         <div class="nxf-ad-tier-row">
          <button type="button" class="${c.videoPct===70?'is-active':''}" data-action="ads-video-pct" data-pct="70">+70% (استاندارد)</button>
          <button type="button" class="${c.videoPct===100?'is-active':''}" data-action="ads-video-pct" data-pct="100">+100% (پراولیت)</button>
         </div>
        </div>`:''}
       </div>
       `:`<div class="nxf-ad-bot-note">در تبلیغ داخل ربات (Bot Ads)، عکس و ویدیو توسط تلگرام پشتیبانی نمی‌شود و فقط متن، ایموجی سفارشی و آواتار نمایش داده می‌شود.</div>`}
      </div>`
   }

   <div class="nxf-bs-stepper nxf-ads-stepper" role="tablist" aria-label="مراحل سفارش تبلیغات">
     <button type="button" class="nxf-bs-st ${adsStep===1?'is-active':(adsStep>1?'is-done':'')}" data-action="ads3-step" data-astep="1"><b>1</b><span>${adTarget==='search'?'هدف و کلمات':'هدف و متن'}</span></button>
     <i class="nxf-bs-st-line ${adsStep>1?'is-done':''}"></i>
     <button type="button" class="nxf-bs-st ${adsStep===2?'is-active':(adsStep>2?'is-done':'')}" data-action="ads3-step" data-astep="2"><b>2</b><span>بودجه و نمایش</span></button>
     <i class="nxf-bs-st-line ${adsStep>2?'is-done':''}"></i>
     <button type="button" class="nxf-bs-st ${adsStep===3?'is-active':''}" data-action="ads3-step" data-astep="3"><b>3</b><span>خلاصه و ثبت</span></button>
    </div>
    <section class="nxf-ad3-form">
    <div class="nxf-step-pane ${adsStep===1?'is-active':''}">
    <div class="nxf-ad3-flbl">لینک ${targetLabel} مقصد:</div>
    <label class="nxf-ad3-pill" for="nxf-ad3-link">
     <span>🔗</span>
     <input id="nxf-ad3-link" type="text" dir="ltr" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(destLink)}" placeholder="https://t.me/your_${adTarget==='bot'?'bot':'channel'}" autocomplete="off" spellcheck="false">
    </label>

    ${adTarget==='search'
     ?`<div class="nxf-ad3-flbl">کلمات کلیدی (1 تا 10 عبارت با کاما):</div>
      <label class="nxf-ad3-pill" for="nxf-ad3-kw">
       <span>🔎</span>
       <input id="nxf-ad3-kw" type="text" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(keywords)}" placeholder="مثلاً: آموزش، فروشگاه، تلگرام" autocomplete="off">
      </label>`
     :`<div class="nxf-ad3-flbl-row"><span>متن تبلیغ (یک پاراگراف):</span><small id="nxf-ad3-cnt" class="${charLen>160?'is-err':''}">${formatNumber(charLen)} / 160</small></div>
      <div class="nxf-ad3-textarea-wrap">
       <textarea id="nxf-ad3-text" rows="2" maxlength="160" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" placeholder="متن کوتاه و شفاف تبلیغ را بنویسید...">${escapeHtml(adText)}</textarea>
      </div>`
    }

    <div class="nxf-step-nav">
     <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-step-next" data-action="ads3-step" data-astep="2">
      <span>ادامه و تنظیم بودجه</span><span class="nxf-bs-arrow">←</span>
     </button>
    </div>
    </div>
    <div class="nxf-step-pane ${adsStep===2?'is-active':''}">
    <div class="nxf-ad3-flbl-row"><span>CPM پایه (حداقل 0.10 TON):</span><small>برای نمایش سریع‌تر افزایش دهید</small></div>
    <label class="nxf-ad3-pill" for="nxf-ad3-cpm">
     <span class="nxf-ad3-unit">TON</span>
     <input id="nxf-ad3-cpm" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="decimal" min="0.10" step="0.05" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(String(c.baseCpm))}" placeholder="0.10">
    </label>
    <div class="nxf-ad3-qbudgets nxf-ad-qcpm">
     ${[0.10,0.20,0.50,1.00].map(v=>`<button type="button" class="nxf-ad3-qbtn ${Math.abs(c.baseCpm-v)<0.001?'is-active':''}" data-action="ads-set-cpm" data-cpm="${v}">${v.toFixed(2)} TON</button>`).join('')}
    </div>

    <div class="nxf-ad3-flbl-row"><span>تعداد نمایش (Impressions):</span><small id="nxf-ad3-est">≈ ${formatNumber(c.totalToman)} تومان</small></div>
    <label class="nxf-ad3-pill" for="nxf-ad3-views">
     <span class="nxf-ad3-unit">نمایش</span>
     <input id="nxf-ad3-views" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" min="1000" step="1000" style="border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;" value="${escapeHtml(String(c.views))}" placeholder="عدد وارد کنید">
    </label>
    <div class="nxf-ad3-qbudgets">
     ${[10000,25000,50000,100000,250000].map(v=>`<button type="button" class="nxf-ad3-qbtn ${c.views===v?'is-active':''}" data-action="ads-set-views" data-views="${v}">${Math.round(v/1000)}K</button>`).join('')}
    </div>

    <div class="nxf-ad3-official-strip" role="note" aria-label="قوانین و حداقل‌های رسمی تبلیغات تلگرام">
     <div class="nxf-ad3-off-item"><small>حداقل CPM رسمی</small><strong>0.10 TON</strong><span>هر 1,000 نمایش</span></div>
     <div class="nxf-ad3-off-item"><small>حداقل بودجه کمپین</small><strong>1.00 TON</strong><span>≈ ${formatNumber(c.minViews)} نمایش</span></div>
     ${adTarget==='search'
      ?`<div class="nxf-ad3-off-item"><small>قالب واقعی سرچ</small><strong>بدون متن و مدیا</strong><span>فقط نام و آواتار واقعی</span></div>`
      :`<div class="nxf-ad3-off-item"><small>متن و مقصد مجاز</small><strong>160 کاراکتر</strong><span>فقط t.me یا @</span></div>`}
    </div>
    <div id="nxf-ad3-min-bar" class="nxf-ad3-min-bar ${c.belowMinTon?'is-warn':'is-ok'}">
     ${c.belowMinTon
      ?`<span>حداقل کمپین 1 TON است (حداقل ${formatNumber(c.minViews)} نمایش)</span><button type="button" class="nxf-ad3-min-fix" data-action="ads-set-min-ton">تنظیم روی 1 TON</button>`
      :`<span>✓ حداقل کمپین رسمی (1.00 TON) تأیید شده است</span>`}
    </div>
    <div class="nxf-step-nav is-dual">
     <button type="button" class="nxf-step-prev" data-action="ads3-step" data-astep="1">→ مرحله قبل</button>
     <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-step-next" data-action="ads3-step" data-astep="3">
      <span>ادامه و خلاصه سفارش</span><span class="nxf-bs-arrow">←</span>
     </button>
    </div>
    </div>
    <div class="nxf-step-pane ${adsStep===3?'is-active':''}">
     <div class="nxf-bs-picked-bar">
      <div class="nxf-bs-picked-info">
       <div><small>مقصد: ${escapeHtml(targetLabel)} · CPM ${escapeHtml(String(c.baseCpm))}</small><strong>${formatNumber(c.views)} نمایش · ${formatNumber(c.totalToman)} تومان</strong></div>
      </div>
      <button type="button" class="nxf-bs-change-btn" data-action="ads3-step" data-astep="2">ویرایش</button>
     </div>
    <div class="nxf-ad3-summary">
     <div class="nxf-ad3-srow"><span>CPM پایه</span><strong id="nxf-ad3-s-basecpm">${r100FmtTon(c.baseCpm)} TON</strong></div>
     ${adTarget==='search'
      ?`<div class="nxf-ad3-srow"><span>قالب واقعی تبلیغ سرچ</span><strong id="nxf-ad3-s-pct" class="nxf-ad-pct-hi">نام و آواتار واقعی (بدون افزونه)</strong></div>`
      :`<div class="nxf-ad3-srow"><span>مجموع افزونه‌های انتخاب‌شده</span><strong id="nxf-ad3-s-pct" class="nxf-ad-pct-hi">+${c.totalPct}%</strong></div>`}
     <div class="nxf-ad3-srow"><span>CPM نهایی</span><strong id="nxf-ad3-s-finalcpm">${r100FmtTon(c.finalCpm)} TON</strong></div>
     <div class="nxf-ad-formula-pill" id="nxf-ad3-formula" dir="ltr">${adTarget==='search'?`${r100FmtTon(c.baseCpm)} × (${formatNumber(c.views)} / 1,000) = ${r100FmtTon(c.totalTon)} TON`:`${r100FmtTon(c.baseCpm)} × (1 + ${(c.totalPct/100).toFixed(2)}) = ${r100FmtTon(c.finalCpm)} TON`}</div>
     <div class="nxf-ad3-srow"><span>تعداد نمایش</span><strong id="nxf-ad3-s-views">${formatNumber(c.views)} نمایش</strong></div>
     <div class="nxf-ad3-srow"><span>هزینه کل (TON)</span><strong id="nxf-ad3-s-ton">${r100FmtTon(c.totalTon)} TON</strong></div>
     <div class="nxf-ad3-srow is-total"><span>مبلغ نهایی (تومان)</span><strong id="nxf-ad3-s-tmn">${formatNumber(c.totalToman)} تومان</strong></div>
    </div>

    <div class="nxf-px-actions nxf-ad3-actions">
     <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="ads3-quick" data-id="${pid}" ${c.belowMinTon?'disabled':''}>
      <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${icoBolt}" alt="" aria-hidden="true">
      <span>خرید سریع</span>
     </button>
     <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="ads3-cart" data-id="${pid}" ${c.belowMinTon?'disabled':''}>
      <img class="nxf-px-btn-ico nxf-px-anim-cart" src="${icoCart}" alt="" aria-hidden="true">
      <span>افزودن به سبد خرید</span>
     </button>
    </div>
       </div>
</section>
  `;
 }

 return `<section class="nxf-px-page nxf-ad3-page" dir="rtl" aria-label="تبلیغات رسمی تلگرام">
  <div class="nxf-px-top-row">
   <button type="button" class="nxf-px-back" data-action="close-service" aria-label="بازگشت">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg>
    <span>بازگشت</span>
   </button>
  </div>
  ${tabsHtml}
  ${bodyHtml}
  
  ${tab==='ads'?(adTarget==='search'?`<section class="nxf-ad3-ref-card" dir="rtl" aria-label="تعرفه واقعی تبلیغ سرچ تلگرام">
   <div class="nxf-ad3-ref-head">
    <strong>تعرفه واقعی تبلیغ سرچ (Telegram Search Ads)</strong>
    <span>حداقل CPM: 0.10 TON</span>
   </div>
   <div class="nxf-ad3-ref-table" role="table">
    <div class="nxf-ad3-ref-row is-head"><span>قالب واقعی سرچ</span><span>1,000 نمایش</span><span>10,000 نمایش</span><span>ضریب</span></div>
    <div class="nxf-ad3-ref-row"><span>نام و آواتار واقعی کانال/ربات</span><b>0.10 TON</b><b>1.00 TON</b><small>0% · پایه</small></div>
   </div>
   <div class="nxf-ad3-ref-note">در نتایج جستجوی تلگرام هیچ متن تبلیغی (160 کاراکتر)، ایموجی سفارشی، لوگو/نمایه‌ی اضافه، بنر تصویری یا ویدیویی پشتیبانی نمی‌شود؛ فقط نتیجه واقعی کانال یا ربات بر اساس کلمات کلیدی نمایش داده می‌شود.</div>
  </section>`:`<section class="nxf-ad3-ref-card" dir="rtl" aria-label="تعرفه رسمی نمایش تبلیغات تلگرام">
   <div class="nxf-ad3-ref-head">
    <strong>تعرفه پایه رسمی Telegram Ads (حساب TON)</strong>
    <span>حداقل CPM: 0.10 TON</span>
   </div>
   <div class="nxf-ad3-ref-table" role="table">
    <div class="nxf-ad3-ref-row is-head"><span>نوع تبلیغ</span><span>1,000 نمایش</span><span>10,000 نمایش</span><span>ضریب</span></div>
    <div class="nxf-ad3-ref-row"><span>متنی ساده (پایه)</span><b>0.10 TON</b><b>1.00 TON</b><small>پایه</small></div>
    <div class="nxf-ad3-ref-row"><span>متن + لوگو/آواتار</span><b>0.13 TON</b><b>1.30 TON</b><small>+30%</small></div>
    <div class="nxf-ad3-ref-row"><span>متن + تصویر (16:9)</span><b>0.15–0.18 TON</b><b>1.50–1.80 TON</b><small>+50–80%</small></div>
    <div class="nxf-ad3-ref-row"><span>متن + ویدیو (MP4)</span><b>0.17–0.20 TON</b><b>1.70–2.00 TON</b><small>+70–100%</small></div>
    <div class="nxf-ad3-ref-row"><span>تصویر + ایموجی اختصاصی</span><b>0.23 TON</b><b>2.30 TON</b><small>+130%</small></div>
   </div>
   ${c.avatarIncludedFree?`<div class="nxf-ad3-ref-note is-free">✓ طبق قانون رسمی تلگرام، چون تصویر یا ویدیو انتخاب کرده‌اید، لوگو/آواتار هزینه اضافه (+30%) ندارد.</div>`:`<div class="nxf-ad3-ref-note">حداکثر متن 160 کاراکتر · تصویر تا 5 MB (JPEG/PNG) · ویدیو تا 20 MB (MP4، 3–60 ثانیه). در تبلیغ داخل ربات (Bot Ads) فقط متن، ایموجی و آواتار مجاز است و در تبلیغ سرچ فقط نام و آواتار واقعی نمایش داده می‌شود.</div>`}
  </section>`):''}
<section class="nxf-px-guarantee" aria-label="ضمانت تحویل سفارش">
   <div class="nxf-px-g-ico"><img class="nxf-px-anim-shield" src="${icoShield}" alt="" aria-hidden="true"></div>
   <p>کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند. در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.</p>
  </section>
 </section>`;
}
function r100AddVnCartItem(){
 const cat=state.vnCatalog||{countries:[],services:[]};
 const cIso=state.vnCountryIso||(cat.countries&&cat.countries[0]?.iso_code)||'';
 const sCode=state.vnServiceCode||(cat.services&&cat.services[0]?.service_code)||'telegram';
 if(!cIso){showToast('ابتدا کشور دارای موجودی را انتخاب کنید.');return;}
 const item={
  country_iso:cIso,
  service_code:sCode,
  quality_type:state.vnQualityType||'standard',
  quantity:Math.max(1,Number(state.vnQty)||1),
  special_number_id:Number(state.vnSpecialId)||0,
  product_id:Number(state.selectedProductByService?.numbers)||0,
 };
 state.vnCartItems=[...(state.vnCartItems||[]),item];
 state.numiMood='multi';
 state.numiBubble=`${formatNumber(item.quantity)} شماره به سبد اضافه شد`;
 r100ScheduleVnMultiQuote();
 renderStore();
}
async function r100ScheduleVnMultiQuote(){
 const items=state.vnCartItems||[];
 if(!items.length){state.vnMultiQuote=null;state.vnMultiQuoteError='';return;}
 try{
  const res=await api('/api/miniapp/numbers/multi-quote',{method:'POST',body:{items}});
  if(res&&res.ok){state.vnMultiQuote=res;state.vnMultiQuoteError='';}
 }catch(e){
  state.vnMultiQuote=null;
  state.vnMultiQuoteError=e.message||'خطا در استعلام قیمت گروهی';
 }
 if(state.page==='store'&&state.category==='numbers')renderStore();
}
async function r100SubmitVnMultiCheckout(){
 const items=state.vnCartItems||[];
 if(!items.length||state.vnBuying)return;
 state.vnBuying=true;state.vnSuccess=null;state.numiMood='loading';renderStore();
 try{
  const res=await api('/api/miniapp/numbers/orders/checkout',{
   method:'POST',
   body:{items,idempotency_key:`vn-${Date.now()}-${Math.random().toString(36).slice(2,8)}`},
  });
  if(res&&res.ok){
   state.vnCartItems=[];state.vnMultiQuote=null;
   state.vnOrders=[...(res.orders||[]),...(state.vnOrders||[])];
   state.vnSuccess=res.refunded_toman>0
    ?`سفارش ثبت شد؛ مبلغ ${formatMoney(res.refunded_toman,'تومان')} بابت بخش ناموفق به کیف پول بازگشت.`
    :'سفارش شماره‌ها با موفقیت ثبت و به کیف پول اعمال شد.';
   state.numiMood='success';state.numiBubble='سفارش شماره‌ها ثبت شد ✦';
   state.vnTab='manager';
  }
 }catch(e){
  state.numiMood='error';
  showToast(e.message||'خطا در پرداخت و ثبت سفارش شماره');
 }finally{
  state.vnBuying=false;
  if(state.page==='store'&&state.category==='numbers')renderStore();
 }
}
async function r100LoadVnAdmin(){
 try{
  const res=await api('/api/miniapp/admin/numbers/dashboard');
  if(res&&res.ok)state.vnAdminData=res;
 }catch(e){showToast(e.message||'خطا در بارگذاری پنل مدیریت شماره مجازی');}
 if(state.page==='store'&&state.category==='numbers')renderStore();
}
async function r100SaveVnAdminSettings(){
 try{
  const pct=$('#nxf-vn-adm-pct')?.value||'30';
  const maxQ=Number($('#nxf-vn-adm-maxq')?.value||10);
  await api('/api/miniapp/admin/numbers/settings',{
   method:'POST',
   body:{
    standard_enabled:true,
    non_reported_enabled:!!$('#nxf-vn-adm-nr')?.checked,
    non_reported_markup_percent:pct,
    special_enabled:!!$('#nxf-vn-adm-sp')?.checked,
    change_number_enabled:!!$('#nxf-vn-adm-chg')?.checked,
    max_qty_per_order:maxQ,
   },
  });
  showToast('تنظیمات قیمت‌گذاری NUMI ذخیره شد.');
  r100LoadVnData(true);
 }catch(e){showToast(e.message||'خطا در ذخیره تنظیمات');}
}
async function r100SaveVnAdminCountry(){
 try{
  await api('/api/miniapp/admin/numbers/countries',{
   method:'POST',
   body:{
    iso_code:$('#nxf-vn-adm-iso')?.value||'',
    name_fa:$('#nxf-vn-adm-cname')?.value||'',
    phone_code:$('#nxf-vn-adm-pcode')?.value||'',
    starting_price_toman:Number($('#nxf-vn-adm-cprice')?.value||0),
    enabled:true,in_stock:true,
   },
  });
  showToast('کشور ذخیره شد.');
  r100LoadVnAdmin();r100LoadVnData(true);
 }catch(e){showToast(e.message||'خطا در ذخیره کشور');}
}
async function r100SaveVnAdminProvider(){
 try{
  await api('/api/miniapp/admin/numbers/providers',{
   method:'POST',
   body:{
    code:$('#nxf-vn-adm-prcode')?.value||'',
    name:$('#nxf-vn-adm-prname')?.value||'',
    adapter_type:$('#nxf-vn-adm-prtype')?.value||'5sim',
    base_url:$('#nxf-vn-adm-prurl')?.value||'',
    api_key_env:$('#nxf-vn-adm-prenv')?.value||'',
    priority:Number($('#nxf-vn-adm-prprio')?.value||10),
    enabled:true,supports_otp:true,supports_change_number:true,
   },
  });
  showToast('تأمین‌کننده ذخیره شد.');
  r100LoadVnAdmin();r100LoadVnData(true);
 }catch(e){showToast(e.message||'خطا در ذخیره تأمین‌کننده');}
}
function r100ScheduleVnQuote(){
 const cat=state.vnCatalog||{};
 const prods=(state.products||[]).filter(p=>String(p.category||'').toLowerCase()==='numbers');
 const sel=r100PickSelected('numbers',prods);
 const pid=sel?Number(sel.id||0):0;
 if(!pid&&!state.vnCountryIso)return;
 api('/api/miniapp/numbers/quote',{method:'POST',body:{product_id:pid,quality_type:state.vnQualityType||'standard',special_number_id:Number(state.vnSpecialId)||0}})
  .then(res=>{if(res&&res.ok){state.vnQuote=res;state.vnQuoteError='';}if(state.page==='store'&&state.category==='numbers')renderStore();})
  .catch(e=>{state.vnQuote=null;state.vnQuoteError=e.message||'';if(state.page==='store'&&state.category==='numbers')renderStore();});
}
function r100RenderNumbers(svc,products){
 if(!state.vnCatalogLoaded&&!state.vnCatalogLoading)setTimeout(()=>r100LoadVnData(),0);
 const cat=state.vnCatalog||{provider_connected:false,provider_supports_non_reported:false,settings:{standard_enabled:true,non_reported_enabled:false,non_reported_markup_percent:'30',special_enabled:false,change_number_enabled:true,max_qty_per_order:10},countries:[],services:[],special_numbers:[]};
 const settings=cat.settings||{};
 const countries=Array.isArray(cat.countries)?cat.countries:[];
 const qNorm=String(state.vnCountryQuery||'').trim().toLowerCase();
 const filteredCountries=countries.filter(c=>!qNorm||String(c.name_fa||'').toLowerCase().includes(qNorm)||String(c.phone_code||'').includes(qNorm)||String(c.iso_code||'').toLowerCase().includes(qNorm));
 const vnServices=Array.isArray(cat.services)&&cat.services.length?cat.services:[{service_code:'telegram',name_fa:'تلگرام'},{service_code:'whatsapp',name_fa:'واتساپ'},{service_code:'instagram',name_fa:'اینستاگرام'},{service_code:'google',name_fa:'گوگل'}];
 const sel=r100PickSelected('numbers',products);
 const pid=sel?Number(sel.id||0):0;
 const liveProd=!!(sel&&sel.available&&sel.price_available&&!sel.activation_required);
 const allowNonReported=!!(settings.non_reported_enabled&&cat.provider_supports_non_reported);
 const allowSpecial=!!(settings.special_enabled&&Array.isArray(cat.special_numbers)&&cat.special_numbers.length>0);
 const markupPct=String(settings.non_reported_markup_percent||'30');
 const qType=state.vnQualityType||'standard';
 const finalPrice=state.vnQuote&&state.vnQuote.final_price_toman?formatMoney(state.vnQuote.final_price_toman,'تومان'):(sel&&sel.price_available?formatMoney(sel.price,sel.currency):'نیازمند تأیید تأمین‌کننده و قیمت');
 const canBuy=!!(liveProd&&cat.provider_connected&&!state.vnBuying);
 const isAdmin=!!(state.bootstrap?.user?.is_admin);
 const tab=state.vnTab||'buy';
 const orders=Array.isArray(state.vnOrders)?state.vnOrders:[];
 const activeOrd=orders.find(o=>Number(o.id)===Number(state.vnActiveOrderId))||null;

 return `<section class="nxf-page nxf-vn-wrap" aria-label="شماره مجازی نکس‌فای">
  <header class="nxf-vn-header">
   <button type="button" class="nxf-vn-dia-btn" style="padding:6px 10px;border-radius:12px;font:800 11px/1.3 inherit" data-action="back" aria-label="بازگشت">${icons.back}<span>بازگشت</span></button>
   <div class="nxf-dia-head-title">
    <h1>شماره مجازی</h1>
    <small>NUMI · خرید چندتایی، صندوق پیامک و مدیریت نشست</small>
   </div>
   <span class="nxf-vn-status ${cat.provider_connected?'is-ok':''}">${cat.provider_connected?'تأمین‌کننده متصل':'در انتظار اتصال Provider'}</span>
  </header>

  <section class="nxf-vn-hero" aria-label="شخصیت NUMI">
   <div class="nxf-vn-hero-copy">
    <span class="nxf-vn-pill">✦ NUMI · نگهبان شماره مجازی نکس‌فای</span>
    <h2>خرید تک و چندتایی شماره مجازی</h2>
    <p>${escapeHtml(state.numiBubble||'کشور، سرویس، نوع شماره و تعداد موردنظرت رو انتخاب کن.')}</p>
   </div>
  </section>

  <div class="nxf-vn-tabs" role="tablist" aria-label="بخش‌های NUMI">
   <button type="button" class="nxf-vn-dia-btn nxf-vn-tab ${tab==='buy'?'is-selected':''}" data-action="vn-tab" data-tab="buy">خرید شماره</button>
   <button type="button" class="nxf-vn-dia-btn nxf-vn-tab ${tab==='manager'?'is-selected':''}" data-action="vn-tab" data-tab="manager">شماره‌های من (${formatNumber(orders.length)})</button>
   ${isAdmin?`<button type="button" class="nxf-vn-dia-btn nxf-vn-tab ${tab==='admin'?'is-selected':''}" data-action="vn-tab" data-tab="admin">مدیریت NUMI</button>`:''}
  </div>

  ${state.vnSuccess?`<div class="nxf-prem-success-banner" role="status"><span>${escapeHtml(state.vnSuccess)}</span></div>`:''}

  ${tab==='buy'?`
   <section class="nxf-vn-card" aria-label="انتخاب کشور">
    <h3 class="nxf-vn-step-title">1. انتخاب کشور</h3>
    <input class="nxf-vn-search" type="search" data-vn-search="1" value="${escapeHtml(state.vnCountryQuery)}" placeholder="جست‌وجوی نام یا کد کشور (مثلاً +1 یا آمریکا)">
    ${filteredCountries.length?`
     <div class="nxf-vn-countries">
      ${filteredCountries.slice(0,10).map(c=>{
       const hasStock=!!c.in_stock;
       const isSel=state.vnCountryIso===c.iso_code;
       return `<button type="button" class="nxf-vn-dia-btn ${isSel?'is-selected':''}" data-action="vn-country" data-iso="${escapeHtml(c.iso_code)}" ${hasStock?'':'disabled'}>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:4px">
         <strong style="font-size:12px">${escapeHtml(c.flag_emoji||'🌐')} ${escapeHtml(c.name_fa)}</strong>
         <small style="font-size:10px;color:var(--nxf-tok-text-muted)">${escapeHtml(c.phone_code)}</small>
        </div>
        <small style="display:block;margin-top:4px;font-size:10.5px">${hasStock?(c.starting_price_toman>0?`شروع از ${formatMoney(c.starting_price_toman,'تومان')}`:'موجود'):'ناموجود'}</small>
       </button>`;
      }).join('')}
     </div>
    `:`<div class="nxf-empty" style="padding:12px">در حال حاضر کشوری با موجودی تأییدشده توسط تأمین‌کننده فعال نشده است.</div>`}
   </section>

   <section class="nxf-vn-card" aria-label="انتخاب سرویس">
    <h3 class="nxf-vn-step-title">2. انتخاب سرویس</h3>
    <div class="nxf-vn-services">
     ${vnServices.map(s=>{
      const isSel=state.vnServiceCode===s.service_code;
      return `<button type="button" class="nxf-vn-dia-btn ${isSel?'is-selected':''}" data-action="vn-service" data-code="${escapeHtml(s.service_code)}">
       <strong style="font-size:12px">📱 ${escapeHtml(s.name_fa)}</strong>
      </button>`;
     }).join('')}
    </div>
    ${products.length?`
     <div class="nxf-pkg-list" style="margin-top:4px">
      ${products.map(p=>{
       const isSel=sel&&Number(sel.id)===Number(p.id);
       const live=!!(p.available&&p.price_available&&!p.activation_required);
       return `<button type="button" class="nxf-vn-dia-btn ${isSel?'is-selected':''}" data-action="svc-select" data-svc="numbers" data-id="${Number(p.id)}">
        <div class="nxf-pkg-card-row"><strong>${escapeHtml(p.name)}</strong><span class="nxf-card-tag ${live?'is-live':'is-draft'}">${live?'موجود':'پیش‌نویس'}</span></div>
        <small>${p.price_available?formatMoney(p.price,p.currency):'قیمت پس از تأیید تأمین'}</small>
       </button>`;
      }).join('')}
     </div>
    `:''}
   </section>

   <section class="nxf-vn-card" aria-label="نوع شماره و خرید چندتایی">
    <h3 class="nxf-vn-step-title">3. نوع شماره و تعداد</h3>
    <div class="nxf-vn-qualities">
     <button type="button" class="nxf-vn-dia-btn ${qType==='standard'?'is-selected':''}" data-action="vn-quality" data-quality="standard">
      <div class="nxf-pkg-card-row"><strong>Standard — شماره استاندارد</strong><span class="nxf-card-tag is-live">پایه</span></div>
      <small>شماره استاندارد مطابق مشخصات تأمین‌کننده</small>
     </button>
     ${allowNonReported?`
      <button type="button" class="nxf-vn-dia-btn ${qType==='non_reported'?'is-selected':''}" data-action="vn-quality" data-quality="non_reported">
       <div class="nxf-pkg-card-row"><strong>Non-Reported — گزارش‌نشده</strong><span class="nxf-card-tag is-live">+${escapeHtml(markupPct)}٪</span></div>
       <small>فقط بر اساس معیار تأمین‌کننده (بدون تضمین دائمی مسدودنشدن)</small>
      </button>
     `:''}
     ${allowSpecial?`
      <button type="button" class="nxf-vn-dia-btn ${qType==='special'?'is-selected':''}" data-action="vn-quality" data-quality="special">
       <div class="nxf-pkg-card-row"><strong>Special Numbers — شماره‌های ویژه</strong><span class="nxf-card-tag is-live">${formatNumber(cat.special_numbers.length)} عدد</span></div>
       <small>شماره‌های رند و کمیاب با قیمت مستقل</small>
      </button>
     `:''}
    </div>
    <div class="nxf-vn-qty-row">
     <span style="font-size:11.5px;font-weight:800">تعداد:</span>
     ${[1,2,5,10].map(q=>`<button type="button" class="nxf-vn-dia-btn nxf-vn-qty-pill ${Number(state.vnQty)===q?'is-selected':''}" data-action="vn-qty" data-qty="${q}">${formatNumber(q)} شماره</button>`).join('')}
     <button type="button" class="nxf-vn-dia-btn nxf-vn-qty-pill" data-action="vn-add-item">+ افزودن به سبد ترکیبی</button>
    </div>
   </section>

   ${Array.isArray(state.vnCartItems)&&state.vnCartItems.length?`
    <section class="nxf-vn-card" aria-label="سبد خرید ترکیبی شماره">
     <h3 class="nxf-vn-step-title">سبد خرید چندتایی شماره (${formatNumber(state.vnCartItems.length)} ردیف)</h3>
     <div class="nxf-vn-cart-list">
      ${state.vnCartItems.map((it,idx)=>`
       <div class="nxf-vn-cart-row">
        <span>${escapeHtml(it.country_iso)} · ${escapeHtml(it.service_code)} · ${escapeHtml(it.quality_type)} × ${formatNumber(it.quantity)}</span>
        <button type="button" class="nxf-vn-dia-btn" style="padding:4px 8px;font-size:10.5px" data-action="vn-del-item" data-idx="${idx}">حذف</button>
       </div>
      `).join('')}
     </div>
     ${state.vnMultiQuote?`
      <div class="nxf-prem-sum-row"><span>جمع کل</span><strong>${formatMoney(state.vnMultiQuote.subtotal_toman,'تومان')}</strong></div>
      ${state.vnMultiQuote.discount_toman>0?`<div class="nxf-prem-sum-row"><span>تخفیف خرید چندتایی</span><strong>−${formatMoney(state.vnMultiQuote.discount_toman,'تومان')}</strong></div>`:''}
      <div class="nxf-prem-sum-total"><span>مبلغ نهایی گروهی</span><strong>${formatMoney(state.vnMultiQuote.final_price_toman,'تومان')}</strong></div>
     `:''}
     ${state.vnMultiQuoteError?`<div class="nxf-field-error">${escapeHtml(state.vnMultiQuoteError)}</div>`:''}
     <button type="button" class="nxf-vn-dia-btn nxf-vn-buy-btn ${state.vnBuying?'is-loading':''}" data-action="vn-multi-checkout" ${(cat.provider_connected&&state.vnMultiQuote&&!state.vnBuying)?'':'disabled'}>
      ${state.vnBuying?'<span class="nxf-dia-spinner" aria-hidden="true"></span><span>در حال تخصیص…</span>':'<span>پرداخت یک‌باره و دریافت شماره‌ها</span>'}
     </button>
    </section>
   `:''}

   ${sel?`<div class="nxf-gft-card-layer">${r100SvcFormSection(sel,'کشور و کاربرد موردنظر')}</div>`:''}

   <section class="nxf-prem-summary" aria-label="تأیید خرید تکی شماره مجازی">
    <div class="nxf-prem-sum-row"><span>نوع شماره</span><strong>${qType==='non_reported'?'گزارش‌نشده (Non-Reported)':(qType==='special'?'شماره ویژه':'استاندارد (Standard)')}</strong></div>
    <div class="nxf-prem-sum-total"><span>مبلغ نهایی سرور</span><strong>${escapeHtml(finalPrice)}</strong></div>
    ${state.vnQuoteError?`<div class="nxf-field-error">${escapeHtml(state.vnQuoteError)}</div>`:''}
    <div class="nxf-prem-actions">
     <button type="button" class="nxf-vn-dia-btn nxf-vn-buy-btn ${state.vnBuying?'is-loading':''}" data-action="svc-buy-now" data-id="${pid}" ${canBuy?'':'disabled'}>
      ${state.vnBuying?'<span class="nxf-dia-spinner" aria-hidden="true"></span><span>در حال بررسی…</span>':'<span>خرید و دریافت شماره</span>'}
     </button>
    </div>
    ${!cat.provider_connected?'<small style="font-size:10.5px;color:var(--nxf-tok-warn)">تأمین‌کننده زنده شماره مجازی هنوز به این سرور متصل نشده است؛ امکان خرید بدون موجودی واقعی غیرفعال است.</small>':''}
   </section>
  `:''}

  ${tab==='manager'?`
   ${activeOrd?`
    <section class="nxf-vn-card" aria-label="مدیریت اختصاصی شماره">
     <div class="nxf-vn-detail-head">
      <strong style="direction:ltr;font-size:14px">${escapeHtml(activeOrd.phone_number||'در انتظار تخصیص')}</strong>
      <button type="button" class="nxf-vn-dia-btn" style="padding:5px 10px;font-size:11px" data-action="vn-close-order">بازگشت به فهرست</button>
     </div>
     <div class="nxf-prem-sum-row"><span>کشور / سرویس</span><strong>${escapeHtml(activeOrd.country_iso)} · ${escapeHtml(activeOrd.service_code)}</strong></div>
     <div class="nxf-prem-sum-row"><span>وضعیت چرخه عمر</span><strong>${escapeHtml(activeOrd.status)}</strong></div>

     <h4 style="margin:6px 0 2px;font-size:12.5px;color:#45105F">صندوق پیامک واقعی (Message Inbox)</h4>
     <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button type="button" class="nxf-vn-dia-btn" style="padding:6px 10px;font-size:11px" data-action="vn-otp-refresh" data-id="${Number(activeOrd.id)}">بررسی پیامک جدید</button>
      <button type="button" class="nxf-vn-dia-btn ${state.vnAutoPollOn?'is-selected':''}" style="padding:6px 10px;font-size:11px" data-action="vn-auto-poll">${state.vnAutoPollOn?'توقف بررسی خودکار':'بررسی خودکار 8ث'}</button>
      ${activeOrd.phone_number?`<button type="button" class="nxf-vn-dia-btn" style="padding:6px 10px;font-size:11px" data-action="vn-copy" data-copy="${escapeHtml(activeOrd.phone_number)}">کپی شماره</button>`:''}
     </div>
     ${state.vnActiveInbox&&Array.isArray(state.vnActiveInbox.messages)&&state.vnActiveInbox.messages.length?`
      <div class="nxf-vn-cart-list">
       ${state.vnActiveInbox.messages.map(m=>`
        <div class="nxf-vn-sms-item ${m.is_new?'is-new':''}">
         <div style="display:flex;justify-content:space-between;gap:6px">
          <strong>${escapeHtml(m.sender||'سرویس')}</strong>
          <small>${escapeHtml(m.received_at||'')}</small>
         </div>
         <div>${escapeHtml(m.message_text||'')}</div>
         ${m.otp_code?`<div style="display:flex;align-items:center;justify-content:space-between"><strong style="direction:ltr">OTP: ${escapeHtml(m.otp_code)}</strong><button type="button" class="nxf-vn-dia-btn" style="padding:4px 8px;font-size:10.5px" data-action="vn-copy" data-copy="${escapeHtml(m.otp_code)}">کپی کد</button></div>`:''}
        </div>
       `).join('')}
      </div>
     `:'<small style="font-size:11px;color:var(--nxf-tok-text-muted)">در انتظار پیامک</small>'}

     <h4 style="margin:8px 0 2px;font-size:12.5px;color:#45105F">مدیریت نشست حساب مقصد (مستقل از پیامک)</h4>
     <small style="font-size:10.5px;color:var(--nxf-tok-text-muted)">دریافت پیامک یا انقضای شماره به معنای ورود یا خروج از حساب مقصد نیست.</small>
     <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button type="button" class="nxf-vn-dia-btn" style="padding:6px 10px;font-size:11px" data-action="vn-session-check" data-id="${Number(activeOrd.id)}">بررسی وضعیت نشست</button>
      <button type="button" class="nxf-vn-dia-btn" style="padding:6px 10px;font-size:11px" data-action="vn-session-logout" data-id="${Number(activeOrd.id)}">درخواست خروج</button>
     </div>
     ${state.vnSessionInfo?`<div class="nxf-vn-sms-item"><strong>وضعیت: ${escapeHtml(state.vnSessionInfo.status)}</strong><small>${escapeHtml(state.vnSessionInfo.detail||'')}</small>${state.vnSessionInfo.manual_guide?`<small>${escapeHtml(state.vnSessionInfo.manual_guide)}</small>`:''}</div>`:''}

     <h4 style="margin:8px 0 2px;font-size:12.5px;color:#45105F">تعویض شماره و پشتیبانی</h4>
     <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button type="button" class="nxf-vn-dia-btn" style="padding:6px 10px;font-size:11px" data-action="vn-change-number" data-id="${Number(activeOrd.id)}">درخواست تعویض شماره (Change Number)</button>
     </div>
     <input id="nxf-vn-sup-msg" class="nxf-vn-input" type="text" placeholder="شرح مشکل برای ثبت تیکت پشتیبانی (بدون ارسال کد ورود)">
     <button type="button" class="nxf-vn-dia-btn" style="padding:7px 12px;font-size:11px" data-action="vn-support-send" data-id="${Number(activeOrd.id)}">ثبت تیکت پشتیبانی این شماره</button>
    </section>
   `:`
    <section class="nxf-vn-card" aria-label="فهرست شماره‌های من">
     <h3 class="nxf-vn-step-title">مدیر شماره‌های NUMI</h3>
     ${orders.length?orders.map(ord=>`
      <div class="nxf-vn-inbox">
       <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <strong style="direction:ltr;font-size:13px">${escapeHtml(ord.phone_number||'در انتظار تخصیص')}</strong>
        <span class="nxf-vn-status ${ord.otp_code?'is-ok':''}">${escapeHtml(ord.status||'Waiting for SMS')}</span>
       </div>
       <small style="font-size:10.5px;color:var(--nxf-tok-text-muted)">${escapeHtml(ord.country_iso)} · ${escapeHtml(ord.service_code)} · ${escapeHtml(ord.quality_type)} · ${escapeHtml(ord.created_at||'')}</small>
       <button type="button" class="nxf-vn-dia-btn" style="padding:6px 12px;font-size:11px" data-action="vn-open-order" data-id="${Number(ord.id)}">مدیریت شماره و صندوق پیامک</button>
      </div>
     `).join(''):'<div class="nxf-empty">هنوز شماره مجازی فعالی ثبت نشده است.</div>'}
    </section>
   `}
  `:''}

  ${tab==='admin'&&isAdmin?`
   <section class="nxf-vn-card" aria-label="مرکز کنترل مدیریت NUMI">
    <h3 class="nxf-vn-step-title">پنل مدیریت NUMI</h3>
    ${state.vnAdminData?`
     <div class="nxf-vn-admin-grid">
      <div class="nxf-vn-kpi"><strong>${formatNumber(state.vnAdminData.metrics?.total_orders||0)}</strong><span>کل شماره‌ها</span></div>
      <div class="nxf-vn-kpi"><strong>${formatNumber(state.vnAdminData.metrics?.total_sms||0)}</strong><span>پیامک‌ها</span></div>
      <div class="nxf-vn-kpi"><strong>${formatMoney(state.vnAdminData.metrics?.revenue_toman||0,'تومان')}</strong><span>درآمد ثبت‌شده</span></div>
     </div>
    `:''}
    <h4 style="margin:6px 0 2px;font-size:12px">تنظیمات قیمت و کیفیت</h4>
    <div class="nxf-vn-form-row">
     <input id="nxf-vn-adm-pct" class="nxf-vn-input" type="text" value="${escapeHtml(markupPct)}" placeholder="درصد Non-Reported (30)">
     <input id="nxf-vn-adm-maxq" class="nxf-vn-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="${Number(settings.max_qty_per_order||10)}" placeholder="حداکثر تعداد گروهی">
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11px">
     <label><input id="nxf-vn-adm-nr" type="checkbox" ${settings.non_reported_enabled?'checked':''}> Non-Reported</label>
     <label><input id="nxf-vn-adm-sp" type="checkbox" ${settings.special_enabled?'checked':''}> Special</label>
     <label><input id="nxf-vn-adm-chg" type="checkbox" ${settings.change_number_enabled?'checked':''}> تعویض شماره</label>
    </div>
    <button type="button" class="nxf-vn-dia-btn" style="padding:7px 12px;font-size:11px" data-action="vn-adm-save-settings">ذخیره تنظیمات قیمت</button>

    <h4 style="margin:8px 0 2px;font-size:12px">افزودن / ویرایش کشور</h4>
    <div class="nxf-vn-form-row">
     <input id="nxf-vn-adm-iso" class="nxf-vn-input" type="text" placeholder="ISO (مثلاً US)">
     <input id="nxf-vn-adm-cname" class="nxf-vn-input" type="text" placeholder="نام فارسی (آمریکا)">
     <input id="nxf-vn-adm-pcode" class="nxf-vn-input" type="text" placeholder="کد (+1)">
     <input id="nxf-vn-adm-cprice" class="nxf-vn-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" placeholder="قیمت پایه (تومان)">
    </div>
    <button type="button" class="nxf-vn-dia-btn" style="padding:7px 12px;font-size:11px" data-action="vn-adm-save-country">ذخیره کشور</button>

    <h4 style="margin:8px 0 2px;font-size:12px">افزودن / ویرایش تأمین‌کننده (Provider)</h4>
    <div class="nxf-vn-form-row">
     <input id="nxf-vn-adm-prcode" class="nxf-vn-input" type="text" placeholder="کد (مثلاً 5sim)">
     <input id="nxf-vn-adm-prname" class="nxf-vn-input" type="text" placeholder="نام نمایشی">
     <input id="nxf-vn-adm-prtype" class="nxf-vn-input" type="text" placeholder="نوع (5sim / sms_activate)">
     <input id="nxf-vn-adm-prurl" class="nxf-vn-input" type="text" placeholder="Base URL">
     <input id="nxf-vn-adm-prenv" class="nxf-vn-input" type="text" placeholder="نام متغیر محیطی کلید API">
     <input id="nxf-vn-adm-prprio" class="nxf-vn-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="10" placeholder="اولویت">
    </div>
    <button type="button" class="nxf-vn-dia-btn" style="padding:7px 12px;font-size:11px" data-action="vn-adm-save-provider">ذخیره تأمین‌کننده</button>
   </section>
  `:''}
 </section>`;
}
function r100VpnQrSvg(text){
 // Deterministic visual matrix generated directly from real config_uri bytes
 const s=String(text||'');
 if(!s)return '';
 const size=21;
 let h=2166136261;
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
 const cells=[];
 const finder=(ox,oy)=>{
  for(let y=0;y<7;y++)for(let x=0;x<7;x++){
   const on=(x===0||x===6||y===0||y===6||(x>=2&&x<=4&&y>=2&&y<=4));
   if(on)cells.push(`<rect x="${(ox+x)*6}" y="${(oy+y)*6}" width="6" height="6" fill="#45105F"/>`);
  }
 };
 finder(0,0);finder(size-7,0);finder(0,size-7);
 for(let y=0;y<size;y++){
  for(let x=0;x<size;x++){
   if((x<8&&y<8)||(x>=size-8&&y<8)||(x<8&&y>=size-8))continue;
   const ch=s.charCodeAt((y*size+x)%s.length);
   if(((ch^(h>>>((x+y)%16)))&1)===1){
    cells.push(`<rect x="${x*6}" y="${y*6}" width="6" height="6" fill="#45105F"/>`);
   }
  }
 }
 return `<svg width="132" height="132" viewBox="0 0 ${size*6} ${size*6}" aria-label="QR Code کانفیگ واقعی">${cells.join('')}</svg>`;
}
async function r100VpnLoadCatalog(force=false){
 if(state.vpnCatalogLoading)return;
 if(state.vpnCatalogLoaded&&!force)return;
 state.vpnCatalogLoading=true;state.vpnCatalogError='';
 try{
  const res=await api('/api/miniapp/vpn/catalog');
  state.vpnCatalog=res;state.vpnCatalogLoaded=true;
 }catch(e){
  state.vpnCatalogError=e.message||'دریافت کاتالوگ سرور و پلن انجام نشد.';
  state.vyraState='error';state.vyraBubble=state.vpnCatalogError;
 }finally{
  state.vpnCatalogLoading=false;
  if(state.page==='store'&&state.category==='configs')renderStore();
 }
}
async function r100VpnLoadSubs(force=false){
 if(state.vpnSubsLoaded&&!force)return;
 try{
  const res=await api('/api/miniapp/vpn/subscriptions');
  state.vpnSubs=res.subscriptions||[];
  state.vpnNotifs=res.notifications||[];
  state.vpnSubsLoaded=true;
  if(state.vpnSubs.some(s=>s.status==='active')){state.vyraState='config_delivered';}
 }catch(e){
  showToast(e.message||'دریافت اشتراک‌ها انجام نشد.');
 }finally{
  if(state.page==='store'&&state.category==='configs')renderStore();
 }
}
async function r100VpnLoadAdmin(force=false){
 if(state.vpnAdminBusy)return;
 if(state.vpnAdminData&&!force)return;
 state.vpnAdminBusy=true;
 try{
  state.vpnAdminData=await api('/api/miniapp/admin/vpn/dashboard');
 }catch(e){
  showToast(e.message||'دسترسی مدیریت در دسترس نیست.');
 }finally{
  state.vpnAdminBusy=false;
  if(state.page==='store'&&state.category==='configs')renderStore();
 }
}
async function r100VpnCheckout(singlePlanId){
 if(state.vpnBuying)return;
 const items=state.vpnCart.length?state.vpnCart:(singlePlanId?[{plan_id:singlePlanId,quantity:1}]:[]);
 if(!items.length){showToast('ابتدا یک پلن را انتخاب کنید.');return}
 state.vpnBuying=true;state.vpnError='';state.vpnSuccess='';state.vyraState='loading';state.vyraBubble='در حال بررسی ظرفیت سرور و ثبت سفارش…';
 renderStore();
 try{
  const idem='vpn-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
  const res=await api('/api/miniapp/vpn/checkout',{method:'POST',body:{items,payment_method:'wallet',idempotency_key:idem}});
  state.vpnCart=[];
  state.vpnSubsLoaded=false;
  const subs=res.subscriptions||[];
  const anyActive=subs.some(s=>s.status==='active');
  const anyFailed=subs.some(s=>s.status==='provisioning_failed');
  state.vyraState=anyActive?'config_delivered':(anyFailed?'error':'purchase_success');
  state.vpnSuccess=anyActive?'پرداخت انجام شد و کانفیگ شما آماده و فعال شد.':'سفارش ثبت و پرداخت شد؛ وضعیت اشتراک‌ها در بخش «کانفیگ‌های من» قابل مشاهده است.';
  state.vyraBubble=state.vpnSuccess;
  state.vpnTab='my_configs';
  await r100VpnLoadSubs(true);
 }catch(e){
  state.vpnError=e.message||'خطا در ثبت سفارش کانفیگ.';
  state.vyraState='error';state.vyraBubble=state.vpnError;
  showToast(state.vpnError);
 }finally{
  state.vpnBuying=false;
  renderStore();
 }
}
async function r100VpnRenew(subId){
 if(!subId)return;
 try{
  state.vyraState='loading';renderStore();
  await api(`/api/miniapp/vpn/subscriptions/${subId}/renew`,{method:'POST',body:{idempotency_key:'ren-'+subId+'-'+Date.now()}});
  state.vyraState='config_delivered';state.vpnSuccess='اشتراک با موفقیت تمدید شد.';
  showToast('اشتراک با موفقیت تمدید شد.');
  await r100VpnLoadSubs(true);
 }catch(e){
  state.vyraState='error';showToast(e.message||'تمدید انجام نشد.');
  renderStore();
 }
}
async function r100VpnAdminSaveServer(){
 const name=String($('#nxf-vpn-adm-sname')?.value||'').trim(),cc=String($('#nxf-vpn-adm-scc')?.value||'').trim().toUpperCase(),ptype=String($('#nxf-vpn-adm-sptype')?.value||'manual'),cap=Number($('#nxf-vpn-adm-scap')?.value||100);
 try{
  await api('/api/miniapp/admin/vpn/servers',{method:'POST',body:{name,country_code:cc,country_name:cc,protocols:['VLESS','VMess','Trojan','WireGuard'],provider_type:ptype,capacity_total:cap,health_status:'online',sale_enabled:true}});
  showToast('سرور با موفقیت ثبت شد.');
  state.vpnCatalogLoaded=false;await r100VpnLoadAdmin(true);await r100VpnLoadCatalog(true);
 }catch(e){showToast(e.message||'خطا در ثبت سرور');}
}
async function r100VpnAdminSavePlan(){
 const name=String($('#nxf-vpn-adm-pname')?.value||'').trim(),proto=String($('#nxf-vpn-adm-pproto')?.value||'VLESS'),days=Number($('#nxf-vpn-adm-pdays')?.value||30),gb=Number($('#nxf-vpn-adm-pgb')?.value||50),devs=Number($('#nxf-vpn-adm-pdevs')?.value||2),price=Number($('#nxf-vpn-adm-pprice')?.value||0);
 try{
  await api('/api/miniapp/admin/vpn/plans',{method:'POST',body:{name,protocol:proto,duration_days:days,traffic_gb:gb,device_limit:devs,price_toman:price,active:true}});
  showToast('پلن جدید ذخیره شد.');
  state.vpnCatalogLoaded=false;await r100VpnLoadAdmin(true);await r100VpnLoadCatalog(true);
 }catch(e){showToast(e.message||'خطا در ثبت پلن');}
}
async function r100VpnAdminDeliver(subId){
 const uri=String($('#nxf-vpn-adm-uri-'+subId)?.value||'').trim();
 try{
  await api(`/api/miniapp/admin/vpn/subscriptions/${subId}/deliver`,{method:'POST',body:{config_uri:uri}});
  showToast('کانفیگ اشتراک ثبت و فعال شد.');
  await r100VpnLoadAdmin(true);
 }catch(e){showToast(e.message||'خطا در تحویل اشتراک');}
}
function r100VpnInstallGuideHtml(proto,osKey){
 const p=String(proto||'VLESS');
 const apps={
  android:p==='WireGuard'?{app:'WireGuard (Google Play)',steps:['برنامه رسمی WireGuard را از Google Play نصب کنید.','کانفیگ یا QR Code را اسکن/وارد کنید.','کلید اتصال را فعال کنید.']}:{app:'v2rayNG / Hiddify (منبع رسمی GitHub/Google Play)',steps:['کانفیگ کپی‌شده را با دکمه + و Import from Clipboard وارد کنید یا QR را اسکن کنید.','پروفایل اضافه‌شده را انتخاب و دکمه اتصال پایین صفحه را بزنید.']},
  ios:p==='WireGuard'?{app:'WireGuard (App Store)',steps:['برنامه WireGuard را از App Store نصب کنید.','Create from QR Code را بزنید و مجوز VPN را تایید کنید.']}:{app:'Streisand / V2Box (App Store)',steps:['برنامه Streisand یا V2Box را از App Store نصب کنید.','از بخش + گزینه Import from Clipboard یا اسکن QR را بزنید.','اتصال را فعال و دسترسی VPN را تایید کنید.']},
  windows:{app:p==='WireGuard'?'WireGuard for Windows':'v2rayN / Hiddify Desktop',steps:['نسخه رسمی ویندوز را دریافت و اجرا کنید.','کانفیگ را Paste یا فایل را Import کنید و System Proxy / TUN را فعال نمایید.']},
  macos:{app:p==='WireGuard'?'WireGuard (Mac App Store)':'V2Box / Hiddify macOS',steps:['برنامه سازگار را نصب و باز کنید.','کانفیگ کپی‌شده را Import و اتصال را برقرار کنید.']}
 }[osKey||'android'];
 return `<div class="nxf-vpn-sub-card" style="margin-top:6px">
  <div style="display:flex;flex-wrap:wrap;gap:5px">
   ${[['android','اندروید'],['ios','آیفون'],['windows','ویندوز'],['macos','مک']].map(([k,lbl])=>`<button type="button" class="nxf-vpn-dia-btn ${osKey===k?'is-selected':''}" data-action="vpn-guide-os" data-os="${k}">${lbl}</button>`).join('')}
  </div>
  <strong style="font-size:12px;color:#45105F">برنامه سازگار (${escapeHtml(p)}): ${escapeHtml(apps.app)}</strong>
  <ol style="margin:0;padding-right:18px;font-size:11px;color:#524461;line-height:1.7">${apps.steps.map(st=>`<li>${escapeHtml(st)}</li>`).join('')}</ol>
 </div>`;
}
function r100RenderConfigs(svc,products){
 if(!state.vpnCatalogLoaded&&!state.vpnCatalogLoading)setTimeout(()=>r100VpnLoadCatalog(),0);
 const cat=state.vpnCatalog||{countries:[],servers:[],plans:[]};
 const plans=Array.isArray(cat.plans)?cat.plans:[];
 const countries=Array.isArray(cat.countries)?cat.countries:[];
 const isAdmin=!!state.bootstrap?.user?.is_admin;
 const tab=state.vpnTab||'store';

 const protos=[...new Set(plans.map(p=>p.protocol).filter(Boolean))];
 const filteredPlans=plans.filter(p=>(state.vpnCountry==='all'||p.country_code===state.vpnCountry)&&(state.vpnProtocol==='all'||p.protocol===state.vpnProtocol));
 const selPlan=filteredPlans.find(p=>Number(p.id)===Number(state.selectedProductByService.configs))||filteredPlans.find(p=>p.available)||filteredPlans[0]||null;
 const selId=selPlan?Number(selPlan.id):0;
 const cartTotal=state.vpnCart.reduce((acc,it)=>{const p=plans.find(x=>Number(x.id)===it.plan_id);return acc+(p?Number(p.final_price_toman||0)*it.quantity:0);},0);
 const summaryTotal=state.vpnCart.length?cartTotal:(selPlan?Number(selPlan.final_price_toman||0):0);
 const canBuy=state.vpnCart.length?cartTotal>0:!!(selPlan&&selPlan.available);

 return `<section class="nxf-page nxf-vpn-wrap ${state.vpnCalmMotion?'is-calm-motion':''}" aria-label="خرید کانفیگ">
  <header class="nxf-vpn-header">
   <button type="button" class="nxf-vpn-dia-btn" data-action="back" aria-label="بازگشت">${icons.back}<span>بازگشت</span></button>
   <div style="text-align:center"><h1>خرید کانفیگ</h1><small>اتصال امن · VYRA</small></div>
   <button type="button" class="nxf-vpn-dia-btn ${state.vpnCalmMotion?'is-selected':''}" data-action="vpn-motion-toggle">${state.vpnCalmMotion?'حالت آرام':'انیمیشن'}</button>
  </header>

  <section class="nxf-vpn-hero">
   <div style="display:grid;gap:4px;min-width:0;flex:1">
    <span class="nxf-gft-pill" style="background:rgba(120,0,168,.09);color:#45105F">✦ VYRA · شبکه رسمی نکس‌فای</span>
    <h2 style="margin:0;font-size:15px;color:#45105F;font-weight:900">خرید کانفیگ</h2>
    <p style="margin:0;font-size:11.5px;color:#524461;line-height:1.6">${escapeHtml(state.vyraBubble)}</p>
   </div>
  </section>

  <div class="nxf-vpn-tabs" role="tablist">
   <button type="button" class="nxf-vpn-dia-btn ${tab==='store'?'is-selected':''}" data-action="vpn-tab" data-tab="store">فروشگاه پلن‌ها</button>
   <button type="button" class="nxf-vpn-dia-btn ${tab==='my_configs'?'is-selected':''}" data-action="vpn-tab" data-tab="my_configs">کانفیگ‌های من</button>
   ${isAdmin?`<button type="button" class="nxf-vpn-dia-btn ${tab==='admin'?'is-selected':''}" data-action="vpn-tab" data-tab="admin">مدیریت</button>`:''}
  </div>

  ${state.vpnSuccess?`<div class="nxf-prem-success-banner" role="status"><span>${escapeHtml(state.vpnSuccess)}</span></div>`:''}
  ${state.vpnError?`<div class="nxf-field-error">${escapeHtml(state.vpnError)}</div>`:''}

  ${tab==='store'?`
   ${state.vpnCatalogLoading?'<div class="nxf-empty">در حال بارگذاری پلن‌ها و وضعیت سرورها…</div>':''}
   ${countries.length?`
    <div class="nxf-vpn-filters" aria-label="فیلتر کشور">
     <button type="button" class="nxf-vpn-dia-btn ${state.vpnCountry==='all'?'is-selected':''}" data-action="vpn-filter-country" data-country="all">همه کشورها</button>
     ${countries.map(c=>`<button type="button" class="nxf-vpn-dia-btn ${state.vpnCountry===c.country_code?'is-selected':''}" data-action="vpn-filter-country" data-country="${escapeHtml(c.country_code)}" ${c.available?'':'disabled'}>${escapeHtml(c.flag_emoji)} ${escapeHtml(c.country_name)} (${formatNumber(c.capacity_remaining)})</button>`).join('')}
    </div>
   `:''}
   ${protos.length>1?`
    <div class="nxf-vpn-filters" aria-label="فیلتر پروتکل">
     <button type="button" class="nxf-vpn-dia-btn ${state.vpnProtocol==='all'?'is-selected':''}" data-action="vpn-filter-proto" data-proto="all">همه پروتکل‌ها</button>
     ${protos.map(pr=>`<button type="button" class="nxf-vpn-dia-btn ${state.vpnProtocol===pr?'is-selected':''}" data-action="vpn-filter-proto" data-proto="${escapeHtml(pr)}">${escapeHtml(pr)}</button>`).join('')}
    </div>
   `:''}

   ${filteredPlans.length?`
    <div class="nxf-vpn-plan-list">
     ${filteredPlans.map(p=>{
      const isSel=Number(p.id)===selId;
      const showDet=state.vpnDetailPlanId===Number(p.id);
      return `<div class="nxf-vpn-dia-btn nxf-vpn-plan-card ${isSel?'is-selected':''}" data-action="vpn-plan-select" data-id="${Number(p.id)}">
       <div class="nxf-vpn-plan-head">
        <strong>🔐 ${escapeHtml(p.name)}</strong>
        <span class="nxf-card-tag ${p.available?'is-live':'is-draft'}">${p.available?'آماده فروش':'ناموجود'}</span>
       </div>
       <div class="nxf-vpn-specs">
        <span class="nxf-vpn-spec-chip">${escapeHtml(p.protocol)}</span>
        <span class="nxf-vpn-spec-chip">${formatNumber(p.duration_days)} روز</span>
        <span class="nxf-vpn-spec-chip">${formatNumber(p.traffic_gb)} گیگابایت</span>
        <span class="nxf-vpn-spec-chip">${formatNumber(p.device_limit)} دستگاه</span>
       </div>
       <div class="nxf-vpn-plan-head">
        <strong>${formatMoney(p.final_price_toman,'تومان')}</strong>
        <div style="display:flex;gap:6px">
         <button type="button" class="nxf-vpn-dia-btn" style="padding:4px 8px;font-size:10px" data-action="vpn-plan-detail" data-id="${Number(p.id)}">${showDet?'بستن جزئیات':'جزئیات'}</button>
         <button type="button" class="nxf-vpn-dia-btn" style="padding:4px 8px;font-size:10px" data-action="vpn-cart-add-plan" data-id="${Number(p.id)}" ${p.available?'':'disabled'}>+ سبد</button>
        </div>
       </div>
       ${showDet?`<div style="font-size:11px;opacity:.9;line-height:1.6;padding-top:4px;border-top:1px dashed rgba(217,164,65,.35)">
        سرور: ${escapeHtml(p.server_name||'انتخاب خودکار بهترین سرور سالم')} · ${escapeHtml(p.renewal_policy||'')} ${p.description?'· '+escapeHtml(p.description):''}
       </div>`:''}
      </div>`;
     }).join('')}
    </div>

    ${state.vpnCart.length?`
     <section class="nxf-vpn-sub-card" aria-label="سبد خرید چندپلنی">
      <strong style="font-size:12px;color:#45105F">سبد اشتراک‌ها (${formatNumber(state.vpnCart.length)})</strong>
      ${state.vpnCart.map(it=>{const p=plans.find(x=>Number(x.id)===it.plan_id);return p?`<div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px"><span>${escapeHtml(p.name)} × ${formatNumber(it.quantity)}</span><div style="display:flex;gap:4px"><button type="button" class="nxf-vpn-dia-btn" style="padding:2px 8px" data-action="vpn-cart-qty" data-id="${it.plan_id}" data-delta="-1">−</button><button type="button" class="nxf-vpn-dia-btn" style="padding:2px 8px" data-action="vpn-cart-qty" data-id="${it.plan_id}" data-delta="1">+</button></div></div>`:''}).join('')}
     </section>
    `:''}

    <section class="nxf-prem-summary" aria-label="خلاصه سفارش کانفیگ">
     <div class="nxf-prem-sum-row"><span>پلن انتخاب‌شده</span><strong>${state.vpnCart.length?`${formatNumber(state.vpnCart.length)} ردیف در سبد`:(selPlan?escapeHtml(selPlan.name):'—')}</strong></div>
     <div class="nxf-prem-sum-row"><span>روش پرداخت</span><strong>کیف پول نکس‌فای</strong></div>
     <div class="nxf-prem-sum-total"><span>مبلغ نهایی قابل پرداخت</span><strong>${summaryTotal?formatMoney(summaryTotal,'تومان'):'—'}</strong></div>
     <button type="button" class="nxf-vpn-dia-btn nxf-vpn-buy-btn ${state.vpnBuying?'is-loading':''}" data-action="vpn-buy-now" data-id="${selId}" ${(!canBuy||state.vpnBuying)?'disabled':''}>
      ${state.vpnBuying?'<span class="nxf-dia-spinner" aria-hidden="true"></span><span>در حال پرداخت و تخصیص…</span>':'<span>پرداخت و دریافت کانفیگ</span>'}
     </button>
    </section>
   `:(!state.vpnCatalogLoading?`<div class="nxf-empty">در حال حاضر پلن فعالی در سیستم مدیریت سرور ثبت نشده است.</div>`:'')}
  `:''}

  ${tab==='my_configs'?`
   ${state.vpnNotifs.length?`<div class="nxf-vpn-sub-card"><strong style="font-size:12px;color:#45105F">اعلان‌ها</strong>${state.vpnNotifs.slice(0,4).map(n=>`<small style="font-size:11px;color:#524461">• ${escapeHtml(n.message_fa)}</small>`).join('')}</div>`:''}
   ${state.vpnSubs.length?state.vpnSubs.map(s=>{
    const isRev=state.vpnRevealSubId===s.id,isQr=state.vpnQrSubId===s.id,isG=state.vpnGuideSubId===s.id;
    const isAct=s.status==='active'&&!!s.config_uri;
    return `<article class="nxf-vpn-sub-card">
     <div class="nxf-vpn-plan-head">
      <strong style="color:#45105F">${escapeHtml(s.plan_name)}</strong>
      <span class="nxf-card-tag ${isAct?'is-live':'is-draft'}">${escapeHtml(s.status==='active'?'فعال':(s.status==='pending_provisioning'?'در صف تحویل':(s.status==='provisioning_failed'?'خطای تخصیص':s.status)))}</span>
     </div>
     <div class="nxf-vpn-specs">
      <span class="nxf-vpn-spec-chip">${escapeHtml(s.protocol)}</span>
      <span class="nxf-vpn-spec-chip">مصرف: ${escapeHtml(String(s.traffic_used_gb||0))} / ${formatNumber(s.traffic_total_gb)} GB</span>
      <span class="nxf-vpn-spec-chip">${formatNumber(s.device_limit)} دستگاه</span>
      ${s.server_name?`<span class="nxf-vpn-spec-chip">${escapeHtml(s.server_name)}</span>`:''}
     </div>
     ${s.expires_at?`<small style="font-size:10.5px;color:#6E5A79">انقضا: ${escapeHtml(s.expires_at.slice(0,10))} · شناسه: ${escapeHtml(s.sub_code)}</small>`:`<small style="font-size:10.5px;color:#6E5A79">شناسه: ${escapeHtml(s.sub_code)}</small>`}
     ${s.error_message?`<div class="nxf-field-error">${escapeHtml(s.error_message)}</div>`:''}
     <div style="display:flex;flex-wrap:wrap;gap:6px">
      ${isAct?`<button type="button" class="nxf-vpn-dia-btn" data-action="vpn-reveal-cfg" data-id="${s.id}">${isRev?'پنهان':'نمایش کانفیگ'}</button>`:''}
      ${isAct?`<button type="button" class="nxf-vpn-dia-btn" data-action="vpn-copy-cfg" data-cfg="${escapeHtml(s.config_uri)}">کپی کانفیگ</button>`:''}
      ${isAct?`<button type="button" class="nxf-vpn-dia-btn" data-action="vpn-toggle-qr" data-id="${s.id}">QR Code</button>`:''}
      ${isAct?`<button type="button" class="nxf-vpn-dia-btn" data-action="vpn-download-cfg" data-cfg="${escapeHtml(s.config_uri)}" data-fn="${escapeHtml(s.config_filename||'nexfai-config.txt')}">دانلود</button>`:''}
      <button type="button" class="nxf-vpn-dia-btn" data-action="vpn-toggle-guide" data-id="${s.id}">راهنمای نصب</button>
      <button type="button" class="nxf-vpn-dia-btn" data-action="vpn-renew-sub" data-id="${s.id}">تمدید</button>
      <button type="button" class="nxf-vpn-dia-btn" data-action="vpn-sub-support" data-code="${escapeHtml(s.sub_code)}">پشتیبانی</button>
     </div>
     ${isRev&&isAct?`<div class="nxf-vpn-cfg-box">${escapeHtml(s.config_uri)}</div>`:''}
     ${isQr&&isAct?`<div class="nxf-vpn-qr-wrap">${r100VpnQrSvg(s.config_uri)}</div>`:''}
     ${isG?r100VpnInstallGuideHtml(s.protocol,state.vpnGuideOs):''}
    </article>`;
   }).join(''):`<div class="nxf-empty">هنوز اشتراک کانفیگی برای شما ثبت نشده است.</div>`}
  `:''}

  ${tab==='admin'&&isAdmin?`
   ${state.vpnAdminData?`
    <div class="nxf-vpn-kpi-grid">
     <div class="nxf-vpn-kpi"><small>فروش امروز / ماه</small><strong>${formatNumber(state.vpnAdminData.kpis.today_orders)} / ${formatNumber(state.vpnAdminData.kpis.month_orders)}</strong></div>
     <div class="nxf-vpn-kpi"><small>اشتراک فعال / منقضی</small><strong>${formatNumber(state.vpnAdminData.kpis.active_subscriptions)} / ${formatNumber(state.vpnAdminData.kpis.expired_subscriptions)}</strong></div>
     <div class="nxf-vpn-kpi"><small>در صف تحویل</small><strong>${formatNumber(state.vpnAdminData.kpis.pending_provisioning)}</strong></div>
     <div class="nxf-vpn-kpi"><small>خطای تخصیص</small><strong>${formatNumber(state.vpnAdminData.kpis.failed_provisioning)}</strong></div>
    </div>
    <section class="nxf-vpn-sub-card">
     <strong style="font-size:12.5px;color:#45105F">افزودن سرور جدید</strong>
     <input id="nxf-vpn-adm-sname" class="nxf-input" placeholder="نام سرور (مثلاً Germany-1)">
     <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">
      <input id="nxf-vpn-adm-scc" class="nxf-input" placeholder="کد کشور (DE)">
      <select id="nxf-vpn-adm-sptype" class="nxf-input"><option value="manual">Manual</option><option value="marzban">Marzban</option><option value="3xui">3X-UI</option><option value="wireguard">WireGuard</option></select>
      <input id="nxf-vpn-adm-scap" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="100" placeholder="ظرفیت">
     </div>
     <button type="button" class="nxf-vpn-dia-btn" data-action="vpn-admin-add-server">ثبت سرور</button>
    </section>
    <section class="nxf-vpn-sub-card">
     <strong style="font-size:12.5px;color:#45105F">افزودن پلن جدید</strong>
     <input id="nxf-vpn-adm-pname" class="nxf-input" placeholder="نام پلن (مثلاً پلن استاندارد 30 روزه)">
     <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
      <select id="nxf-vpn-adm-pproto" class="nxf-input"><option>VLESS</option><option>VMess</option><option>Trojan</option><option>WireGuard</option></select>
      <input id="nxf-vpn-adm-pprice" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" placeholder="قیمت (تومان)">
      <input id="nxf-vpn-adm-pdays" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="30" placeholder="مدت (روز)">
      <input id="nxf-vpn-adm-pgb" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="50" placeholder="حجم (GB)">
      <input id="nxf-vpn-adm-pdevs" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="2" placeholder="دستگاه">
     </div>
     <button type="button" class="nxf-vpn-dia-btn" data-action="vpn-admin-add-plan">ثبت پلن</button>
    </section>
    ${(state.vpnAdminData.recent_subscriptions||[]).filter(s=>s.status==='pending_provisioning').map(s=>`
     <div class="nxf-vpn-sub-card">
      <strong style="font-size:12px">${escapeHtml(s.sub_code)} — ${escapeHtml(s.plan_name)}</strong>
      <input id="nxf-vpn-adm-uri-${s.id}" class="nxf-input" placeholder="رشته کانفیگ واقعی (vless://... یا لینک اشتراک)">
      <button type="button" class="nxf-vpn-dia-btn" data-action="vpn-admin-deliver" data-id="${s.id}">تحویل و فعال‌سازی</button>
     </div>
    `).join('')}
   `:'<div class="nxf-empty">در حال بارگذاری داشبورد مدیریت…</div>'}
  `:''}
 </section>`;
}
function r100IgServiceIcon3d(key){
 const k=String(key||'');
 const glyph=k.includes('like')?'M12 19.5C12 19.5 5 14.8 5 9.8C5 7.4 6.9 5.5 9.2 5.5C10.6 5.5 11.5 6.2 12 7.1C12.5 6.2 13.4 5.5 14.8 5.5C17.1 5.5 19 7.4 19 9.8C19 14.8 12 19.5 12 19.5Z':(k.includes('view')||k.includes('story')?'M3 12C5.2 7.8 8.4 6 12 6C15.6 6 18.8 7.8 21 12C18.8 16.2 15.6 18 12 18C8.4 18 5.2 16.2 3 12ZM12 9.2A2.8 2.8 0 1 0 12 14.8A2.8 2.8 0 1 0 12 9.2Z':(k.includes('comment')?'M5 6.5H19A1.5 1.5 0 0 1 20.5 8V15A1.5 1.5 0 0 1 19 16.5H10L6 20V16.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5Z':'M12 4L14.6 9.2L20.4 10L16.2 14.1L17.2 19.8L12 17.1L6.8 19.8L7.8 14.1L3.6 10L9.4 9.2L12 4Z'));
 return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${glyph}" fill="#7800A8" fill-opacity=".16" stroke="#7800A8" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
}
async function r100LoadIgCatalog(){
 if(state.igCatalogLoading)return;
 state.igCatalogLoading=true;state.igCatalogError='';
 try{
  const res=await api('/api/miniapp/instagram/catalog');
  state.igCatalog=res;
 }catch(e){
  state.igCatalogError=e.message||'دریافت اطلاعات سرویس‌های اینستاگرام انجام نشد.';
 }finally{
  state.igCatalogLoading=false;
  if(state.page==='store'&&state.category==='social'&&state.socialPlatform==='instagram')renderStore();
 }
}
async function r100LoadIgOrders(){
 try{
  const res=await api('/api/miniapp/instagram/orders');
  state.igOrders=res.orders||[];
  state.igOrdersLoaded=true;
 }catch(e){
  state.igOrders=[];
 }
 if(state.page==='store'&&state.category==='social'&&state.socialPlatform==='instagram')renderStore();
}
async function r100QuoteIg(){
 if(!state.igSelectedKey)return;
 state.igQuoteError='';state.igError='';state.pixoraPose='loading';renderStore();
 try{
  const items=state.igItems.map(it=>({destination:String(it.destination||'').trim(),quantity:Number(r100NormalizeDigits(it.quantity)||0)}));
  const res=await api('/api/miniapp/instagram/quote',{method:'POST',body:{service_key:state.igSelectedKey,items}});
  state.igQuote=res;state.pixoraPose='select';
 }catch(e){
  state.igQuote=null;state.igQuoteError=e.message||'محاسبه قیمت انجام نشد.';state.pixoraPose='error';
 }
 renderStore();
}
async function r100CheckoutIg(){
 if(state.igBuying||!state.igSelectedKey)return;
 state.igBuying=true;state.igError='';state.igSuccess='';state.pixoraPose='processing';renderStore();
 try{
  const items=state.igItems.map(it=>({destination:String(it.destination||'').trim(),quantity:Number(r100NormalizeDigits(it.quantity)||0)}));
  const idem='ig_'+Date.now()+'_'+Math.random().toString(36).slice(2,8);
  const res=await api('/api/miniapp/instagram/orders',{method:'POST',body:{service_key:state.igSelectedKey,items,idempotency_key:idem}});
  state.igSuccess='سفارش اینستاگرام با کد '+(res.order?.order_code||'')+' ثبت شد.';
  state.pixoraPose='success';
  state.igOrdersLoaded=false;
  r100LoadIgOrders();
 }catch(e){
  state.igError=e.message||'ثبت سفارش انجام نشد.';state.pixoraPose='error';
 }finally{
  state.igBuying=false;renderStore();
 }
}
async function r100LoadIgAdmin(){
 state.igAdminBusy=true;
 try{state.igAdminData=await api('/api/miniapp/admin/instagram');}catch(e){showToast(e.message||'خطا در بارگذاری مدیریت اینستاگرام');}
 state.igAdminBusy=false;renderAdminHub('instagram');
}
async function r100SaveIgAdminProv(){
 const name=$('#nxf-ig-adm-pname')?.value?.trim()||'';
 const url=$('#nxf-ig-adm-purl')?.value?.trim()||'';
 const key=$('#nxf-ig-adm-pkey')?.value?.trim()||'';
 const active=!!$('#nxf-ig-adm-pact')?.checked;
 try{
  state.igAdminData=await api('/api/miniapp/admin/instagram/providers',{method:'POST',body:{name,base_url:url,api_key:key,is_active:active}});
  showToast('تنظیمات Provider اینستاگرام ذخیره شد.');renderAdminHub('instagram');
 }catch(e){showToast(e.message||'خطا در ذخیره Provider');}
}
async function r100SaveIgAdminSvc(key){
 const price=Number($('#nxf-ig-adm-price-'+key)?.value||0);
 const psid=$('#nxf-ig-adm-psid-'+key)?.value?.trim()||'';
 const pid=Number($('#nxf-ig-adm-pid-'+key)?.value||0)||null;
 const act=!!$('#nxf-ig-adm-act-'+key)?.checked;
 try{
  state.igAdminData=await api('/api/miniapp/admin/instagram/services',{method:'POST',body:{service_key:key,base_unit_price_toman:price,provider_service_id:psid,provider_id:pid,is_active:act}});
  showToast('تنظیمات سرویس به‌روزرسانی شد.');renderAdminHub('instagram');
 }catch(e){showToast(e.message||'خطا در ذخیره سرویس');}
}
function r100RenderInstagram(){
 if(!state.igCatalog&&!state.igCatalogLoading)setTimeout(()=>r100LoadIgCatalog(),0);
 if(!state.igOrdersLoaded&&!state.igCatalogLoading)setTimeout(()=>r100LoadIgOrders(),0);
 const cat=state.igCatalog||{provider_connected:false,services:[]};
 const svcs=Array.isArray(cat.services)?cat.services:[];
 const selSvc=svcs.find(s=>s.service_key===state.igSelectedKey)||null;
 const calm=!!(state.igCalmMotion||r100IsLowPowerDevice());
 const activeOrder=Array.isArray(state.igOrders)?state.igOrders.find(o=>['pending_payment','paid','queued','processing','review'].includes(String(o.order_status||''))):null;

 if(selSvc){
  const canBuy=!!(selSvc.available&&cat.provider_connected&&state.igQuote&&!state.igBuying);
  const pose=state.igBuying?'processing':(state.igSuccess?'success':(state.igError||state.igQuoteError?'error':(state.igCatalogLoading?'loading':'select')));
  return `<section class="nxf-ig-wrap ${calm?'is-calm-motion':''}" aria-label="${escapeHtml(selSvc.title_fa)}">
   <header class="nxf-ig-header">
    <button type="button" class="nxf-ig-glass-btn nxf-ig-tab" data-action="ig-back-hub">← بازگشت</button>
    <div class="nxf-dia-head-title"><h1>${escapeHtml(selSvc.title_fa)}</h1><small>INSTORA · استاندارد الماسی نکس‌فای</small></div>
    <button type="button" class="nxf-ig-glass-btn nxf-ig-tab ${state.igCalmMotion?'is-active':''}" data-action="ig-motion-toggle">${state.igCalmMotion?'حالت آرام':'انیمیشن'}</button>
   </header>
   <div class="nxf-ig-hero">
    <div class="nxf-ig-hero-copy">
     <span class="nxf-ig-status-pill ${selSvc.available?'is-ok':''}">${escapeHtml(selSvc.status_label)}</span>
     <h2>${escapeHtml(selSvc.title_fa)}</h2>
     <p>${escapeHtml(selSvc.short_desc)}</p>
    </div>
   </div>
   ${state.igSuccess?`<div class="nxf-prem-success-banner" role="status">${escapeHtml(state.igSuccess)}</div>`:''}
   ${state.igError||state.igQuoteError?`<div class="nxf-field-error">${escapeHtml(state.igError||state.igQuoteError)}</div>`:''}
   <div class="nxf-ig-panel">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
     <strong style="font-size:13px;color:#45105F">لینک مقصد و تعداد (${selSvc.multi_supported?'پشتیبانی از چند لینک':'تک‌مقصد'})</strong>
     ${selSvc.multi_supported?`<button type="button" class="nxf-ig-glass-btn nxf-ig-tab" data-action="ig-add-row">+ افزودن لینک</button>`:''}
    </div>
    ${state.igItems.map((it,idx)=>`
     <div class="nxf-ig-dest-row">
      <input class="nxf-ig-input" type="text" data-ig-dest="${idx}" value="${escapeHtml(it.destination)}" placeholder="${selSvc.destination_type==='profile'?'https://instagram.com/username یا @username':'https://instagram.com/p/...'}" aria-label="لینک مقصد ${idx+1}">
      <input dir="ltr" lang="en" data-en-digits="1" class="nxf-ig-input" type="text" inputmode="numeric" data-ig-qty="${idx}" value="${escapeHtml(it.quantity)}" placeholder="عدد وارد کنید" aria-label="تعداد ${idx+1}">
      ${state.igItems.length>1?`<button type="button" class="nxf-ig-glass-btn nxf-ig-tab" data-action="ig-del-row" data-idx="${idx}">حذف</button>`:'<span></span>'}
     </div>
    `).join('')}
    <small style="font-size:10.5px;color:#5E4B6E">حداقل ${formatNumber(selSvc.min_qty)} تا حداکثر ${formatNumber(selSvc.max_qty)} · قیمت هر واحد: ${selSvc.base_unit_price_toman>0?formatMoney(selSvc.base_unit_price_toman,'تومان'):'تنظیم‌نشده'}</small>
    <button type="button" class="nxf-ig-glass-btn nxf-ig-tab" data-action="ig-quote" ${selSvc.available?'':'disabled'}>محاسبه قیمت واقعی سرور</button>
   </div>
   ${state.igQuote?`
    <div class="nxf-ig-panel">
     <div class="nxf-prem-sum-row"><span>تعداد کل</span><strong>${formatNumber(state.igQuote.total_quantity)}</strong></div>
     <div class="nxf-prem-sum-total"><span>مبلغ نهایی قابل پرداخت</span><strong>${formatMoney(state.igQuote.total_price_toman,'تومان')}</strong></div>
    </div>
   `:''}
   <button type="button" class="nxf-ig-dia-btn ${state.igBuying?'is-loading':''}" data-action="ig-checkout" ${canBuy?'':'disabled'}>${state.igBuying?'<span class="nxf-dia-spinner" aria-hidden="true"></span><span>در حال ثبت سفارش…</span>':`${r100DiamondSparkleSvg()}<span>ثبت و پرداخت از کیف پول</span>`}</button>
   ${!selSvc.available?'<small style="font-size:11px;color:var(--nxf-tok-warn)">این سرویس تا زمان اتصال Provider فعال و قیمت‌گذاری در مدیریت، غیرفعال است.</small>':''}
   <small style="font-size:10.5px;color:#5E4B6E">نکس‌فای هرگز رمز عبور اینستاگرام شما را دریافت نمی‌کند؛ فقط لینک عمومی پیج یا پست لازم است.</small>
  </section>`;
 }

 const liveSvcs=svcs.filter(s=>s.available);
 const showFilter=svcs.length>1&&liveSvcs.length>0&&liveSvcs.length<svcs.length;
 const filteredSvcs=showFilter&&state.igCatFilter==='live'?liveSvcs:svcs;
 const hubPose=state.igCatalogLoading?'loading':(state.igCatalogError?'error':(activeOrder?'processing':'welcome'));

 return `<section class="nxf-ig-wrap ${calm?'is-calm-motion':''}" aria-label="خدمات اینستاگرام">
  <header class="nxf-ig-header">
   <button type="button" class="nxf-ig-glass-btn nxf-ig-tab" data-action="back">← بازگشت</button>
   <div class="nxf-dia-head-title"><h1>خدمات اینستاگرام</h1><small>INSTORA · Diamond Glass</small></div>
   <button type="button" class="nxf-ig-glass-btn nxf-ig-tab ${state.igCalmMotion?'is-active':''}" data-action="ig-motion-toggle">${state.igCalmMotion?'حالت آرام':'انیمیشن'}</button>
  </header>

  <div class="nxf-ig-hero">
   <div class="nxf-ig-hero-copy">
    <span class="nxf-ig-status-pill ${cat.provider_connected?'is-ok':''}">${cat.provider_connected?'Provider متصل و آماده':'در انتظار اتصال Provider'}</span>
    <h2>خدمات اینستاگرام</h2>
    <p>سرویس‌های واقعی ثبت‌شده در سیستم فروش نکس‌فای با استعلام زنده قیمت و پیگیری شفاف سفارش.</p>
   </div>
  </div>

  ${activeOrder?`
   <div class="nxf-ig-panel">
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px">
     <strong style="color:#45105F">سفارش فعال: ${escapeHtml(activeOrder.order_code)}</strong>
     <span class="nxf-ig-status-pill is-ok">${escapeHtml(activeOrder.order_status_fa)}</span>
    </div>
    <small style="color:#5E4B6E">تعداد: ${formatNumber(activeOrder.total_quantity)} · مبلغ: ${formatMoney(activeOrder.total_price_toman,'تومان')}</small>
   </div>
  `:''}

  <div class="nxf-ig-tabs" role="tablist">
   <button type="button" class="nxf-ig-glass-btn nxf-ig-tab ${state.igTab==='services'?'is-active':''}" data-action="ig-tab" data-tab="services">سرویس‌ها (${formatNumber(svcs.length)})</button>
   <button type="button" class="nxf-ig-glass-btn nxf-ig-tab ${state.igTab==='orders'?'is-active':''}" data-action="ig-tab" data-tab="orders">پیگیری سفارش‌ها</button>
   ${showFilter?`<button type="button" class="nxf-ig-glass-btn nxf-ig-tab ${state.igCatFilter==='live'?'is-active':''}" data-action="ig-cat-filter" data-filter="${state.igCatFilter==='live'?'all':'live'}">فقط فعال (${formatNumber(liveSvcs.length)})</button>`:''}
  </div>

  ${state.igCatalogError?`<div class="nxf-field-error">${escapeHtml(state.igCatalogError)}</div>`:''}

  ${state.igTab==='orders'?`
   <div class="nxf-ig-panel">
    <strong style="font-size:13px;color:#45105F">مرکز پیگیری سفارش‌های اینستاگرام</strong>
    ${state.igOrders.length?state.igOrders.map(o=>`
     <div style="padding:9px;border-radius:12px;border:1px solid rgba(217,164,65,.38);display:grid;gap:4px">
      <div style="display:flex;justify-content:space-between;font-size:12px"><strong>${escapeHtml(o.order_code)}</strong><span>${escapeHtml(o.order_status_fa)}</span></div>
      <small style="color:#5E4B6E">تعداد کل: ${formatNumber(o.total_quantity)} · مبلغ: ${formatMoney(o.total_price_toman,'تومان')}</small>
     </div>
    `).join(''):'<small style="color:#5E4B6E">هنوز سفارشی در این بخش ثبت نشده است.</small>'}
   </div>
  `:`
   <div class="nxf-ig-grid">
    ${filteredSvcs.length?filteredSvcs.map(s=>`
     <button type="button" class="nxf-ig-glass-btn nxf-ig-svc-card ${s.available?'is-live':''}" data-action="ig-select-svc" data-key="${escapeHtml(s.service_key)}">
      <div class="nxf-ig-svc-card-top">
       <span class="nxf-ig-svc-icon">${r100IgServiceIcon3d(s.service_key)}</span>
       <span class="nxf-card-tag ${s.available?'is-live':'is-draft'}">${s.available?'فعال':'غیرفعال'}</span>
      </div>
      <span class="nxf-ig-svc-title">${escapeHtml(s.title_fa)}</span>
      <div class="nxf-ig-svc-desc">${escapeHtml(s.short_desc)}</div>
      <div class="nxf-ig-svc-foot"><span>${escapeHtml(s.status_label)}</span><span>←</span></div>
     </button>
    `).join(''):'<div class="nxf-empty">در حال حاضر سرویسی در اینستاگرام ثبت نشده است.</div>'}
   </div>
  `}

  <div class="nxf-ig-panel" style="font-size:11px;color:#5E4B6E;line-height:1.7">
   <strong style="color:#45105F">راهنمای کوتاه خرید و پشتیبانی</strong>
   <span>1. سرویس موردنظر را انتخاب و لینک عمومی پیج یا پست را وارد کنید (بدون نیاز به رمز عبور). 2. قیمت واقعی توسط سرور محاسبه و پس از پرداخت در کیف پول ثبت می‌شود.</span>
   <button type="button" class="nxf-ig-glass-btn nxf-ig-tab" style="justify-self:start" data-action="support">ارتباط با پشتیبانی</button>
  </div>
 </section>`;
}
function r100IsValidYoutubeUrl(url){
 return /^https?:\/\/(?:www\.|m\.|studio\.)?(?:youtube\.com|youtu\.be)\/[^\s<>]{2,400}$/i.test(String(url||'').trim());
}
function r100RenderYoutube(svc,products){
 const ytCatalog=[
  {key:'youtube_views',title:'بازدید ویدئو',desc:'افزایش بازدید مجاز ویدئوها'},
  {key:'youtube_subscribers',title:'مشترکین کانال',desc:'معرفی و جذب مشترک واقعی'},
  {key:'youtube_likes',title:'لایک',desc:'تعامل مجاز و شفاف ویدئو'},
  {key:'youtube_comments',title:'کامنت',desc:'مدیریت کمپین بازخورد'},
  {key:'youtube_shorts',title:'بازدید Shorts',desc:'نمایش ویدئوهای کوتاه'},
  {key:'youtube_promotion',title:'تبلیغات و رشد قانونی کانال',desc:'کمپین رسمی رشد کانال'}
 ];
 const allYt=(Array.isArray(products)?products:[]).filter(p=>String(p.category||'').toLowerCase().startsWith('youtube'));
 const activeKey=state.ytServiceKey||'all';
 const shown=activeKey==='all'?allYt:allYt.filter(p=>String(p.category||'').toLowerCase()===activeKey);
 const sel=r100PickSelected('youtube',shown.length?shown:allYt);
 const pid=sel?Number(sel.id||0):0;
 const selLive=!!(sel&&sel.available&&sel.price_available&&!sel.activation_required);
 const isBuying=!!state.ytBuying;
 const canBuy=!!(sel&&selLive&&!isBuying);
 const priceText=sel?(sel.price_available?formatMoney(sel.price,sel.currency):'نیازمند قیمت‌گذاری مدیر'):'—';
 const moodNote={idle:'آماده ثبت سفارش خدمات مجاز یوتیوب',select:'سرویس انتخاب شد',loading:'در حال ثبت سفارش در سرور…',success:'سفارش با موفقیت ثبت شد ✦',error:'لطفاً لینک یوتیوب و اطلاعات را بررسی کنید.'}[state.tubexMood||'idle']||'';

 return `<section class="nxf-page nxf-yt-wrap" aria-label="خدمات یوتیوب">
  ${headerTitle('خدمات یوتیوب','TUBEX · کاتالوگ رسمی')}
  <section class="nxf-yt-hero" aria-label="معرفی بخش یوتیوب">
   <div class="nxf-yt-hero-copy">
    <span class="nxf-yt-tubex-badge">▶ TUBEX · NEXFAI</span>
    <h2>خدمات یوتیوب</h2>
    <p>خدمات موردنیازت را انتخاب کن · ${escapeHtml(moodNote)}</p>
   </div>
  </section>

  ${state.ytSuccess?`<div class="nxf-prem-success-banner" role="status"><span>${escapeHtml(state.ytSuccess)}</span></div>`:''}

  <section class="nxf-panel">
   <h3 class="nxf-panel-title">دسته‌بندی خدمات یوتیوب</h3>
   <div class="nxf-yt-grid">
    ${ytCatalog.map(item=>{
     const matching=allYt.filter(p=>String(p.category||'').toLowerCase()===item.key);
     const hasLive=matching.some(p=>p.available&&p.price_available&&!p.activation_required);
     const isSel=activeKey===item.key;
     return `<button type="button" class="nxf-yt-dia-btn nxf-yt-svc-card ${isSel?'is-selected':''}" data-action="yt-svc-filter" data-ytkey="${isSel?'all':item.key}" ${matching.length?'':'disabled'}>
      <div style="display:flex;justify-content:space-between;gap:4px;align-items:center">
       <strong>${escapeHtml(item.title)}</strong>
       <span class="nxf-card-tag ${hasLive?'is-live':'is-draft'}">${hasLive?'فعال':'غیرفعال'}</span>
      </div>
      <small>${escapeHtml(item.desc)}</small>
     </button>`;
    }).join('')}
   </div>
  </section>

  ${shown.length?`
   <section class="nxf-panel"><h3 class="nxf-panel-title">پلن‌های ثبت‌شده در کاتالوگ</h3>
    <div class="nxf-pkg-grid">${shown.map(p=>{
     const isSel=sel&&Number(sel.id)===Number(p.id);
     const live=!!(p.available&&p.price_available&&!p.activation_required);
     return `<button type="button" class="nxf-yt-dia-btn nxf-pkg-card ${isSel?'is-selected':''}" data-action="svc-select" data-svc="youtube" data-id="${Number(p.id)}">
      <span class="nxf-card-tag ${live?'is-live':'is-draft'}">${live?'موجود':'غیرفعال'}</span>
      <strong>${escapeHtml(p.name)}</strong>
      <small>${p.price_available?formatMoney(p.price,p.currency):'نیازمند قیمت‌گذاری'}</small>
     </button>`;
    }).join('')}</div>
   </section>

   <div class="nxf-gft-card-layer">${r100SvcFormSection(sel,'لینک کانال، ویدئو یا Shorts یوتیوب')}</div>

   <section class="nxf-prem-summary">
    <div class="nxf-prem-sum-row"><span>سرویس انتخاب‌شده</span><strong>${sel?escapeHtml(sel.name):'انتخاب نشده'}</strong></div>
    <div class="nxf-prem-sum-row"><span>مبلغ نهایی سرور</span><strong>${escapeHtml(priceText)}</strong></div>
    <div class="nxf-prem-actions">
     <button type="button" class="nxf-yt-dia-btn nxf-yt-buy-btn ${isBuying?'is-loading':''}" data-action="svc-buy-now" data-id="${pid}" ${canBuy?'':'disabled'}>
      ${isBuying?'<span class="nxf-dia-spinner" aria-hidden="true"></span><span>در حال ثبت سفارش…</span>':'<span>تأیید و خرید از کیف پول / درگاه</span>'}
     </button>
     <button type="button" class="nxf-yt-dia-btn nxf-dia-cart-btn" data-action="svc-cart-add" data-id="${pid}" ${canBuy?'':'disabled'}>افزودن به سبد</button>
    </div>
   </section>
  `:`<div class="nxf-empty">در حال حاضر سرویس فعالی برای این بخش در کاتالوگ یوتیوب تنظیم نشده است.</div>`}

  <details class="nxf-yt-guide">
   <summary>راهنمای لینک و قوانین خدمات یوتیوب</summary>
   <p style="margin:6px 0 0">لینک مقصد باید با دامنه رسمی <code>youtube.com</code> یا <code>youtu.be</code> باشد و به صورت عمومی در دسترس قرار داشته باشد. تنها سرویس‌های فعال و سازگار با قوانین یوتیوب قابل سفارش هستند و پیگیری تمام سفارش‌ها از بخش «سفارش‌ها» انجام می‌شود.</p>
  </details>
  <button type="button" class="nxf-yt-dia-btn" style="padding:10px;border-radius:14px;font:800 12px/1.3 inherit;color:#45105F" data-action="nav" data-page="orders">مشاهده سفارش‌های یوتیوب در مرکز سفارش‌ها</button>
 </section>`;
}
async function r100LoadFacebookData(force=false){
 if(state.fbCatalogLoading&&!force)return;
 state.fbCatalogLoading=true;state.fbCatalogError='';state.fbMood='loading';
 try{
  const [catRes,ordRes]=await Promise.all([api('/api/miniapp/facebook/catalog'),api('/api/miniapp/facebook/orders')]);
  state.fbCatalog=catRes;
  state.fbOrders=Array.isArray(ordRes.orders)?ordRes.orders:[];
  if(!state.fbSelectedKey&&Array.isArray(catRes.services)&&catRes.services.length){
   const firstActive=catRes.services.find(s=>s.available)||catRes.services[0];
   state.fbSelectedKey=firstActive.service_key;
  }
  state.fbMood=state.fbSuccess?'success':'idle';
 }catch(e){
  state.fbCatalogError=e.message||'خطا در دریافت خدمات فیسبوک';
  state.fbMood='error';
 }finally{
  state.fbCatalogLoading=false;
  if(state.page==='store'&&(state.category==='social'||state.category==='facebook'))renderStore();
 }
}
async function r100FetchFacebookQuote(){
 const svcs=(state.fbCatalog&&state.fbCatalog.services)||[];
 const sel=svcs.find(s=>s.service_key===state.fbSelectedKey);
 if(!sel)return;
 const budgetEl=$('#nxf-fb-budget'),daysEl=$('#nxf-fb-days');
 const budget=Number(r100NormalizeDigits(budgetEl?budgetEl.value:state.fbBudget)||0);
 const days=Number(r100NormalizeDigits(daysEl?daysEl.value:state.fbDays)||7);
 state.fbBudget=String(budget||'');state.fbDays=String(days||7);
 state.fbMood='processing';state.fbQuoteError='';
 try{
  const res=await api('/api/miniapp/facebook/quote',{method:'POST',body:{service_key:sel.service_key,budget_toman:budget,duration_days:days,campaign_type:state.fbPlan||''}});
  state.fbQuote=res;state.fbMood='select';
 }catch(e){
  state.fbQuote=null;state.fbQuoteError=e.message||'محاسبه مبلغ انجام نشد.';state.fbMood='error';
 }
 renderStore();
}
async function r100SubmitFacebookOrder(){
 if(state.fbBuying)return;
 const svcs=(state.fbCatalog&&state.fbCatalog.services)||[];
 const sel=svcs.find(s=>s.service_key===state.fbSelectedKey);
 if(!sel)return;
 const url=String($('#nxf-fb-url')?.value||state.fbTargetUrl||'').trim();
 const acct=String($('#nxf-fb-acct')?.value||state.fbAdAccountId||'').trim();
 const budget=Number(r100NormalizeDigits($('#nxf-fb-budget')?.value||state.fbBudget)||0);
 const days=Number(r100NormalizeDigits($('#nxf-fb-days')?.value||state.fbDays)||7);
 const note=String($('#nxf-fb-note')?.value||state.fbNote||'').trim();
 state.fbTargetUrl=url;state.fbAdAccountId=acct;state.fbBudget=String(budget||'');state.fbDays=String(days||7);state.fbNote=note;
 state.fbBuying=true;state.fbMood='processing';state.fbSuccess='';renderStore();
 try{
  const idem='fb-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
  const res=await api('/api/miniapp/facebook/orders',{method:'POST',body:{service_key:sel.service_key,campaign_type:state.fbPlan||'',target_url:url,ad_account_id:acct,budget_toman:budget,duration_days:days,audience_note:note,idempotency_key:idem}});
  state.fbSuccess=`سفارش ${res.order?.order_code||''} با موفقیت ثبت شد و در بخش سفارش‌ها قابل پیگیری است.`;
  state.fbMood='completed';
  state.fbQuote=null;
  await r100LoadFacebookData(true);
 }catch(e){
  state.fbMood='error';
  showToast(e.message||'ثبت سفارش فیسبوک انجام نشد.');
 }finally{
  state.fbBuying=false;
  renderStore();
 }
}
function r100RenderFacebook(){
 if(!state.fbCatalog&&!state.fbCatalogLoading&&!state.fbCatalogError){setTimeout(()=>r100LoadFacebookData(),0);}
 const svcs=(state.fbCatalog&&state.fbCatalog.services)||[];
 const sel=svcs.find(s=>s.service_key===state.fbSelectedKey)||svcs[0]||null;
 const plans=(sel&&Array.isArray(sel.plans))?sel.plans:[];
 const activePlan=state.fbPlan||(plans[0]||'');
 const mood=state.fbCatalogLoading?'loading':(state.fbMood||'welcome');
 return `<section class="nxf-fb-wrap" aria-label="خدمات فیسبوک نکس‌فای">
  <div class="nxf-fb-hero">
   <div class="nxf-fb-hero-copy">
    <span class="nxf-fb-pill">✦ FAYBOOK · خدمات رسمی فیسبوک</span>
    <h2>خدمات فیسبوک</h2>
    <p>خدمات موردنیازت را انتخاب کن</p>
   </div>
  </div>
  ${state.fbCatalogError?`<div class="nxf-field-error">${escapeHtml(state.fbCatalogError)}</div>`:''}
  ${state.fbSuccess?`<div class="nxf-prem-success-banner" role="status"><span>${escapeHtml(state.fbSuccess)}</span></div>`:''}
  ${state.fbCatalog&&!state.fbCatalog.meta_api_connected?`<div class="nxf-str-note">اتصال مستقیم Meta Marketing API در پنل مدیریت فعال نشده است؛ سفارش‌های فعال پس از پرداخت از طریق بررسی کارشناس در بخش سفارش‌ها پیگیری می‌شوند.</div>`:''}
  <div class="nxf-fb-svc-grid">
   ${svcs.map(s=>{
    const isSel=sel&&sel.service_key===s.service_key;
    return `<button type="button" class="nxf-fb-dia-btn nxf-fb-svc-card ${isSel?'is-selected':''}" data-action="fb-select-svc" data-key="${escapeHtml(s.service_key)}">
     <div class="nxf-fb-svc-top">
      <strong>${escapeHtml(s.title)}</strong>
      <span class="nxf-card-tag ${s.available?'is-live':'is-draft'}">${s.available?'فعال':(s.is_active?'نیازمند قیمت':'غیرفعال')}</span>
     </div>
     <div class="nxf-fb-svc-desc">${escapeHtml(s.description||'')}</div>
     <div class="nxf-fb-svc-meta">
      <span>${s.price_available?`کارمزد/پایه: ${formatMoney(s.service_fee_toman,'تومان')}`:'در انتظار قیمت‌گذاری مدیر'}</span>
      <span>${s.requires_ad_account?'نیازمند Ad Account':'لینک عمومی'}</span>
     </div>
    </button>`;
   }).join('')}
  </div>
  ${sel?`<section class="nxf-panel" aria-label="ثبت سفارش فیسبوک">
   <h3 class="nxf-panel-title">${escapeHtml(sel.title)}</h3>
   ${plans.length?`<div class="nxf-chip-row">${plans.map(pl=>`<button type="button" class="nxf-chip ${activePlan===pl?'is-active':''}" data-action="fb-select-plan" data-plan="${escapeHtml(pl)}">${escapeHtml(pl)}</button>`).join('')}</div>`:''}
   <div style="display:grid;gap:8px;margin-top:8px">
    <input id="nxf-fb-url" class="nxf-input" type="url" value="${escapeHtml(state.fbTargetUrl)}" placeholder="لینک صفحه، پست یا ویدئو (https://facebook.com/...)">
    ${sel.requires_ad_account?`<input id="nxf-fb-acct" class="nxf-input" type="text" value="${escapeHtml(state.fbAdAccountId)}" placeholder="شناسه حساب تبلیغاتی (مثال: act_123456789)">`:''}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
     <input dir="ltr" lang="en" data-en-digits="1" id="nxf-fb-budget" class="nxf-input" type="text" inputmode="numeric" value="${escapeHtml(state.fbBudget||String(sel.min_budget_toman||''))}" placeholder="بودجه (تومان)">
     <input dir="ltr" lang="en" data-en-digits="1" id="nxf-fb-days" class="nxf-input" type="text" inputmode="numeric" value="${escapeHtml(state.fbDays||'7')}" placeholder="مدت (روز)">
    </div>
    <input id="nxf-fb-note" class="nxf-input" type="text" value="${escapeHtml(state.fbNote)}" placeholder="توضیحات مخاطب یا هدف (بدون رمز عبور)">
    <button type="button" class="nxf-fb-dia-btn" style="padding:9px 12px;font-weight:800;color:#45105F" data-action="fb-quote-calc" ${sel.available?'':'disabled'}>استعلام مبلغ واقعی از سرور</button>
    ${state.fbQuoteError?`<div class="nxf-field-error">${escapeHtml(state.fbQuoteError)}</div>`:''}
    ${state.fbQuote&&state.fbQuote.service_key===sel.service_key?`<div class="nxf-prem-summary">
     <div class="nxf-prem-sum-row"><span>بودجه کمپین</span><strong>${formatMoney(state.fbQuote.budget_toman,'تومان')}</strong></div>
     <div class="nxf-prem-sum-row"><span>کارمزد سرویس</span><strong>${formatMoney(state.fbQuote.service_fee_toman,'تومان')}</strong></div>
     <div class="nxf-prem-sum-total"><span>مبلغ قابل پرداخت از کیف پول</span><strong>${formatMoney(state.fbQuote.total_toman,'تومان')}</strong></div>
    </div>`:''}
    <button type="button" class="nxf-fb-dia-btn nxf-fb-buy-btn" data-action="fb-submit-order" ${sel.available&&!state.fbBuying?'':'disabled'}>${state.fbBuying?'در حال ثبت سفارش…':'تأیید و پرداخت از کیف پول'}</button>
   </div>
  </section>`:''}
  ${state.fbOrders.length?`<section class="nxf-panel"><h3 class="nxf-panel-title">سفارش‌های فیسبوک شما</h3>
   <div class="nxf-pkg-list">${state.fbOrders.slice(0,8).map(o=>`<div class="nxf-pkg-card">
    <div class="nxf-pkg-card-row"><strong>${escapeHtml(o.order_code)} · ${escapeHtml(o.service_title)}</strong><span>${formatMoney(o.total_toman,'تومان')}</span></div>
    <small>وضعیت: ${escapeHtml(o.status_label||o.status)} · ${escapeHtml(o.target_url)}</small>
   </div>`).join('')}</div>
  </section>`:''}
 </section>`;
}


function r100TkCategoryIconSvg(cat){
 const icons3d={
  ads:`<svg viewBox="0 0 36 36" width="30" height="30" fill="none" aria-hidden="true"><defs><linearGradient id="tkIcoA" x1="4" y1="4" x2="32" y2="32"><stop offset="0%" stop-color="#F9E9C2"/><stop offset="55%" stop-color="#D9A441"/><stop offset="100%" stop-color="#7800A8"/></linearGradient></defs><path d="M18 3L31 11V25L18 33L5 25V11L18 3Z" fill="url(#tkIcoA)" fill-opacity=".22" stroke="#D9A441" stroke-width="1.5"/><path d="M14 12L25 18L14 24V12Z" fill="#7800A8" stroke="#F9E9C2" stroke-width="1.2"/></svg>`,
  content:`<svg viewBox="0 0 36 36" width="30" height="30" fill="none" aria-hidden="true"><rect x="6" y="8" width="24" height="20" rx="5" fill="#7800A8" fill-opacity=".14" stroke="#D9A441" stroke-width="1.5"/><path d="M12 14H24M12 19H20" stroke="#45105F" stroke-width="2" stroke-linecap="round"/></svg>`,
  analytics:`<svg viewBox="0 0 36 36" width="30" height="30" fill="none" aria-hidden="true"><rect x="6" y="6" width="24" height="24" rx="6" fill="#F9E9C2" fill-opacity=".45" stroke="#D9A441" stroke-width="1.5"/><path d="M11 23V18M18 23V13M25 23V16" stroke="#7800A8" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  supplementary:`<svg viewBox="0 0 36 36" width="30" height="30" fill="none" aria-hidden="true"><path d="M18 4L22 14L32 18L22 22L18 32L14 22L4 18L14 14L18 4Z" fill="#F9E9C2" stroke="#7800A8" stroke-width="1.4"/></svg>`
 };
 return icons3d[cat]||icons3d.ads;
}

/* Unified 3D Character TIKORA — Supports 12 Poses/States */

function r100TkLoadData(){
 if(state.tkCatalogLoading)return;
 state.tkCatalogLoading=true;state.tkCatalogError='';
 Promise.all([api('/api/miniapp/tiktok/catalog'),api('/api/miniapp/tiktok/orders').catch(()=>({orders:[]}))]).then(([cat,ord])=>{
  state.tkCatalog=cat;state.tkOrders=Array.isArray(ord.orders)?ord.orders:[];state.tkOrdersLoaded=true;
  state.tkCatalogLoading=false;state.tikoraPose='idle';
  if(state.page==='store'&&(state.category==='tiktok'||(state.category==='social'&&state.socialPlatform==='tiktok')))renderStore();
 }).catch(e=>{
  state.tkCatalogLoading=false;state.tkCatalogError=e.message||'خطا در دریافت خدمات تیک‌تاک';state.tikoraPose='error';
  if(state.page==='store'&&(state.category==='tiktok'||(state.category==='social'&&state.socialPlatform==='tiktok')))renderStore();
 });
}

async function r100TkFetchQuote(){
 const svcs=(state.tkCatalog&&state.tkCatalog.services)||[];
 const sel=svcs.find(s=>s.service_key===state.tkSelectedKey);
 if(!sel)return;
 const urlEl=$('#nxf-tk-url'),cntEl=$('#nxf-tk-country'),audEl=$('#nxf-tk-audience'),brfEl=$('#nxf-tk-brief'),amtEl=$('#nxf-tk-amount');
 if(urlEl)state.tkUrl=urlEl.value.trim();
 if(cntEl)state.tkCountry=cntEl.value.trim();
 if(audEl)state.tkAudience=audEl.value.trim();
 if(brfEl)state.tkBrief=brfEl.value.trim();
 if(amtEl)state.tkAmount=r100NormalizeDigits(amtEl.value).trim();
 const amt=Number(state.tkAmount||sel.min_amount||1);
 state.tkQuoteLoading=true;state.tkQuoteError='';state.tkError='';state.tikoraPose='loading';renderStore();
 try{
  const res=await api('/api/miniapp/tiktok/quote',{method:'POST',body:{service_key:sel.service_key,amount_or_budget:amt,plan_name:state.tkPlanName}});
  state.tkQuote=res;state.tkStep=3;state.tikoraPose='selection';
 }catch(e){
  state.tkQuote=null;state.tkQuoteError=e.message||'محاسبه هزینه انجام نشد.';state.tikoraPose='error';
 }finally{
  state.tkQuoteLoading=false;renderStore();
 }
}

async function r100TkSubmitOrder(){
 if(state.tkBuying)return;
 const svcs=(state.tkCatalog&&state.tkCatalog.services)||[];
 const sel=svcs.find(s=>s.service_key===state.tkSelectedKey);
 if(!sel||!state.tkQuote)return;
 if(!state.tkIdemKey)state.tkIdemKey='tt_'+Date.now()+'_'+Math.random().toString(36).slice(2,8);
 state.tkBuying=true;state.tkError='';state.tkSuccess='';state.tikoraPose='processing';renderStore();
 try{
  const res=await api('/api/miniapp/tiktok/orders',{method:'POST',body:{
   service_key:sel.service_key,
   plan_name:state.tkPlanName,
   amount_or_budget:Number(state.tkQuote.amount_or_budget),
   target_url:state.tkUrl,
   target_country:state.tkCountry,
   target_audience:state.tkAudience,
   brief_text:state.tkBrief,
   idempotency_key:state.tkIdemKey,
  }});
  state.tkBuying=false;state.tkIdemKey='';
  state.tkSuccess=`سفارش ${res.order?.order_code||''} با موفقیت ثبت شد.`;
  state.tikoraPose='success';
  state.tkOrders=[res.order,...(state.tkOrders||[])];
  renderStore();
 }catch(e){
  state.tkBuying=false;state.tkError=e.message||'خطا در ثبت سفارش تیک‌تاک';state.tikoraPose='error';renderStore();
 }
}

function r100RenderTikTok(){
 if(!state.tkCatalog&&!state.tkCatalogLoading&&!state.tkCatalogError)setTimeout(()=>r100LoadTikTokData(),0);
 const cat=state.tkCatalog||{categories:[],services:[]};
 const allSvcs=Array.isArray(cat.services)?cat.services:[];
 const filteredSvcs=state.tkCategory==='all'?allSvcs:allSvcs.filter(s=>s.category_group===state.tkCategory);
 const sel=allSvcs.find(s=>s.service_key===state.tkSelectedKey)||null;
 const isCalm=!!(state.tkCalmMotion||r100IsLowPowerDevice());
 const pose=state.tkCatalogLoading?'loading':(state.tkError||state.tkCatalogError?'error':(state.tkSuccess?'success':(state.tikoraPose||'welcome')));

 return `<section class="nxf-page nxf-tk-wrap ${isCalm?'is-calm-motion':''}" aria-label="خدمات تیک‌تاک">
  <header class="nxf-tk-header nxf-tk-glass-card">
   <button type="button" class="nxf-tk-dia-btn nxf-tk-head-btn" data-action="back" aria-label="بازگشت">${icons.back}<span>بازگشت</span></button>
   <div>
    <h1>خدمات تیک‌تاک</h1>
    <small>TIKORA · Diamond Glass</small>
   </div>
   <button type="button" class="nxf-tk-dia-btn nxf-tk-head-btn ${state.tkCalmMotion?'is-selected':''}" data-action="tk-motion-toggle">${state.tkCalmMotion?'حالت آرام':'انیمیشن'}</button>
  </header>

  <section class="nxf-tk-hero nxf-tk-glass-card">
   <div class="nxf-tk-hero-copy">
    <span class="nxf-tk-pill">✦ TIKORA · خدمات مجاز تیک‌تاک</span>
    <h2>رشد و کمپین‌های حرفه‌ای تیک‌تاک</h2>
    <p>خدمات تبلیغات، تولید محتوا و تحلیل عملکرد با قیمت‌گذاری شفاف از پنل مدیریت.</p>
   </div>
  </section>

  ${state.tkCatalogLoading?`<div class="nxf-tk-glass-card"><p style="margin:0;font-size:12px;color:#45105F">در حال دریافت کاتالوگ واقعی تیک‌تاک…</p></div>`:''}
  ${state.tkCatalogError?`<div class="nxf-tk-glass-card" style="border-color:#fca5a5"><p style="margin:0;font-size:12px;color:#b42318">${escapeHtml(state.tkCatalogError)}</p><button type="button" class="nxf-tk-dia-btn nxf-tk-head-btn" data-action="tk-retry">تلاش مجدد</button></div>`:''}
  ${state.tkSuccess?`<div class="nxf-prem-success-banner" role="status"><span>${escapeHtml(state.tkSuccess)}</span><button type="button" class="nxf-tk-dia-btn nxf-tk-head-btn" data-action="tk-reset">سفارش جدید</button></div>`:''}
  ${state.tkError?`<div class="nxf-field-error" style="padding:10px;border-radius:14px;background:#fff5f5">${escapeHtml(state.tkError)}</div>`:''}

  ${allSvcs.length?`
   <div class="nxf-tk-cat-grid" role="group" aria-label="دسته‌بندی خدمات تیک‌تاک">
    <button type="button" class="nxf-tk-dia-btn nxf-tk-cat-card ${state.tkCategory==='all'?'is-selected':''}" data-action="tk-cat" data-cat="all">
     ${r100TkCategoryIconSvg('supplementary')}<div><strong>همه خدمات</strong><small>${formatNumber(allSvcs.length)} سرویس</small></div>
    </button>
    ${(cat.categories||[]).map(c=>`<button type="button" class="nxf-tk-dia-btn nxf-tk-cat-card ${state.tkCategory===c.key?'is-selected':''}" data-action="tk-cat" data-cat="${escapeHtml(c.key)}">
     ${r100TkCategoryIconSvg(c.key)}<div><strong>${escapeHtml(c.label)}</strong><small>${formatNumber(allSvcs.filter(s=>s.category_group===c.key).length)} مورد</small></div>
    </button>`).join('')}
   </div>

   <div class="nxf-tk-svc-list" role="group" aria-label="فهرست خدمات تیک‌تاک">
    ${filteredSvcs.map(s=>{
     const isSel=sel&&sel.service_key===s.service_key;
     return `<button type="button" class="nxf-tk-dia-btn nxf-tk-svc-card ${isSel?'is-selected':''}" data-action="tk-svc" data-key="${escapeHtml(s.service_key)}">
      <div class="nxf-tk-svc-top">
       <span class="nxf-tk-svc-title">${r100TkCategoryIconSvg(s.category_group)}<span>${escapeHtml(s.title_fa)}</span></span>
       <span class="nxf-card-tag ${s.is_active?'is-live':'is-draft'}">${s.is_active?'فعال':'غیرفعال / در انتظار تنظیم'}</span>
      </div>
      <div class="nxf-tk-svc-desc">${escapeHtml(s.short_desc)}</div>
      <div class="nxf-tk-svc-foot"><span>${escapeHtml(s.execution_eta||'بررسی کارشناسی')}</span><span>${s.is_active?(s.base_price_toman>0?formatMoney(s.base_price_toman,'تومان'):'مبتنی بر بودجه'):'غیرقابل سفارش'}</span></div>
     </button>`;
    }).join('')}
   </div>
  `:''}

  ${sel?`
   <section class="nxf-tk-glass-card" aria-label="فرآیند سفارش تیک‌تاک">
    <div class="nxf-tk-stepper">
     <div class="nxf-tk-step-pill ${state.tkStep===1?'is-active':''}">1. پلن</div>
     <div class="nxf-tk-step-pill ${state.tkStep===2?'is-active':''}">2. اطلاعات</div>
     <div class="nxf-tk-step-pill ${state.tkStep===3?'is-active':''}">3. تایید و پرداخت</div>
    </div>
    ${!sel.is_active?`<p style="margin:0;font-size:12px;color:#b42318">این سرویس در حال حاضر توسط مدیریت غیرفعال است و تا زمان اتصال/قیمت‌گذاری امکان ثبت سفارش ندارد.</p>`:`
     ${state.tkStep===1?`
      <div class="nxf-tk-plan-row">
       ${(sel.plans||[]).map(pl=>`<button type="button" class="nxf-tk-dia-btn nxf-tk-plan-btn ${state.tkPlanName===pl.name?'is-selected':''}" data-action="tk-plan" data-plan="${escapeHtml(pl.name)}" data-amt="${Number(pl.amount||0)}">${escapeHtml(pl.name)}</button>`).join('')}
      </div>
      <div class="nxf-tk-field">
       <label for="nxf-tk-amount">${sel.category_group==='ads'?'بودجه کمپین (تومان)':'تعداد / پکیج'}</label>
       <input dir="ltr" lang="en" data-en-digits="1" id="nxf-tk-amount" class="nxf-tk-input" type="text" inputmode="numeric" value="${escapeHtml(state.tkAmount||String(sel.min_amount))}" placeholder="عدد وارد کنید">
      </div>
      <button type="button" class="nxf-tk-dia-btn nxf-tk-buy-btn" data-action="tk-step" data-step="2">ادامه و تکمیل اطلاعات</button>
     `:''}
     ${state.tkStep===2?`
      ${sel.requires_link?`<div class="nxf-tk-field"><label for="nxf-tk-url">لینک ویدئو یا پروفایل تیک‌تاک *</label><input id="nxf-tk-url" class="nxf-tk-input" type="url" value="${escapeHtml(state.tkUrl)}" placeholder="https://www.tiktok.com/@username"></div>`:''}
      ${sel.requires_country?`<div class="nxf-tk-field"><label for="nxf-tk-country">کشور و مخاطب هدف (اختیاری)</label><input id="nxf-tk-country" class="nxf-tk-input" type="text" value="${escapeHtml(state.tkCountry)}" placeholder="مثلاً امارات، ترکیه، اروپا"></div>`:''}
      ${sel.requires_brief?`<div class="nxf-tk-field"><label for="nxf-tk-brief">توضیحات، سناریو یا لینک فایل‌ها *</label><textarea id="nxf-tk-brief" class="nxf-tk-textarea" rows="3" placeholder="خواسته‌های خود را بنویسید (بدون رمز عبور)">${escapeHtml(state.tkBrief)}</textarea></div>`:''}
      ${state.tkQuoteError?`<div class="nxf-field-error">${escapeHtml(state.tkQuoteError)}</div>`:''}
      <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px">
       <button type="button" class="nxf-tk-dia-btn nxf-tk-head-btn" data-action="tk-step" data-step="1">مرحله قبل</button>
       <button type="button" class="nxf-tk-dia-btn nxf-tk-buy-btn ${state.tkQuoteLoading?'is-loading':''}" data-action="tk-step" data-step="3" ${state.tkQuoteLoading?'disabled':''}>${state.tkQuoteLoading?'در حال استعلام…':'محاسبه قیمت سرور'}</button>
      </div>
     `:''}
     ${state.tkStep===3&&state.tkQuote?`
      <div class="nxf-prem-sum-row"><span>سرویس</span><strong>${escapeHtml(state.tkQuote.title_fa)}</strong></div>
      <div class="nxf-prem-sum-row"><span>هزینه پایه</span><strong>${formatMoney(state.tkQuote.base_cost_toman,'تومان')}</strong></div>
      ${state.tkQuote.ad_fee_toman?`<div class="nxf-prem-sum-row"><span>کارمزد اجرا</span><strong>${formatMoney(state.tkQuote.ad_fee_toman,'تومان')}</strong></div>`:''}
      ${state.tkQuote.discount_toman?`<div class="nxf-prem-sum-row"><span>تخفیف</span><strong>${formatMoney(state.tkQuote.discount_toman,'تومان')}</strong></div>`:''}
      <div class="nxf-prem-sum-total"><span>مبلغ نهایی قابل پرداخت</span><strong>${formatMoney(state.tkQuote.total_toman,'تومان')}</strong></div>
      <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px">
       <button type="button" class="nxf-tk-dia-btn nxf-tk-head-btn" data-action="tk-step" data-step="2">ویرایش</button>
       <button type="button" class="nxf-tk-dia-btn nxf-tk-buy-btn ${state.tkBuying?'is-loading':''}" data-action="tk-buy" ${state.tkBuying?'disabled':''}>${state.tkBuying?'در حال ثبت سفارش…':'پرداخت از کیف پول و ثبت سفارش'}</button>
      </div>
     `:''}
    `}
   </section>
  `:''}

  ${(state.tkOrders||[]).length?`
   <section class="nxf-tk-glass-card" aria-label="سفارش‌های تیک‌تاک شما">
    <h3 class="nxf-panel-title" style="margin:0">سفارش‌های تیک‌تاک شما</h3>
    ${state.tkOrders.slice(0,5).map(o=>`<div style="padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.78);border:1px solid rgba(217,164,65,.3);display:grid;gap:3px;font-size:11.5px">
     <div style="display:flex;justify-content:space-between"><strong>${escapeHtml(o.title_fa||o.service_key)}</strong><span class="nxf-card-tag is-live">${escapeHtml(o.status_label||o.status)}</span></div>
     <small style="color:#5E4B6E">${escapeHtml(o.order_code)} · ${formatMoney(o.total_toman,'تومان')}</small>
     ${o.provider_report?`<small style="color:#45105F">${escapeHtml(o.provider_report)}</small>`:''}
    </div>`).join('')}
   </section>
  `:''}

  <div class="nxf-str-note">راهنما: هیچ رمز عبوری از تیک‌تاک دریافت نمی‌شود. برای پیگیری سفارش‌ها می‌توانید از <button type="button" class="nxf-tk-dia-btn nxf-tk-head-btn" data-action="nav" data-page="support">پشتیبانی</button> اقدام کنید.</div>
 </section>`;
}

function r100RenderSocial(svc,products){
 const plat=state.socialPlatform||'instagram';
 const platMeta={
  instagram:{title:'خدمات اینستاگرام',badge:'اینستاگرام',desc:'بسته‌های فالوور، لایک و ویو اینستاگرام مطابق کاتالوگ واقعی فروشگاه.',img:'special/social-instagram.webp',cats:['instagram','instagram_followers','instagram_likes','instagram_views']},
  youtube:{title:'خدمات یوتیوب',badge:'یوتیوب',desc:'بسته‌های ویو و سابسکرایبر یوتیوب با ثبت لینک عمومی کانال یا ویدیو.',img:'special/social-youtube.webp',cats:['youtube','youtube_views','youtube_subscribers']},
  tiktok:{title:'خدمات تیک‌تاک',badge:'تیک‌تاک',desc:'بسته‌های فالوور و لایک تیک‌تاک با بررسی سازگاری و تحویل شفاف.',img:'special/social-tiktok.webp',cats:['tiktok','tiktok_followers','tiktok_likes']}
 }[plat];
 const platProducts=products.filter(p=>platMeta.cats.includes(String(p.category||'').toLowerCase()));
 const subCats=[...new Set(platProducts.map(p=>String(p.category||'').toLowerCase()))];
 const sub=subCats.includes(state.socialSubcat)?state.socialSubcat:'all';
 const shown=sub==='all'?platProducts:platProducts.filter(p=>String(p.category||'').toLowerCase()===sub);
 const sel=r100PickSelected('social_'+plat,shown);
 const catLabels={instagram_followers:'فالوور',instagram_likes:'لایک',instagram_views:'ویو',youtube_views:'ویو',youtube_subscribers:'سابسکرایبر',tiktok_followers:'فالوور',tiktok_likes:'لایک'};
 if(plat==='youtube'){return r100RenderYoutube(svc,products);}
 if(plat==='tiktok'){return `<section class="nxf-page nxf-svc-page">${headerTitle('خدمات تیک‌تاک','TIKORA · Diamond Glass')}
  <div class="nxf-chip-row" role="tablist" aria-label="انتخاب شبکه اجتماعی">
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="instagram"><img src="${imagePath('special/social-instagram.webp')}" alt="">اینستاگرام</button>
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="youtube"><img src="${imagePath('special/social-youtube.webp')}" alt="">یوتیوب</button>
   <button type="button" class="nxf-chip is-active" data-action="social-plat" data-plat="tiktok"><img src="${imagePath('special/social-tiktok.webp')}" alt="">تیک‌تاک</button>
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="facebook"><img src="${imagePath('special/social-platforms.webp')}" alt="">فیسبوک</button>
  </div>
  ${r100RenderTikTok()}
 </section>`;}
 if(plat==='facebook'){return `<section class="nxf-page nxf-svc-page">${headerTitle('خدمات فیسبوک','FAYBOOK · پنل رسمی')}
  <div class="nxf-chip-row" role="tablist" aria-label="انتخاب شبکه اجتماعی">
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="instagram"><img src="${imagePath('special/social-instagram.webp')}" alt="">اینستاگرام</button>
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="youtube"><img src="${imagePath('special/social-youtube.webp')}" alt="">یوتیوب</button>
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="tiktok"><img src="${imagePath('special/social-tiktok.webp')}" alt="">تیک‌تاک</button>
   <button type="button" class="nxf-chip is-active" data-action="social-plat" data-plat="facebook"><img src="${imagePath('special/social-platforms.webp')}" alt="">فیسبوک</button>
  </div>
  ${r100RenderFacebook()}
 </section>`;}
 if(plat==='instagram'){return `<section class="nxf-page nxf-svc-page">${headerTitle('خدمات اینستاگرام','INSTORA · Diamond Glass')}
  <div class="nxf-chip-row" role="tablist" aria-label="انتخاب شبکه اجتماعی">
   <button type="button" class="nxf-chip is-active" data-action="social-plat" data-plat="instagram"><img src="${imagePath('special/social-instagram.webp')}" alt="">اینستاگرام</button>
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="youtube"><img src="${imagePath('special/social-youtube.webp')}" alt="">یوتیوب</button>
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="tiktok"><img src="${imagePath('special/social-tiktok.webp')}" alt="">تیک‌تاک</button>
   <button type="button" class="nxf-chip" data-action="social-plat" data-plat="facebook"><img src="${imagePath('special/social-platforms.webp')}" alt="">فیسبوک</button>
  </div>
  ${r100RenderInstagram()}
 </section>`;}
 return `<section class="nxf-page nxf-svc-page">${headerTitle('شبکه‌های اجتماعی',platMeta.title)}
  <div class="nxf-chip-row" role="tablist" aria-label="انتخاب شبکه اجتماعی">
   <button type="button" class="nxf-chip ${plat==='instagram'?'is-active':''}" data-action="social-plat" data-plat="instagram"><img src="${imagePath('special/social-instagram.webp')}" alt="">اینستاگرام</button>
   <button type="button" class="nxf-chip ${plat==='youtube'?'is-active':''}" data-action="social-plat" data-plat="youtube"><img src="${imagePath('special/social-youtube.webp')}" alt="">یوتیوب</button>
   <button type="button" class="nxf-chip ${plat==='tiktok'?'is-active':''}" data-action="social-plat" data-plat="tiktok"><img src="${imagePath('special/social-tiktok.webp')}" alt="">تیک‌تاک</button>
  </div>
  ${r100Hero(plat,platMeta.badge,platMeta.title,platMeta.desc,platMeta.img)}
  ${subCats.length>1?`<div class="nxf-chip-row"><button type="button" class="nxf-chip ${sub==='all'?'is-active':''}" data-action="social-sub" data-sub="all">همه خدمات</button>${subCats.map(c=>`<button type="button" class="nxf-chip ${sub===c?'is-active':''}" data-action="social-sub" data-sub="${escapeHtml(c)}">${escapeHtml(catLabels[c]||c)}</button>`).join('')}</div>`:''}
  ${shown.length?`
   <section class="nxf-panel"><h3 class="nxf-panel-title">بسته‌های ${escapeHtml(platMeta.badge)}</h3>
    <div class="nxf-pkg-grid">${shown.map(p=>{
     const isSel=sel&&Number(sel.id)===Number(p.id);const live=p.available&&p.price_available&&!p.activation_required;
     return `<button type="button" class="nxf-pkg-card ${isSel?'is-selected':''}" data-action="svc-select" data-svc="social_${plat}" data-id="${Number(p.id)}">
      <span class="nxf-card-tag ${live?'is-live':'is-draft'}">${live?'موجود':'پیش‌نویس'}</span>
      <strong>${escapeHtml(p.name)}</strong>
      <small>${p.price_available?formatMoney(p.price,p.currency):'قیمت در حال بررسی'}</small>
     </button>`;
    }).join('')}</div>
   </section>
   ${r100SvcFormSection(sel,'لینک عمومی مقصد')}
   ${r100OrderSummaryBox(sel,svc)}
   ${r100ProductMetaPanels(sel)}
  `:`<div class="nxf-empty">خدمتی برای این شبکه ثبت نشده است.</div>`}
 </section>`;
}

/* NEXFAI v41 Clean & Simple Crypto Purchase Wizard — No Clutter, No Address Length Limits */
const NXF_CRYPTO_COINS = [
 {
  key:'ton', symbol:'TON', name:'تون‌کوین', tag:'محبوب تلگرام', theme:'is-sapphire',
  icon:'icons/mini/mini-coin-ton.webp',
  networks:[
   {
    id:'TON', label:'شبکه TON', shortLabel:'TON', fee:'',
    placeholder:'آدرس کیف پول TON',
    needsMemo:true
   }
  ],
  presets:[0.1, 1, 5, 10],
  tomanPresets:[1000000, 2500000, 5000000, 10000000],
  refRateToman:480000,
  minCoin:0.1, maxCoin:5000,
  needsMemo:true
 },
 {
  key:'usdt', symbol:'USDT', name:'تتر', tag:'ارز پایدار', theme:'is-emerald',
  icon:'icons/mini/mini-coin-usdt.webp',
  networks:[
   {
    id:'TRC20', label:'TRC20', shortLabel:'TRC20', fee:'1 USDT',
    placeholder:'آدرس کیف پول TRC20',
    needsMemo:false
   },
   {
    id:'TON', label:'TON', shortLabel:'TON', fee:'1 USDT',
    placeholder:'آدرس کیف پول TON',
    needsMemo:true
   },
   {
    id:'BEP20', label:'BEP20', shortLabel:'BEP20', fee:'1 USDT',
    placeholder:'آدرس کیف پول BEP20',
    needsMemo:false
   }
  ],
  presets:[1, 10, 25, 50],
  tomanPresets:[1000000, 2500000, 5000000, 10000000],
  refRateToman:86000,
  minCoin:1, maxCoin:20000,
  needsMemo:false
 },
 {
  key:'trx', symbol:'TRX', name:'ترون', tag:'سریع و به‌صرفه', theme:'is-ruby',
  icon:'icons/mini/mini-coin-trx.webp',
  networks:[
   {
    id:'TRC20', label:'TRC20', shortLabel:'TRC20', fee:'1 TRX',
    placeholder:'آدرس کیف پول TRC20',
    needsMemo:false
   }
  ],
  presets:[1.5, 50, 100, 250],
  tomanPresets:[1000000, 2500000, 5000000, 10000000],
  refRateToman:21000,
  minCoin:1.5, maxCoin:100000,
  needsMemo:false
 },
 {
  key:'dogs', symbol:'DOGS', name:'داگز', tag:'ترند تلگرام', theme:'is-royal',
  icon:'icons/mini/mini-coin-dogs.webp',
  networks:[
   {
    id:'TON', label:'TON', shortLabel:'TON', fee:'150 DOGS',
    placeholder:'آدرس کیف پول TON',
    needsMemo:true
   }
  ],
  presets:[5000, 10000, 25000, 50000],
  tomanPresets:[500000, 1000000, 2500000, 5000000],
  refRateToman:55,
  minCoin:5000, maxCoin:5000000,
  needsMemo:true
 }
];

function nxfCxSanitizeAddr(raw){
 let s=String(raw||'')
  .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'')
  .replace(/\s+/g,'')
  .trim();
 s=s.replace(/^(tron:|ethereum:|ton:\/\/transfer\/|ton:)/i,'').split('?')[0];
 return s;
}

function nxfCxValidateAddr(coinObj, netObj, rawAddr){
 const addr=nxfCxSanitizeAddr(rawAddr);
 if(!addr) return {ok:false, state:'empty', badge:netObj.label, msg:'', switchTo:''};

 const isTronLook=/^T[1-9A-HJ-NP-Za-km-z]{25,40}$/.test(addr);
 const isEvmLook=/^0x[a-fA-F0-9]{40}$/.test(addr);
 const isTonLook=/^(UQ|EQ|kQ|0Q)[A-Za-z0-9_-]{46}$/.test(addr) || /^(-?1|0):[a-fA-F0-9]{64}$/.test(addr);

 if(netObj.id==='TRC20' && isEvmLook && coinObj.networks.some(n=>n.id==='BEP20')){
  return {ok:true,state:'warn',badge:'BEP20؟',msg:'این آدرس شبیه شبکه BEP20 است.',switchTo:'BEP20'};
 }
 if(netObj.id==='TRC20' && isTonLook && coinObj.networks.some(n=>n.id==='TON')){
  return {ok:true,state:'warn',badge:'TON؟',msg:'این آدرس شبیه شبکه TON است.',switchTo:'TON'};
 }
 if(netObj.id==='TON' && isTronLook && coinObj.networks.some(n=>n.id==='TRC20')){
  return {ok:true,state:'warn',badge:'TRC20؟',msg:'این آدرس شبیه شبکه TRC20 است.',switchTo:'TRC20'};
 }
 if(netObj.id==='TON' && isEvmLook && coinObj.networks.some(n=>n.id==='BEP20')){
  return {ok:true,state:'warn',badge:'BEP20؟',msg:'این آدرس شبیه شبکه BEP20 است.',switchTo:'BEP20'};
 }
 if(netObj.id==='BEP20' && isTronLook && coinObj.networks.some(n=>n.id==='TRC20')){
  return {ok:true,state:'warn',badge:'TRC20؟',msg:'این آدرس شبیه شبکه TRC20 است.',switchTo:'TRC20'};
 }
 if(netObj.id==='BEP20' && isTonLook && coinObj.networks.some(n=>n.id==='TON')){
  return {ok:true,state:'warn',badge:'TON؟',msg:'این آدرس شبیه شبکه TON است.',switchTo:'TON'};
 }

 return {ok:true,state:'ok',badge:netObj.id,msg:'',switchTo:''};
}

function nxfCxEnsureState(){
 if(!state.cx){
  state.cx = {
   step: 1,
   coin: 'ton',
   network: 'TON',
   mode: 'coin',
   amount: '10',
   address: '',
   memo: '',
   payMethod: 'card_to_card',
   confirmed: true,
   busy: false,
   err: '',
   submitted: null
  };
 }
 return state.cx;
}
function nxfCxCoin(key){
 return NXF_CRYPTO_COINS.find(c=>c.key===key) || NXF_CRYPTO_COINS[0];
}
function nxfCxNet(coinObj, netId){
 return (coinObj.networks||[]).find(n=>n.id===netId) || coinObj.networks[0];
}
function nxfCxCleanNum(v){
 return r100NormalizeDigits(String(v||'')).replace(/[^0-9.]/g,'');
}
function nxfCxCalc(cx){
 const coin = nxfCxCoin(cx.coin);
 const net = nxfCxNet(coin, cx.network);
 const raw = parseFloat(nxfCxCleanNum(cx.amount)) || 0;
 let coinAmt = 0, tomanAmt = 0;
 if(cx.mode === 'toman'){
  tomanAmt = raw;
  coinAmt = coin.refRateToman > 0 ? (raw / coin.refRateToman) : 0;
 }else{
  coinAmt = raw;
  tomanAmt = Math.round(raw * coin.refRateToman);
 }
 const validAmt = coinAmt >= coin.minCoin && coinAmt <= coin.maxCoin;
 const addr = nxfCxSanitizeAddr(cx.address);
 const addrCheck = nxfCxValidateAddr(coin, net, addr);
 const validAddr = addr.length > 0;
 const needsMemo = !!(net.needsMemo ?? coin.needsMemo);
 return { coin, net, raw, coinAmt, tomanAmt, validAmt, addr, addrCheck, validAddr, needsMemo };
}
function nxfCxFmtCoin(n){
 if(!Number.isFinite(n) || n <= 0) return '0';
 if(n >= 100) return formatNumber(Math.round(n));
 return (Math.round(n * 100) / 100).toString();
}
function nxfCxShortAddr(a){
 const s = nxfCxSanitizeAddr(a);
 if(s.length <= 20) return s;
 return s.slice(0, 9) + '…' + s.slice(-9);
}
function nxfCxUpdateAddrUi(cx, calc){
 const wrap = document.getElementById('nxf-cx-addr-box');
 if(wrap){
  wrap.classList.toggle('is-ok', calc.addrCheck.state==='ok');
  wrap.classList.toggle('is-bad', false);
 }
 const badge = document.getElementById('nxf-cx-addr-badge');
 if(badge){
  badge.className = 'nxf-cx-addr-badge ' + (calc.addrCheck.state==='ok'?'is-ok':'');
  badge.textContent = calc.net.id;
 }
 const clearBtn = document.getElementById('nxf-cx-clear-btn');
 if(clearBtn) clearBtn.style.display = calc.addr ? 'inline-flex' : 'none';
 const statusEl = document.getElementById('nxf-cx-addr-status');
 if(statusEl){
  if(calc.addrCheck.state==='warn' && calc.addrCheck.switchTo){
   statusEl.style.display = 'flex';
   statusEl.className = 'nxf-cx-addr-status';
   statusEl.innerHTML = `<span>${escapeHtml(calc.addrCheck.msg)}</span><button type="button" class="nxf-cx-switch-btn" data-action="cx-switch-net" data-net="${escapeHtml(calc.addrCheck.switchTo)}">تغییر به ${escapeHtml(calc.addrCheck.switchTo)}</button>`;
  }else{
   statusEl.style.display = 'none';
   statusEl.innerHTML = '';
  }
 }
}
function nxfCxBindLiveInputs(){
 const amtEl = document.getElementById('nxf-cx-amount');
 if(amtEl && !amtEl.dataset.cxBound){
  amtEl.dataset.cxBound = '1';
  amtEl.addEventListener('input', ()=>{
   const cx = nxfCxEnsureState();
   cx.amount = amtEl.value;
   cx.err = '';
   const calc = nxfCxCalc(cx);
   const estEl = document.getElementById('nxf-cx-est-val');
   if(estEl){
    estEl.textContent = cx.mode === 'toman'
     ? `≈ ${nxfCxFmtCoin(calc.coinAmt)} ${calc.coin.symbol}`
     : `≈ ${formatNumber(calc.tomanAmt)} تومان`;
   }
   const boxEl = amtEl.closest('.nxf-st-input-box');
   if(boxEl) boxEl.classList.toggle('has-error', !!(cx.amount && !calc.validAmt));
   const errEl = document.getElementById('nxf-cx-inline-err');
   if(errEl) errEl.textContent = '';
  });
 }
 const addrEl = document.getElementById('nxf-cx-address');
 if(addrEl && !addrEl.dataset.cxBound){
  addrEl.dataset.cxBound = '1';
  const applyAddr = ()=>{
   const cx = nxfCxEnsureState();
   const clean = nxfCxSanitizeAddr(addrEl.value);
   if(addrEl.value !== clean) addrEl.value = clean;
   cx.address = clean;
   cx.err = '';
   const calc = nxfCxCalc(cx);
   nxfCxUpdateAddrUi(cx, calc);
   const errEl = document.getElementById('nxf-cx-inline-err');
   if(errEl) errEl.textContent = '';
  };
  addrEl.addEventListener('input', applyAddr);
  addrEl.addEventListener('paste', ()=>setTimeout(applyAddr, 0));
 }
 const memoEl = document.getElementById('nxf-cx-memo');
 if(memoEl && !memoEl.dataset.cxBound){
  memoEl.dataset.cxBound = '1';
  memoEl.addEventListener('input', ()=>{
   const clean = String(memoEl.value||'').replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g,'');
   if(memoEl.value !== clean) memoEl.value = clean;
   nxfCxEnsureState().memo = clean;
  });
 }
}
function nxfCxRerender(){
 const v = $('#view');
 if(!v) return;
 v.innerHTML = r100RenderCrypto(storeServiceForKey('crypto') || {key:'crypto', title:'خرید ارز'});
 setTimeout(nxfCxBindLiveInputs, 0);
}
async function nxfCxSubmitOrder(){
 const cx = nxfCxEnsureState();
 if(cx.busy) return;
 const calc = nxfCxCalc(cx);
 if(!calc.validAmt){ cx.err = `حداقل خرید ${nxfCxFmtCoin(calc.coin.minCoin)} ${calc.coin.symbol} است.`; cx.step = 2; nxfCxRerender(); return; }
 if(!calc.validAddr){ cx.err = 'لطفاً آدرس کیف پول را وارد کنید.'; cx.step = 2; nxfCxRerender(); return; }
 cx.busy = true; cx.err = ''; nxfCxRerender();
 const payLabel = cx.payMethod === 'wallet' ? 'کیف پول نکس‌فای' : (cx.payMethod === 'card_to_card' ? 'کارت به کارت' : 'هماهنگی با پشتیبانی');
 const reqCode = 'CR-' + String(Date.now()).slice(-6);
 const msg = [
  `درخواست خرید ارز (${reqCode})`,
  `ارز: ${calc.coin.symbol} (${calc.coin.name})`,
  `شبکه: ${calc.net.id}`,
  `مقدار: ${nxfCxFmtCoin(calc.coinAmt)} ${calc.coin.symbol}`,
  `معادل تقریبی: ${formatNumber(calc.tomanAmt)} تومان`,
  `آدرس واریز: ${calc.addr}`,
  cx.memo ? `Memo / Tag: ${cx.memo}` : '',
  `روش پرداخت: ${payLabel}`
 ].filter(Boolean).join('\n');
 try{
  await api('/api/miniapp/support', {
   method:'POST',
   body:{
    subject:`خرید ${nxfCxFmtCoin(calc.coinAmt)} ${calc.coin.symbol} (${calc.net.id})`,
    message: msg,
    crypto_meta: {
     coin: calc.coin.symbol,
     network: calc.net.id,
     amount: calc.coinAmt,
     address: calc.addr,
     memo: cx.memo || ''
    }
   }
  });
 }catch(e){
  cx.busy = false;
  showToast(e.message || 'خطا در ثبت درخواست');
  nxfCxRerender();
  return;
 }
 cx.busy = false;
 cx.submitted = {
  code: reqCode,
  coin: calc.coin.symbol,
  coinName: calc.coin.name,
  network: calc.net.id,
  coinAmt: nxfCxFmtCoin(calc.coinAmt),
  tomanAmt: formatNumber(calc.tomanAmt),
  addrShort: nxfCxShortAddr(calc.addr),
  payLabel,
  icon: calc.coin.icon
 };
 cx.step = 4;
 showToast('درخواست خرید ثبت شد');
 nxfCxRerender();
}

function r100RenderCrypto(svc){
 const cx = nxfCxEnsureState();
 const calc = nxfCxCalc(cx);
 const boltIcon = imagePath('icons/premium/prem-bolt.webp');
 const backBtn = `<div class="nxf-px-top-only">
  <button type="button" class="nxf-px-back" data-action="back" aria-label="بازگشت">
   <span class="nxf-px-back-chev" aria-hidden="true">${icons.back}</span>
   <span>بازگشت</span>
  </button>
  <span class="nxf-cx-page-pill">خرید ارز</span>
 </div>`;

 const stepNum = cx.step === 4 ? 3 : cx.step;
 const stepper = cx.step === 4 ? '' : `<div class="nxf-cx-stepper" aria-label="مراحل خرید">
  <button type="button" class="nxf-cx-step ${stepNum===1?'is-active':(stepNum>1?'is-done':'')}" data-action="cx-goto-step" data-step="1">
   <span class="nxf-cx-step-dot">${stepNum>1?'✓':'۱'}</span>
   <span>انتخاب ارز</span>
  </button>
  <span class="nxf-cx-step-line ${stepNum>=2?'is-done':''}"></span>
  <button type="button" class="nxf-cx-step ${stepNum===2?'is-active':(stepNum>2?'is-done':'')}" data-action="cx-goto-step" data-step="2">
   <span class="nxf-cx-step-dot">${stepNum>2?'✓':'۲'}</span>
   <span>مقدار و آدرس</span>
  </button>
  <span class="nxf-cx-step-line ${stepNum>=3?'is-done':''}"></span>
  <button type="button" class="nxf-cx-step ${stepNum===3?'is-active':''}" data-action="cx-goto-step" data-step="3">
   <span class="nxf-cx-step-dot">۳</span>
   <span>ثبت نهایی</span>
  </button>
 </div>`;

 let body = '';
 if(cx.step === 1){
  body = `<div class="nxf-cx-head-note">
   <h2>ارز مورد نظر را انتخاب کنید</h2>
  </div>
  <div class="nxf-cx-coin-grid">
   ${NXF_CRYPTO_COINS.map(c=>{
    const isSel = c.key === cx.coin;
    return `<button type="button" class="nxf-px-card nxf-cx-coin-card ${c.theme} ${isSel?'is-selected':''}" data-action="cx-pick-coin" data-coin="${c.key}">
     <span class="nxf-cx-coin-tag">${c.tag}</span>
     ${isSel?'<span class="nxf-cx-sel-check" aria-hidden="true">✓</span>':''}
     <div class="nxf-cx-icon-wrap"><span class="nxf-cx-icon-glow"></span><img class="nxf-px-anim-box" src="${imagePath(c.icon)}" alt="${c.symbol}" loading="eager" decoding="async"></div>
     <strong class="nxf-cx-sym">${c.symbol}</strong>
     <small class="nxf-cx-fa">${c.name}</small>
     <span class="nxf-cx-net-count">${c.networks.length>1?`${formatNumber(c.networks.length)} شبکه`:c.networks[0].id}</span>
    </button>`;
   }).join('')}
  </div>
  <section class="nxf-cx-card nxf-cx-net-box">
   <div class="nxf-cx-net-head">
    <span>شبکه ${calc.coin.symbol}</span>
    ${calc.net.fee ? `<small>کارمزد: <strong dir="ltr">${calc.net.fee}</strong></small>` : `<small>حداقل: <strong dir="ltr">${nxfCxFmtCoin(calc.coin.minCoin)} ${calc.coin.symbol}</strong></small>`}
   </div>
   <div class="nxf-cx-net-pills">
    ${calc.coin.networks.map(n=>`<button type="button" class="nxf-cx-net-pill ${n.id===calc.net.id?'is-active':''}" data-action="cx-pick-net" data-net="${n.id}" dir="ltr">${n.id}</button>`).join('')}
   </div>
  </section>
  <button type="button" class="nxf-px-btn nxf-px-btn-quick nxf-cx-cta" data-action="cx-next">
   <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
   <span>ادامه با ${calc.coin.symbol}</span>
  </button>`;
 } else if(cx.step === 2){
  const presets = cx.mode === 'toman' ? calc.coin.tomanPresets : calc.coin.presets;
  const addrCls = calc.addrCheck.state==='ok'?'is-ok':'';
  const showWarn = calc.addrCheck.state==='warn' && calc.addrCheck.switchTo;
  body = `<div class="nxf-cx-selected-bar ${calc.coin.theme}">
   <div class="nxf-cx-sel-info">
    <img src="${imagePath(calc.coin.icon)}" alt="${calc.coin.symbol}">
    <div><strong>${calc.coin.symbol} · ${calc.coin.name}</strong><small dir="ltr">${calc.net.id}${calc.net.fee ? ` · ${calc.net.fee}` : ''}</small></div>
   </div>
   <button type="button" class="nxf-cx-change-btn" data-action="cx-goto-step" data-step="1">تغییر</button>
  </div>

  <section class="nxf-cx-card">
   <div class="nxf-cx-mode-toggle" role="tablist">
    <button type="button" class="nxf-cx-mode-btn ${cx.mode==='coin'?'is-active':''}" data-action="cx-mode" data-mode="coin">${calc.coin.symbol}</button>
    <button type="button" class="nxf-cx-mode-btn ${cx.mode==='toman'?'is-active':''}" data-action="cx-mode" data-mode="toman">تومان</button>
   </div>
   <div class="nxf-st-input-box ${cx.amount&&!calc.validAmt?'has-error':''}" style="margin-top:10px">
    <input lang="en" data-en-digits="1" id="nxf-cx-amount" type="text" inputmode="decimal" dir="ltr" value="${escapeHtml(cx.amount)}" placeholder="0" aria-label="مقدار" autocomplete="off">
    <span class="nxf-st-input-unit">${cx.mode==='toman'?'تومان':calc.coin.symbol}</span>
   </div>
   <div class="nxf-cx-presets">
    ${presets.map(p=>`<button type="button" class="nxf-cx-preset ${Number(nxfCxCleanNum(cx.amount))===p?'is-active':''}" data-action="cx-preset" data-val="${p}">${cx.mode==='toman'?`${formatNumber(p/1000000)}M`:formatNumber(p)}</button>`).join('')}
   </div>
   <div class="nxf-cx-est-row">
    <span>معادل تقریبی</span>
    <strong id="nxf-cx-est-val" dir="ltr">${cx.mode==='toman'?`≈ ${nxfCxFmtCoin(calc.coinAmt)} ${calc.coin.symbol}`:`≈ ${formatNumber(calc.tomanAmt)} تومان`}</strong>
   </div>
  </section>

  <section class="nxf-cx-card nxf-cx-addr-card">
   <div class="nxf-cx-field-head">
    <span>آدرس کیف پول</span>
    <span id="nxf-cx-addr-badge" class="nxf-cx-addr-badge ${addrCls}" dir="ltr">${escapeHtml(calc.net.id)}</span>
   </div>
   ${calc.coin.networks.length>1?`<div class="nxf-cx-inline-nets">
    ${calc.coin.networks.map(n=>`<button type="button" class="nxf-cx-inline-net ${n.id===calc.net.id?'is-active':''}" data-action="cx-pick-net" data-net="${n.id}" dir="ltr">${n.id}</button>`).join('')}
   </div>`:''}
   <div id="nxf-cx-addr-box" class="nxf-cx-addr-box ${addrCls}">
    <input id="nxf-cx-address" type="text" dir="ltr" value="${escapeHtml(cx.address)}" placeholder="${escapeHtml(calc.net.placeholder)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="text">
    <button type="button" id="nxf-cx-clear-btn" class="nxf-cx-clear-btn" data-action="cx-clear-addr" aria-label="پاک کردن آدرس" style="display:${calc.addr?'inline-flex':'none'}">×</button>
    <button type="button" class="nxf-cx-paste-btn" data-action="cx-paste-addr">چسباندن</button>
   </div>
   <div id="nxf-cx-addr-status" class="nxf-cx-addr-status" style="display:${showWarn?'flex':'none'}">${showWarn?`<span>${escapeHtml(calc.addrCheck.msg)}</span><button type="button" class="nxf-cx-switch-btn" data-action="cx-switch-net" data-net="${escapeHtml(calc.addrCheck.switchTo)}">تغییر به ${escapeHtml(calc.addrCheck.switchTo)}</button>`:''}</div>
   ${calc.needsMemo?`<div class="nxf-cx-memo-wrap">
    <div class="nxf-cx-memo-head"><span>Memo / Tag</span></div>
    <div class="nxf-cx-memo-box">
     <input id="nxf-cx-memo" type="text" dir="ltr" value="${escapeHtml(cx.memo)}" placeholder="Memo / Tag" autocomplete="off" spellcheck="false">
    </div>
   </div>`:''}
  </section>

  <div id="nxf-cx-inline-err" class="nxf-cx-err">${cx.err?escapeHtml(cx.err):''}</div>
  <div class="nxf-px-actions is-wide">
   <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="cx-prev">قبلی</button>
   <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="cx-next">
    <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
    <span>ادامه</span>
   </button>
  </div>`;
 } else if(cx.step === 3){
  const pays = [
   {id:'card_to_card', title:'کارت به کارت', sub:'ارسال فیش'},
   {id:'wallet', title:'کیف پول', sub:'پرداخت آنی'},
   {id:'manual', title:'پشتیبانی', sub:'هماهنگی مستقیم'}
  ];
  body = `<section class="nxf-cx-card nxf-cx-receipt">
   <div class="nxf-cx-receipt-top">
    <img src="${imagePath(calc.coin.icon)}" alt="${calc.coin.symbol}">
    <div>
     <strong>خرید ${nxfCxFmtCoin(calc.coinAmt)} ${calc.coin.symbol}</strong>
     <small>شبکه: <span dir="ltr">${calc.net.id}</span></small>
    </div>
   </div>
   <div class="nxf-cx-receipt-rows">
    <div><span>مقدار</span><strong dir="ltr">${nxfCxFmtCoin(calc.coinAmt)} ${calc.coin.symbol}</strong></div>
    <div><span>معادل تقریبی</span><strong>${formatNumber(calc.tomanAmt)} تومان</strong></div>
    ${calc.net.fee ? `<div><span>کارمزد شبکه</span><strong dir="ltr">${calc.net.fee}</strong></div>` : ''}
    ${cx.memo?`<div><span>Memo / Tag</span><strong dir="ltr" class="is-mono">${escapeHtml(cx.memo)}</strong></div>`:''}
   </div>
   <div class="nxf-cx-addr-verify" dir="ltr">${escapeHtml(calc.addr)}</div>
  </section>

  <section class="nxf-cx-card">
   <div class="nxf-cx-net-head" style="margin-bottom:8px"><span>روش پرداخت</span></div>
   <div class="nxf-cx-pay-grid">
    ${pays.map(p=>`<button type="button" class="nxf-cx-pay-btn ${cx.payMethod===p.id?'is-active':''}" data-action="cx-pay" data-pay="${p.id}">
     <strong>${p.title}</strong><small>${p.sub}</small>
    </button>`).join('')}
   </div>
  </section>

  <div class="nxf-px-actions is-wide">
   <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="cx-prev" ${cx.busy?'disabled':''}>ویرایش</button>
   <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="cx-submit" ${cx.busy?'disabled':''}>
    <img class="nxf-px-btn-ico nxf-px-anim-bolt" src="${boltIcon}" alt="" aria-hidden="true">
    <span>${cx.busy?'در حال ثبت...':'ثبت سفارش'}</span>
   </button>
  </div>`;
 } else if(cx.step === 4 && cx.submitted){
  const s = cx.submitted;
  body = `<section class="nxf-cx-card nxf-cx-success">
   <div class="nxf-cx-success-ring"><img src="${imagePath(s.icon)}" alt="${s.coin}"></div>
   <h2>سفارش شما ثبت شد</h2>
   <span class="nxf-cx-code-chip" dir="ltr">${escapeHtml(s.code)}</span>
   <div class="nxf-cx-receipt-rows" style="margin-top:12px;text-align:right">
    <div><span>ارز</span><strong dir="ltr">${s.coinAmt} ${s.coin} · ${s.network}</strong></div>
    <div><span>مبلغ تقریبی</span><strong>${s.tomanAmt} تومان</strong></div>
    <div><span>آدرس</span><strong dir="ltr" class="is-mono">${escapeHtml(s.addrShort)}</strong></div>
    <div><span>پرداخت</span><strong>${escapeHtml(s.payLabel)}</strong></div>
   </div>
   <div class="nxf-px-actions is-wide" style="margin-top:14px">
    <button type="button" class="nxf-px-btn nxf-px-btn-cart" data-action="cx-reset">خرید جدید</button>
    <button type="button" class="nxf-px-btn nxf-px-btn-quick" data-action="loyalty-open-page" data-page="orders">پیگیری سفارش</button>
   </div>
  </section>`;
 }

 return `<section class="nxf-px-page nxf-cx-page">${backBtn}${stepper}${body}</section>`;
}

async function renderStore(){
 const svc=storeServiceForKey(state.category);
 if(svc?.kind==='manual-ton'){const v=$('#view');if(v)v.innerHTML=r100RenderCrypto(svc);return;}
 const view=$('#view');if(!view)return;
 view.innerHTML=r100Skeleton(svc?.title||'فروشگاه','در حال دریافت اطلاعات کاتالوگ...');
 try{
  const products=await getProducts();
  const filtered=svc?products.filter(p=>productMatchesService(p,svc)):products;
  const k=svc?.key||'';
  if(k==='premium'){view.innerHTML=r100RenderPremium(svc,filtered);return;}
  if(k==='stars'){view.innerHTML=r100RenderStars(svc,filtered);return;}
  if(k==='gifts'){view.innerHTML=r100RenderGifts(svc,filtered);return;}
  if(k==='boost'){view.innerHTML=r100RenderBoost(svc,filtered);return;}
  if(k==='members'){view.innerHTML=r100RenderMembers(svc,filtered);return;}
  if(k==='reactions'){view.innerHTML=r100RenderReactions(svc,filtered);return;}
  if(k==='views'){view.innerHTML=r100RenderViews(svc,filtered);return;}
  if(k==='ads'){view.innerHTML=r100RenderAds(svc,filtered);return;}
  if(k==='numbers'){view.innerHTML=r100RenderNumbers(svc,filtered);return;}
  if(k==='configs'){view.innerHTML=r100RenderConfigs(svc,filtered);return;}
  if(k==='youtube'){view.innerHTML=r100RenderYoutube(svc,filtered);return;}
  if(k==='tiktok'){view.innerHTML=r100RenderTikTok();return;}
  if(k==='social'){view.innerHTML=r100RenderSocial(svc,filtered);return;}
  if(k==='ai_subscriptions'||['chatgpt','gemini','claude','grok'].includes(k)){if(['chatgpt','gemini','claude','grok'].includes(k)&&state.aiBrand==='all')state.aiBrand=k;r100RenderAiUniverse(svc);return;}
  // Dynamic fallback for any additional admin-created categories
  const sel=r100PickSelected(k||'store',filtered);
  view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle(svc?.title||'فروشگاه','کاتالوگ زنده')}
   ${r100Hero(k||'default','سرویس فروشگاه',svc?.title||'فروشگاه',svc?.desc||'محصولات ثبت‌شده در کاتالوگ فروشگاه',svc?.img||'reference/home-package-art.webp')}
   ${filtered.length?`
    <section class="nxf-panel"><h3 class="nxf-panel-title">محصولات موجود</h3>
     <div class="nxf-pkg-grid">${filtered.map(p=>{
      const isSel=sel&&Number(sel.id)===Number(p.id);const live=p.available&&p.price_available&&!p.activation_required;
      return `<button type="button" class="nxf-pkg-card ${isSel?'is-selected':''}" data-action="svc-select" data-svc="${escapeHtml(k||'store')}" data-id="${Number(p.id)}">
       <span class="nxf-card-tag ${live?'is-live':'is-draft'}">${live?'موجود':'پیش‌نویس'}</span>
       <strong>${escapeHtml(p.name)}</strong>
       <small>${p.price_available?formatMoney(p.price,p.currency):'قیمت در حال بررسی'}</small>
      </button>`;
     }).join('')}</div>
    </section>
    ${r100SvcFormSection(sel)}
    ${r100OrderSummaryBox(sel,svc)}
    ${r100ProductMetaPanels(sel)}
   `:`<div class="nxf-empty">محصول فعالی در این دسته ثبت نشده است.</div>`}
  </section>`;
 }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle(svc?.title||'فروشگاه')}${errorBox(e)}</section>`}
}

/* Complete Support & Ticket Conversation */
async function renderSupport(){
 const view=$('#view');if(!view)return;
 if(state.supportTicketId){
  view.innerHTML=r100Skeleton('جزئیات تیکت','در حال دریافت گفت‌وگو...');
  try{
   const d=await api('/api/miniapp/support/ticket/'+encodeURIComponent(state.supportTicketId));
   const t=d.ticket||{};const msgs=Array.isArray(d.messages)?d.messages:[];
   const closed=/بسته|مختومه|لغو|closed|cancel/i.test(String(t.status||''));
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle(t.subject||'گفت‌وگوی پشتیبانی',`کد تیکت: ${t.ticket_code||t.id}`)}
    <div class="nxf-panel">
     <div class="nxf-info-row"><span>وضعیت</span><strong>${escapeHtml(t.status||'نامشخص')}</strong></div>
     <div class="nxf-info-row"><span>تاریخ ثبت</span><strong>${escapeHtml(t.created_at||'—')}</strong></div>
     <button type="button" class="nxf-secondary" style="margin-top:8px" data-action="support-list">بازگشت به لیست تیکت‌ها</button>
    </div>
    <section class="nxf-panel"><h3 class="nxf-panel-title">پیام‌ها</h3>
     <div class="nxf-ticket-thread">
      ${msgs.length?msgs.map(m=>`<div class="nxf-ticket-msg ${String(m.sender_role||'').toLowerCase()==='admin'?'is-admin':'is-user'}">
       <div class="nxf-ticket-msg-head"><span>${String(m.sender_role||'').toLowerCase()==='admin'?'پشتیبانی NEXFAI':'شما'}</span><span>${escapeHtml(m.created_at||'')}</span></div>
       <div style="white-space:pre-line">${escapeHtml(m.message_text||'')}</div>
      </div>`).join(''):'<div class="nxf-empty">پیامی در این تیکت ثبت نشده است.</div>'}
     </div>
    </section>
    ${!closed?`<section class="nxf-panel"><h3 class="nxf-panel-title">ارسال پاسخ جدید</h3>
     <div class="nxf-svc-form">
      <div class="nxf-field"><textarea id="nxf-support-reply-text" placeholder="پاسخ یا توضیحات تکمیلی خود را بنویسید..."></textarea></div>
      <button type="button" class="nxf-primary" data-action="support-reply-submit" data-id="${Number(t.id||state.supportTicketId)}" ${state.supportBusy?'disabled':''}>${state.supportBusy?'در حال ارسال...':'ارسال پاسخ'}</button>
     </div>
    </section>`:`<div class="nxf-empty">این تیکت بسته شده است؛ برای موضوع جدید تیکت تازه ثبت کنید.</div>`}
   </section>`;
  }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle('جزئیات تیکت')}${errorBox(e)}<button type="button" class="nxf-secondary" data-action="support-list">بازگشت به لیست تیکت‌ها</button></section>`}
  return;
 }
 view.innerHTML=r100Skeleton('پشتیبانی','در حال دریافت تیکت‌ها...');
 try{
  const d=await api('/api/miniapp/support');
  const items=Array.isArray(d.tickets)?d.tickets:[];
  view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('پشتیبانی','ثبت و پیگیری تیکت')}
   <section class="nxf-panel"><h3 class="nxf-panel-title">ثبت تیکت جدید</h3>
    <div class="nxf-svc-form">
     <div class="nxf-field"><div class="nxf-field-label"><span>موضوع درخواست</span><span class="nxf-field-req">الزامی</span></div><input id="nxf-sup-subject" type="text" maxlength="120" placeholder="مثلاً پیگیری سفارش یا سوال درباره کیف پول"></div>
     <div class="nxf-field"><div class="nxf-field-label"><span>کد سفارش مرتبط</span><span class="nxf-field-opt">اختیاری</span></div><input id="nxf-sup-order" type="text" data-ltr="1" maxlength="64" placeholder="مثلاً ORD-1234"></div>
     <div class="nxf-field"><div class="nxf-field-label"><span>شرح کامل پیام</span><span class="nxf-field-req">الزامی</span></div><textarea id="nxf-sup-message" maxlength="2000" placeholder="جزئیات درخواست خود را دقیق بنویسید..."></textarea></div>
     <button type="button" class="nxf-primary" data-action="support-create" ${state.supportBusy?'disabled':''}>${state.supportBusy?'در حال ثبت...':'ثبت تیکت پشتیبانی'}</button>
    </div>
   </section>
   <section class="nxf-panel"><h3 class="nxf-panel-title">تیکت‌های ثبت‌شده (${formatNumber(items.length)})</h3>
    ${items.length?`<div class="nxf-list">${items.map(t=>`<button type="button" class="nxf-ticket-card" data-action="support-open" data-id="${Number(t.id)}">
     <div class="nxf-list-item-top"><strong>${escapeHtml(t.subject||'پشتیبانی')}</strong><span class="nxf-card-tag">${escapeHtml(t.status||'جدید')}</span></div>
     <small>${escapeHtml(t.ticket_code||'')} · ${escapeHtml(t.created_at||'')}</small>
    </button>`).join('')}</div>`:'<div class="nxf-empty">هنوز تیکتی ثبت نکرده‌اید.</div>'}
   </section>
  </section>`;
 }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle('پشتیبانی')}${errorBox(e)}</section>`}
}

/* Complete Settings & Personalization + Addresses */
async function renderSettings(){
 const view=$('#view');if(!view)return;
 view.innerHTML=r100Skeleton('تنظیمات حساب','در حال دریافت تنظیمات...');
 try{
  const [profRes,persRes,addrRes]=await Promise.all([
   api('/api/miniapp/profile').catch(()=>({})),
   api('/api/miniapp/personalization').catch(()=>({})),
   api('/api/miniapp/addresses').catch(()=>({}))
  ]);
  const profile=profRes.profile||state.bootstrap?.profile||{};
  const prefs=persRes.preferences||{};
  const interests=Array.isArray(prefs.interest_keys)?prefs.interest_keys:[];
  const cats=Array.isArray(persRes.categories)?persRes.categories:[];
  const addrs=Array.isArray(addrRes.addresses)?addrRes.addresses:[];
  view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('تنظیمات حساب','ترجیحات و مشخصات حساب')}
   <section class="nxf-panel"><h3 class="nxf-panel-title">اطلاعات هویتی تلگرام</h3>
    <div class="nxf-info-row"><span>نام نمایشی</span><strong>${escapeHtml(profile.first_name||'کاربر NEXFAI')}</strong></div>
    <div class="nxf-info-row"><span>نام کاربری</span><strong>${profile.username?'@'+escapeHtml(profile.username):'تنظیم‌نشده'}</strong></div>
    <div class="nxf-info-row"><span>شناسه تلگرام</span><strong>${escapeHtml(String(profile.id||'—'))}</strong></div>
    <button type="button" class="nxf-secondary" style="margin-top:8px" data-action="loyalty-open-page" data-page="security">مدیریت امنیت حساب</button>
   </section>
   <section class="nxf-panel"><h3 class="nxf-panel-title">شخصی‌سازی و دسته‌های موردعلاقه</h3>
    <label class="nxf-toggle-row"><span>فعال‌سازی پیشنهادهای شخصی‌سازی‌شده</span><input id="nxf-pref-enabled" type="checkbox" ${prefs.enabled?'checked':''}></label>
    ${cats.length?`<div class="nxf-chip-row" style="margin-top:10px">${cats.map(c=>{
     const k=String(c.key||c.category_key||'');const on=interests.includes(k);
     return `<button type="button" class="nxf-chip ${on?'is-active':''}" data-action="pref-cat-toggle" data-key="${escapeHtml(k)}">${escapeHtml(c.display_name||k)}</button>`;
    }).join('')}</div>`:''}
    <button type="button" class="nxf-primary" style="margin-top:12px" data-action="pref-save">ذخیره تنظیمات شخصی‌سازی</button>
   </section>
   <section class="nxf-panel"><h3 class="nxf-panel-title">مقاصد و آیدی‌های ذخیره‌شده (${formatNumber(addrs.length)})</h3>
    ${addrs.length?`<div class="nxf-list">${addrs.map(a=>`<div class="nxf-list-item"><strong>${escapeHtml(a.label||a.title||'مقصد')}</strong><small>${escapeHtml(a.target_value||a.address_text||'')}</small></div>`).join('')}</div>`:'<div class="nxf-empty">هنوز آیدی یا مقصد ذخیره‌شده‌ای ندارید.</div>'}
   </section>
  </section>`;
 }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle('تنظیمات حساب')}${errorBox(e)}</section>`}
}

/* Complete Security & Security Cases */
async function renderSecurity(){
 const view=$('#view');if(!view)return;
 view.innerHTML=r100Skeleton('امنیت حساب','در حال بررسی وضعیت امنیتی...');
 try{
  const [profRes,secRes]=await Promise.all([
   api('/api/miniapp/profile').catch(()=>({})),
   api('/api/miniapp/security/cases').catch(()=>({}))
  ]);
  const profile=profRes.profile||state.bootstrap?.profile||{};
  const cases=Array.isArray(secRes.cases)?secRes.cases:[];
  view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('امنیت حساب','وضعیت نشست و پرونده‌های امنیتی')}
   <section class="nxf-panel"><h3 class="nxf-panel-title">وضعیت احراز هویت مینی‌اپ</h3>
    <ul class="nxf-checklist">
     <li><i>✓</i><span>احراز هویت امضاشده از طریق Telegram Mini App (initData) روی سرور بررسی می‌شود.</span></li>
     <li><i>✓</i><span>شناسه کاربری فعال: ${escapeHtml(String(profile.id||'—'))}</span></li>
     <li><i>✓</i><span>تمام عملیات مالی، تغییر موجودی و دسترسی مدیریتی فقط با تأیید سمت سرور انجام می‌شوند.</span></li>
    </ul>
   </section>
   <section class="nxf-panel"><h3 class="nxf-panel-title">پرونده‌ها و هشدارهای امنیتی (${formatNumber(cases.length)})</h3>
    ${cases.length?`<div class="nxf-list">${cases.map(c=>`<article class="nxf-list-item">
     <div class="nxf-list-item-top"><strong>${escapeHtml(c.category||'بررسی امنیتی')}</strong><span class="nxf-card-tag">${escapeHtml(c.status||'')}</span></div>
     <small>${escapeHtml(c.reason||c.action_note||'')}</small>
     <small>${escapeHtml(c.case_code||'')} · ${escapeHtml(c.created_at||'')}</small>
    </article>`).join('')}</div>`:'<div class="nxf-empty">هیچ پرونده یا هشدار امنیتی برای حساب شما ثبت نشده است.</div>'}
   </section>
  </section>`;
 }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle('امنیت حساب')}${errorBox(e)}</section>`}
}

/* Complete Wallet Transfer */
async function renderWalletTransfer(){
 const view=$('#view');if(!view)return;
 view.innerHTML=r100Skeleton('انتقال موجودی','در حال دریافت موجودی کیف پول...');
 try{
  const w=await loadWalletData(true);
  const balance=Number(w?.balance??0);
  const res=state.walletTransferResult;
  view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('انتقال موجودی','انتقال اعتبار نکسا به کاربر دیگر')}
   <section class="nxf-panel">
    <div class="nxf-info-row"><span>موجودی قابل انتقال</span><strong>${formatMoney(balance,'تومان')}</strong></div>
   </section>
   ${res?`<section class="nxf-panel" style="border-color:rgba(36,115,68,.35);background:#f3fbf6">
    <h3 class="nxf-panel-title">انتقال با موفقیت انجام شد</h3>
    <div class="nxf-info-row"><span>مبلغ انتقال</span><strong>${formatMoney(res.amount||0,'تومان')}</strong></div>
    <div class="nxf-info-row"><span>کد پیگیری</span><strong>${escapeHtml(res.reference||'—')}</strong></div>
    <button type="button" class="nxf-secondary" style="margin-top:8px" data-action="wallet-transfer-reset">انجام انتقال جدید</button>
   </section>`:''}
   <section class="nxf-panel"><h3 class="nxf-panel-title">فرم انتقال موجودی</h3>
    <div class="nxf-svc-form">
     <div class="nxf-field"><div class="nxf-field-label"><span>شناسه عددی تلگرام گیرنده</span><span class="nxf-field-req">الزامی</span></div><input dir="ltr" lang="en" data-en-digits="1" id="nxf-wt-receiver" type="text" data-ltr="1" inputmode="numeric" placeholder="مثلاً 123456789"></div>
     <div class="nxf-field"><div class="nxf-field-label"><span>مبلغ انتقال (تومان)</span><span class="nxf-field-req">الزامی</span></div><input dir="ltr" lang="en" data-en-digits="1" id="nxf-wt-amount" type="text" data-ltr="1" inputmode="numeric" placeholder="مثلاً 50000"></div>
     <button type="button" class="nxf-primary" data-action="wallet-transfer-submit" ${state.walletTransferBusy?'disabled':''}>${state.walletTransferBusy?'در حال انتقال...':'تایید و انتقال موجودی'}</button>
     <button type="button" class="nxf-secondary" data-action="loyalty-open-page" data-page="wallet">بازگشت به کیف پول</button>
    </div>
   </section>
  </section>`;
 }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle('انتقال موجودی')}${errorBox(e)}</section>`}
}

/* Complete Admin Hub (Catalog + Create Product + Cost/Supplier + Orders + Support + Wallet + Dashboard) */

function renderAdminCatalog(){return renderAdminHub('catalog');}
async function renderAdminHub(tab){
 state.adminTab=tab||state.adminTab||'catalog';
 const view=$('#view');if(!view)return;
 const t=state.adminTab;
 const tabsHtml=`<div class="nxf-admin-tabs">
  <button type="button" class="nxf-chip ${t==='catalog'?'is-active':''}" data-action="admin-tab" data-tab="catalog">کاتالوگ</button>
  <button type="button" class="nxf-chip ${t==='reactions'?'is-active':''}" data-action="admin-tab" data-tab="reactions">ری‌اکشن‌ها</button>
  <button type="button" class="nxf-chip ${t==='orders'?'is-active':''}" data-action="admin-tab" data-tab="orders">سفارش‌ها</button>
  <button type="button" class="nxf-chip ${t==='bulk'?'is-active':''}" data-action="admin-tab" data-tab="bulk">چندلینکی</button>
  <button type="button" class="nxf-chip ${t==='wallet'?'is-active':''}" data-action="admin-tab" data-tab="wallet">کیف پول</button>
  <button type="button" class="nxf-chip ${t==='support'?'is-active':''}" data-action="admin-tab" data-tab="support">پشتیبانی</button>
  <button type="button" class="nxf-chip ${t==='dashboard'?'is-active':''}" data-action="admin-tab" data-tab="dashboard">آمار</button>
 <button type="button" class="nxf-chip ${t==='instagram'?'is-active':''}" data-action="admin-tab" data-tab="instagram">اینستاگرام</button>
  <button type="button" class="nxf-chip ${t==='youtube'?'is-active':''}" data-action="admin-tab" data-tab="youtube">یوتیوب</button>
  <button type="button" class="nxf-chip ${t==='facebook'?'is-active':''}" data-action="admin-tab" data-tab="facebook">فیسبوک</button>
  <button type="button" class="nxf-chip ${t==='tiktok'?'is-active':''}" data-action="admin-tab" data-tab="tiktok">تیک‌تاک</button>
  <button type="button" class="nxf-chip ${t==='ai'?'is-active':''}" data-action="admin-tab" data-tab="ai">هوش مصنوعی</button>
 </div>`;
 view.innerHTML=r100Skeleton('پنل مدیریت NEXFAI','در حال دریافت اطلاعات...');
 try{
  if(t==='ai'){return r100RenderAdminAiPanel(view,tabsHtml);}
  if(t==='bulk'){
   const [ordRes,repRes]=await Promise.all([api('/api/miniapp/admin/bulk/orders'),api('/api/miniapp/admin/bulk/report')]);
   const parents=Array.isArray(ordRes.orders)?ordRes.orders:[];
   const cs=repRes.child_status_counts||{};
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت سفارش‌های چندلینکی','سفارش مادر · زیرسفارش‌ها · گزارش Adapterها')}${tabsHtml}
    <div class="nxf-admin-kpi-grid">
     <div class="nxf-admin-kpi"><small>سفارش‌های مادر</small><strong>${formatNumber(repRes.total_parent_orders||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>درآمد پرداخت‌شده</small><strong>${formatMoney(repRes.paid_revenue_toman||0,'تومان')}</strong></div>
     <div class="nxf-admin-kpi"><small>زیرسفارش تحویل‌شده</small><strong>${formatNumber(cs.delivered||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>نیازمند بررسی/خطا</small><strong>${formatNumber(cs.failed||0)}</strong></div>
    </div>
    <section class="nxf-panel"><h3 class="nxf-panel-title">وضعیت Adapter سرویس‌ها</h3>
     <div class="nxf-pkg-list">${(repRes.adapters||[]).map(a=>`<div class="nxf-pkg-card">
      <div class="nxf-pkg-card-row"><strong>${escapeHtml(a.title)}</strong><span class="nxf-card-tag ${a.multi_supported?'is-live':'is-draft'}">${a.multi_supported?`چندمقصدی (حداکثر ${formatNumber(a.max_destinations)})`:'تک‌مقصدی'}</span></div>
      <small>${escapeHtml(a.notes||'')}</small>
     </div>`).join('')}</div>
    </section>
    <section class="nxf-panel"><h3 class="nxf-panel-title">فهرست سفارش‌های مادر</h3>
     ${parents.length?parents.map(p=>`<div class="nxf-pkg-card" style="margin-bottom:8px">
      <div class="nxf-pkg-card-row"><strong>${escapeHtml(p.parent_order_code)} · ${escapeHtml(p.service_key)}</strong><span>${formatMoney(p.total_amount,p.currency)}</span></div>
      <small>وضعیت: ${escapeHtml(p.overall_status)} · پرداخت: ${escapeHtml(p.payment_status)} · ${formatNumber((p.children||[]).length)} زیرسفارش</small>
      ${(p.children||[]).map(c=>`<div style="font-size:11px;margin-top:4px;display:flex;justify-content:space-between;gap:6px">
       <span style="direction:ltr">${escapeHtml(c.destination)} (×${formatNumber(c.quantity)})</span>
       <span>${escapeHtml(c.delivery_status)}${c.delivery_status==='failed'?` <button type="button" class="nxf-chip" data-action="admin-bulk-retry" data-cid="${Number(c.id)}" data-pid="${Number(p.id)}">تلاش مجدد</button>`:''}</span>
      </div>`).join('')}
     </div>`).join(''):'<div class="nxf-empty">هنوز سفارش چندلینکی ثبت نشده است.</div>'}
    </section>
   </section>`;
   return;
  }
  if(t==='reactions'){
   const d=await api('/api/miniapp/admin/reactions');
   const items=Array.isArray(d.items)?d.items:[];
   const st=d.stats||{};
   const disc=state.adminRxDiscovered;
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت ری‌اکشن تلگرام','کاتالوگ پویا · Normal / Premium / Star')}${tabsHtml}
    <div class="nxf-admin-kpi-grid">
     <div class="nxf-admin-kpi"><small>کل محصولات</small><strong>${formatNumber(st.total||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>عادی (Normal)</small><strong>${formatNumber(st.normal||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>پرمیوم (Premium)</small><strong>${formatNumber(st.premium||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>استاری (Star)</small><strong>${formatNumber(st.star||0)}</strong></div>
    </div>
    <section class="nxf-panel">
     <h3 class="nxf-panel-title">شناسایی واکنش‌های تلگرام</h3>
     <button type="button" class="nxf-primary" data-action="admin-rx-discover" ${state.adminRxBusy?'disabled':''}>${state.adminRxBusy?'در حال دریافت…':'دریافت فهرست واکنش‌های استاندارد تلگرام'}</button>
     ${disc?`<p style="font-size:11px;margin:8px 0">${escapeHtml(disc.api_limitations||'')}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${(disc.candidates||[]).map(c=>`<button type="button" class="nxf-chip" data-action="admin-rx-fill" data-emoji="${escapeHtml(c.reaction_id)}" data-name="${escapeHtml(c.name)}">${escapeHtml(c.reaction_id)} ${escapeHtml(c.original_name)}${c.already_registered?' ✓':''}</button>`).join('')}</div>`:''}
    </section>
    <section class="nxf-panel">
     <h3 class="nxf-panel-title">افزودن دستی یا تبدیل به محصول</h3>
     <div class="nxf-admin-product-fields">
      <label>نام محصول فارسی<input id="nxf-rx-adm-name" type="text" placeholder="مثلاً ری‌اکشن قلب"></label>
      <label>دسته سرویس<select id="nxf-rx-adm-tier"><option value="normal">Normal (عادی)</option><option value="premium">Premium (پرمیوم)</option><option value="star">Star (استاری)</option></select></label>
      <label>شناسه واکنش / ایموجی<input id="nxf-rx-adm-id" type="text" placeholder="❤️ یا شناسه"></label>
      <label>شناسه Custom Emoji (برای پرمیوم)<input id="nxf-rx-adm-ceid" type="text" placeholder="اختیاری"></label>
      <label>مدل فروش<select id="nxf-rx-adm-model"><option value="single">فروش تکی</option><option value="bundle">بسته ترکیبی</option><option value="custom_qty">تعداد دلخواه</option></select></label>
      <label>قیمت بسته (تومان)<input id="nxf-rx-adm-price" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="0"></label>
      <label>قیمت هر واحد (برای تعداد دلخواه)<input id="nxf-rx-adm-unit" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="0"></label>
      <label>حداقل سفارش<input id="nxf-rx-adm-min" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="10"></label>
      <label>حداکثر سفارش<input id="nxf-rx-adm-max" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="10000"></label>
      <label>نام تأمین‌کننده<input id="nxf-rx-adm-sup" type="text" placeholder="اختیاری"></label>
      <label>شناسه سرویس تأمین‌کننده<input id="nxf-rx-adm-supid" type="text" placeholder="اختیاری"></label>
      <label style="display:flex;align-items:center;gap:8px"><input id="nxf-rx-adm-active" type="checkbox"> فعال برای فروش</label>
      <button type="button" class="nxf-primary" data-action="admin-rx-create" ${state.adminRxBusy?'disabled':''}>ثبت محصول ری‌اکشن</button>
     </div>
    </section>
    ${items.length?items.map(p=>`<article class="nxf-admin-product">
     <div class="nxf-admin-product-head">
      <div><strong>${escapeHtml(p.reaction_id||p.icon||'💜')} ${escapeHtml(p.name)}</strong><small>${escapeHtml(p.category)} · ${formatMoney(p.price||0,p.currency||'تومان')}</small></div>
      <span class="nxf-admin-pill">${p.active?'فعال':'پیش‌نویس'}</span>
     </div>
     <div class="nxf-admin-actions" style="margin-top:8px">
      <button type="button" class="nxf-primary" data-action="admin-rx-toggle" data-id="${Number(p.id)}" data-active="${p.active?'0':'1'}">${p.active?'غیرفعال‌سازی':'فعال‌سازی'}</button>
      <button type="button" class="nxf-secondary" data-action="admin-rx-archive" data-id="${Number(p.id)}">آرشیو</button>
     </div>
    </article>`).join(''):'<div class="nxf-empty">محصول ری‌اکشنی ثبت نشده است.</div>'}
   </section>`;
   return;
  }
  if(t==='youtube'){
   const [pRes,oRes]=await Promise.all([api('/api/miniapp/admin/products'),api('/api/miniapp/admin/orders')]);
   const ytProds=(Array.isArray(pRes.products)?pRes.products:[]).filter(p=>String(p.category||'').toLowerCase().startsWith('youtube'));
   const ytOrds=(Array.isArray(oRes.orders)?oRes.orders:[]).filter(o=>String(o.category||o.product_name||'').toLowerCase().includes('youtube')||String(o.product_name||'').includes('یوتیوب'));
   const ytRev=ytOrds.filter(o=>String(o.payment_status||'').toLowerCase()==='paid').reduce((s,o)=>s+Number(o.price||0),0);
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت خدمات یوتیوب','TUBEX · سرویس‌ها، قیمت و سفارش‌ها')}${tabsHtml}
    <div class="nxf-admin-kpi-grid">
     <div class="nxf-admin-kpi"><small>سرویس‌های یوتیوب</small><strong>${formatNumber(ytProds.length)}</strong></div>
     <div class="nxf-admin-kpi"><small>سرویس‌های فعال</small><strong>${formatNumber(ytProds.filter(p=>p.active).length)}</strong></div>
     <div class="nxf-admin-kpi"><small>سفارش‌های یوتیوب</small><strong>${formatNumber(ytOrds.length)}</strong></div>
     <div class="nxf-admin-kpi"><small>فروش پرداخت‌شده</small><strong>${formatMoney(ytRev,'تومان')}</strong></div>
    </div>
    <section class="nxf-panel"><h3 class="nxf-panel-title">مدیریت سرویس‌ها و قیمت‌های یوتیوب</h3>
     ${ytProds.length?ytProds.map(p=>`<div class="nxf-pkg-card" style="margin-bottom:8px;display:grid;gap:6px">
      <div class="nxf-pkg-card-row"><strong>${escapeHtml(p.name)}</strong><span class="nxf-card-tag ${p.active?'is-live':'is-draft'}">${p.active?'فعال':'غیرفعال'}</span></div>
      <div style="display:flex;gap:6px;align-items:center">
       <input dir="ltr" lang="en" data-en-digits="1" id="nxf-adm-yt-price-${Number(p.id)}" type="text" inputmode="numeric" value="${Number(p.price||0)}" style="flex:1;padding:6px 8px;border-radius:10px;border:1px solid rgba(120,0,168,.2);font:inherit;font-size:12px">
       <button type="button" class="nxf-chip" data-action="admin-yt-price" data-id="${Number(p.id)}">ذخیره قیمت</button>
       <button type="button" class="nxf-chip" data-action="admin-yt-toggle" data-id="${Number(p.id)}" data-active="${p.active?'1':'0'}">${p.active?'غیرفعال‌سازی':'فعال‌سازی'}</button>
      </div>
     </div>`).join(''):'<div class="nxf-empty">محصولی در دسته‌بندی یوتیوب ثبت نشده است.</div>'}
    </section>
    <section class="nxf-panel"><h3 class="nxf-panel-title">سفارش‌های یوتیوب</h3>
     ${ytOrds.length?ytOrds.slice(0,20).map(o=>`<div class="nxf-pkg-card" style="margin-bottom:6px">
      <div class="nxf-pkg-card-row"><strong>#${escapeHtml(o.order_code||o.id)} · ${escapeHtml(o.product_name||'یوتیوب')}</strong><span>${formatMoney(o.price||0,'تومان')}</span></div>
      <small>وضعیت: ${escapeHtml(o.status||'ثبت‌شده')}</small>
     </div>`).join(''):'<div class="nxf-empty">هنوز سفارش یوتیوبی ثبت نشده است.</div>'}
    </section>
   </section>`;
   return;
  }
  if(t==='tiktok'){
   const d=await api('/api/miniapp/admin/tiktok');
   const provs=d.providers||[],svcs=d.services||[],ords=d.orders||[],sts=d.statuses||{};
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت خدمات تیک‌تاک','Provider · تعرفه · سفارش‌ها')}${tabsHtml}
    <section class="nxf-panel"><h3 class="nxf-panel-title">اتصال Provider تیک‌تاک</h3>
     <div style="display:grid;gap:8px">
      <input id="nxf-adm-tk-pname" class="nxf-input" placeholder="نام Provider" value="${escapeHtml(provs[0]?.name||'')}">
      <input id="nxf-adm-tk-purl" class="nxf-input" placeholder="API URL" value="${escapeHtml(provs[0]?.api_url||'')}">
      <input id="nxf-adm-tk-pkey" class="nxf-input" type="password" placeholder="API Key (در صورت تغییر وارد شود)">
      <select id="nxf-adm-tk-ptype" class="nxf-input"><option value="manual_agency">بررسی/اجرای دستی تاییدشده</option><option value="official_tiktok_ads">TikTok Ads API رسمی</option></select>
      <label style="font-size:12px"><input id="nxf-adm-tk-pact" type="checkbox" ${provs[0]?.is_active?'checked':''}> فعال‌سازی Provider</label>
      <button type="button" class="nxf-btn nxf-btn-primary" data-action="admin-tk-save-provider">ذخیره Provider</button>
     </div>
    </section>
    <section class="nxf-panel"><h3 class="nxf-panel-title">خدمات و تعرفه‌های تیک‌تاک</h3>
     ${svcs.map(s=>`<div style="padding:10px;border-radius:12px;background:#fff;border:1px solid #eadcf4;margin-bottom:8px;display:grid;gap:6px">
      <div style="display:flex;justify-content:space-between"><strong>${escapeHtml(s.title_fa)}</strong><span class="nxf-card-tag ${s.is_active?'is-live':'is-draft'}">${s.is_active?'فعال':'غیرفعال'}</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
       <input id="nxf-adm-tk-base-${escapeHtml(s.service_key)}" class="nxf-input" placeholder="قیمت پایه" value="${Number(s.base_price_toman||0)}">
       <input id="nxf-adm-tk-fee-${escapeHtml(s.service_key)}" class="nxf-input" placeholder="کارمزد ٪" value="${Number(s.ad_budget_fee_percent||0)}">
       <input id="nxf-adm-tk-disc-${escapeHtml(s.service_key)}" class="nxf-input" placeholder="تخفیف ٪" value="${Number(s.discount_percent||0)}">
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
       <input id="nxf-adm-tk-min-${escapeHtml(s.service_key)}" class="nxf-input" placeholder="حداقل" value="${Number(s.min_amount||1)}">
       <input id="nxf-adm-tk-max-${escapeHtml(s.service_key)}" class="nxf-input" placeholder="حداکثر" value="${Number(s.max_amount||1000000)}">
      </div>
      <div style="display:flex;gap:6px">
       <button type="button" class="nxf-btn" data-action="admin-tk-save-svc" data-key="${escapeHtml(s.service_key)}" data-active="${s.is_active?'1':'0'}" data-toggle="0">ذخیره تعرفه</button>
       <button type="button" class="nxf-btn nxf-btn-primary" data-action="admin-tk-save-svc" data-key="${escapeHtml(s.service_key)}" data-active="${s.is_active?'1':'0'}" data-toggle="1">${s.is_active?'غیرفعال‌کردن':'فعال‌سازی'}</button>
      </div>
     </div>`).join('')}
    </section>
    <section class="nxf-panel"><h3 class="nxf-panel-title">سفارش‌های تیک‌تاک (${formatNumber(ords.length)})</h3>
     ${ords.map(o=>`<div style="padding:10px;border-radius:12px;background:#fff;border:1px solid #eadcf4;margin-bottom:8px;display:grid;gap:6px">
      <div style="display:flex;justify-content:space-between"><strong>${escapeHtml(o.order_code)} · ${escapeHtml(o.title_fa||o.service_key)}</strong><span>${formatMoney(o.total_toman,'تومان')}</span></div>
      <select id="nxf-adm-tk-ost-${o.id}" class="nxf-input">${Object.entries(sts).map(([k,v])=>`<option value="${escapeHtml(k)}" ${o.status===k?'selected':''}>${escapeHtml(v)}</option>`).join('')}</select>
      <input id="nxf-adm-tk-orep-${o.id}" class="nxf-input" placeholder="گزارش اجرا / Provider" value="${escapeHtml(o.provider_report||'')}">
      <button type="button" class="nxf-btn nxf-btn-primary" data-action="admin-tk-ord-status" data-id="${o.id}">ثبت وضعیت</button>
     </div>`).join('')||'<p style="font-size:12px">هنوز سفارشی ثبت نشده است.</p>'}
    </section>
   </section>`;
   return;
  }
  if(t==='facebook'){
   const d=await api('/api/miniapp/admin/facebook');
   const prov=(d.providers&&d.providers[0])||{};
   const svcs=Array.isArray(d.services)?d.services:[];
   const ords=Array.isArray(d.orders)?d.orders:[];
   const st=d.stats||{};
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت خدمات فیسبوک','Meta API · سرویس‌ها · سفارش‌ها')}${tabsHtml}
    <div class="nxf-admin-kpi-grid">
     <div class="nxf-admin-kpi"><small>کل سفارش‌ها</small><strong>${formatNumber(st.total_orders||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>درآمد کل</small><strong>${formatMoney(st.total_revenue_toman||0,'تومان')}</strong></div>
     <div class="nxf-admin-kpi"><small>خطاهای ثبت‌شده</small><strong>${formatNumber(st.error_count||0)}</strong></div>
    </div>
    <section class="nxf-panel"><h3 class="nxf-panel-title">تنظیمات Provider و Meta API</h3>
     <div style="display:grid;gap:8px">
      <input id="nxf-fb-adm-pname" class="nxf-input" value="${escapeHtml(prov.name||'Meta Marketing API')}" placeholder="نام Provider">
      <select id="nxf-fb-adm-padapter" class="nxf-input"><option value="meta_marketing_v19">Meta Marketing API v19</option><option value="manual_verified">تأیید و اجرای دستی کارشناس</option></select>
      <input id="nxf-fb-adm-purl" class="nxf-input" value="${escapeHtml(prov.base_url||'')}" placeholder="Base URL (اختیاری)">
      <input id="nxf-fb-adm-pkey" class="nxf-input" type="password" placeholder="Access Token / API Key (${escapeHtml(prov.api_key_masked||'ثبت نشده')})">
      <input id="nxf-fb-adm-pacct" class="nxf-input" value="${escapeHtml(prov.ad_account_id||'')}" placeholder="Ad Account ID پیش‌فرض">
      <label style="font-size:12px;display:flex;gap:6px;align-items:center"><input id="nxf-fb-adm-pactive" type="checkbox" ${prov.is_active?'checked':''}> فعال‌سازی Provider</label>
      <button type="button" class="nxf-btn-primary" data-action="admin-fb-save-provider">ذخیره Provider</button>
     </div>
    </section>
    <section class="nxf-panel"><h3 class="nxf-panel-title">مدیریت قیمت و وضعیت سرویس‌های فیسبوک</h3>
     ${svcs.map(s=>`<div class="nxf-pkg-card" style="margin-bottom:8px">
      <strong>${escapeHtml(s.title)} (${escapeHtml(s.service_key)})</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:6px">
       <input id="nxf-fb-adm-price-${escapeHtml(s.service_key)}" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="${Number(s.price_per_unit_toman||0)}" placeholder="کارمزد">
       <input id="nxf-fb-adm-min-${escapeHtml(s.service_key)}" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="${Number(s.min_budget_toman||0)}" placeholder="حداقل بودجه">
       <input id="nxf-fb-adm-max-${escapeHtml(s.service_key)}" class="nxf-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="${Number(s.max_budget_toman||0)}" placeholder="حداکثر بودجه">
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
       <label style="font-size:11.5px"><input id="nxf-fb-adm-act-${escapeHtml(s.service_key)}" type="checkbox" ${s.is_active?'checked':''}> فعال</label>
       <button type="button" class="nxf-chip" data-action="admin-fb-save-service" data-key="${escapeHtml(s.service_key)}">ذخیره سرویس</button>
      </div>
     </div>`).join('')}
    </section>
    <section class="nxf-panel"><h3 class="nxf-panel-title">آخرین سفارش‌های فیسبوک</h3>
     ${ords.length?ords.slice(0,15).map(o=>`<div class="nxf-pkg-card" style="margin-bottom:6px">
      <div class="nxf-pkg-card-row"><strong>${escapeHtml(o.order_code)} · ${escapeHtml(o.service_title)}</strong><span>${formatMoney(o.total_toman,'تومان')}</span></div>
      <small>وضعیت: ${escapeHtml(o.status_label||o.status)} · ${escapeHtml(o.target_url)}</small>
     </div>`).join(''):'<div class="nxf-empty">سفارشی ثبت نشده است.</div>'}
    </section>
   </section>`;
   return;
  }
  if(t==='instagram'){
  if(!state.igAdminData&&!state.igAdminBusy){setTimeout(()=>r100LoadIgAdmin(),0);}
  const ad=state.igAdminData||{providers:[],services:[],orders:[],stats:{paid_orders:0,total_revenue_toman:0}};
  view.innerHTML=`<section class="nxf-page">${headerTitle('مدیریت فروشگاه','خدمات اینستاگرام')}${tabsHtml}
   <div class="nxf-ig-panel">
    <strong>آمار فروش اینستاگرام</strong>
    <small>سفارش‌های پرداخت‌شده: ${formatNumber(ad.stats?.paid_orders||0)} · درآمد: ${formatMoney(ad.stats?.total_revenue_toman||0,'تومان')}</small>
   </div>
   <div class="nxf-ig-panel">
    <strong>افزودن / اتصال Provider اینستاگرام</strong>
    <input id="nxf-ig-adm-pname" class="nxf-ig-input" placeholder="نام Provider" value="${escapeHtml(ad.providers?.[0]?.name||'')}">
    <input id="nxf-ig-adm-purl" class="nxf-ig-input" placeholder="https://provider.example/api/v2" value="${escapeHtml(ad.providers?.[0]?.base_url||'')}">
    <input id="nxf-ig-adm-pkey" class="nxf-ig-input" type="password" placeholder="API Key (در سرور ذخیره می‌شود)">
    <label style="display:flex;align-items:center;gap:6px;font-size:12px"><input id="nxf-ig-adm-pact" type="checkbox" ${ad.providers?.[0]?.is_active?'checked':''}> فعال‌سازی Provider</label>
    <button type="button" class="nxf-ig-dia-btn" data-action="ig-adm-save-prov">ذخیره Provider</button>
   </div>
   <div class="nxf-ig-panel">
    <strong>تنظیمات 8 سرویس اینستاگرام</strong>
    ${(ad.services||[]).map(s=>`
     <div style="padding:8px;border:1px solid var(--nxf-tok-border);border-radius:12px;display:grid;gap:6px">
      <strong style="font-size:12px">${escapeHtml(s.title_fa)}</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
       <input id="nxf-ig-adm-price-${escapeHtml(s.service_key)}" class="nxf-ig-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="${Number(s.base_unit_price_toman||0)}" placeholder="قیمت واحد (تومان)">
       <input id="nxf-ig-adm-psid-${escapeHtml(s.service_key)}" class="nxf-ig-input" value="${escapeHtml(s.provider_service_id||'')}" placeholder="شناسه سرویس Provider">
      </div>
      <input id="nxf-ig-adm-pid-${escapeHtml(s.service_key)}" class="nxf-ig-input" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" value="${Number(s.provider_id||ad.providers?.[0]?.id||0)}" placeholder="Provider ID">
      <label style="display:flex;align-items:center;gap:6px;font-size:11.5px"><input id="nxf-ig-adm-act-${escapeHtml(s.service_key)}" type="checkbox" ${s.is_active?'checked':''}> سرویس فعال باشد</label>
      <button type="button" class="nxf-ig-tab" data-action="ig-adm-save-svc" data-key="${escapeHtml(s.service_key)}">ذخیره سرویس</button>
     </div>
    `).join('')}
   </div>
  </section>`;
  return;
 }
 if(t==='dashboard'){
   const d=await api('/api/miniapp/admin/dashboard');
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('پنل مدیریت','گزارش کلی فروشگاه')}${tabsHtml}
    <div class="nxf-admin-kpi-grid">
     <div class="nxf-admin-kpi"><small>کل کاربران</small><strong>${formatNumber(d.user_count||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>کاربران جدید 24 ساعت</small><strong>${formatNumber(d.new_users_24h||d.new_users||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>کل سفارش‌ها</small><strong>${formatNumber(d.order_count||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>در انتظار بررسی</small><strong>${formatNumber(d.pending_orders||d.pending||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>تکمیل‌شده</small><strong>${formatNumber(d.success_orders||d.success||0)}</strong></div>
     <div class="nxf-admin-kpi"><small>فروش تاییدشده (تومان)</small><strong>${formatMoney(d.revenue_toman||d.revenue||0,'تومان')}</strong></div>
    </div>
   </section>`;
   return;
  }
  if(t==='orders'){
   const d=await api('/api/miniapp/admin/orders');
   const orders=Array.isArray(d.orders)?d.orders:[];
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت سفارش‌ها','بررسی و ثبت تحویل')}${tabsHtml}
    ${orders.length?orders.map(o=>`<article class="nxf-admin-product">
     <div class="nxf-admin-product-head">
      <div><strong>${escapeHtml(o.product_name||'سفارش')}</strong><small>#${escapeHtml(o.order_code||o.id)} · کاربر ${escapeHtml(String(o.user_id||''))} · ${formatMoney(o.price||0,o.currency||'تومان')}</small></div>
      <span class="nxf-admin-pill">${escapeHtml(o.status||'')}</span>
     </div>
     <div class="nxf-admin-product-fields">
      <label>تغییر وضعیت تحویل<select id="nxf-adm-ord-st-${Number(o.id)}"><option value="در حال انجام">در حال انجام</option><option value="تحویل داده شد">تحویل داده شد</option><option value="لغو شده">لغو شده</option></select></label>
      <label>یادداشت تحویل<input id="nxf-adm-ord-note-${Number(o.id)}" type="text" placeholder="توضیح یا اطلاعات تحویل"></label>
      <button type="button" class="nxf-primary" data-action="admin-order-deliver" data-id="${Number(o.id)}">ثبت وضعیت تحویل</button>
     </div>
    </article>`).join(''):'<div class="nxf-empty">سفارشی ثبت نشده است.</div>'}
   </section>`;
   return;
  }
  if(t==='wallet'){
   const d=await api('/api/miniapp/admin/wallet/topups?status=ALL');
   const topups=Array.isArray(d.topups||d.items)?(d.topups||d.items):[];
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت کیف پول','بررسی واریزی‌های کارت‌به‌کارت')}${tabsHtml}
    ${topups.length?topups.map(x=>`<article class="nxf-admin-product">
     <div class="nxf-admin-product-head">
      <div><strong>${formatMoney(x.amount_toman||0,'تومان')}</strong><small>کد: ${escapeHtml(x.public_code||x.id)} · کاربر ${escapeHtml(String(x.user_id||''))}</small></div>
      <span class="nxf-admin-pill">${escapeHtml(x.status||'')}</span>
     </div>
     <div class="nxf-admin-actions" style="margin-top:8px">
      <button type="button" class="nxf-primary" data-action="admin-topup-review" data-id="${Number(x.id)}" data-decision="approve">تایید و شارژ</button>
      <button type="button" class="nxf-secondary" data-action="admin-topup-review" data-id="${Number(x.id)}" data-decision="reject">رد درخواست</button>
     </div>
    </article>`).join(''):'<div class="nxf-empty">درخواست شارژ ثبت‌شده‌ای وجود ندارد.</div>'}
   </section>`;
   return;
  }
  if(t==='support'){
   const d=await api('/api/miniapp/admin/support');
   const tickets=Array.isArray(d.tickets)?d.tickets:[];
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت پشتیبانی','پاسخ به تیکت‌های کاربران')}${tabsHtml}
    ${tickets.length?tickets.map(tk=>`<article class="nxf-admin-product">
     <div class="nxf-admin-product-head">
      <div><strong>${escapeHtml(tk.product_name||'پشتیبانی')}</strong><small>${escapeHtml(tk.ticket_code||tk.id)} · کاربر ${escapeHtml(String(tk.buyer_user_id||tk.sender_user_id||''))}</small></div>
      <span class="nxf-admin-pill">${escapeHtml(tk.status||'')}</span>
     </div>
     <p style="font-size:12px;color:#555;margin:6px 0">${escapeHtml(tk.message_text||'')}</p>
     <div class="nxf-admin-product-fields">
      <input id="nxf-adm-sup-rep-${Number(tk.id)}" type="text" placeholder="پاسخ مدیر به کاربر...">
      <button type="button" class="nxf-primary" data-action="admin-support-reply" data-id="${Number(tk.id)}">ارسال پاسخ مدیر</button>
     </div>
    </article>`).join(''):'<div class="nxf-empty">تیکتی ثبت نشده است.</div>'}
   </section>`;
   return;
  }
  // Catalog tab (Smart Auto-Synced Profit, USD/Toman Cost, 30-Min FX, Icon BG Remover & Auto-Detect)
   const [d,catRes]=await Promise.all([api('/api/miniapp/admin/products'),api('/api/miniapp/admin/categories')]);
   const allProducts=Array.isArray(d.products)?d.products:[];
   const fxRate=Number(d.fx_rate_toman||0);
   const allCategories=Array.isArray(catRes.categories)?catRes.categories:[];
   const cats=[...new Set([...allCategories.map(c=>String(c.category_key||'').toLowerCase()),...allProducts.map(p=>String(p.category||'').toLowerCase())].filter(Boolean))];
   const q=normalize(state.adminSearch||'');
   const catF=state.adminCatFilter||'all';
   const list=allProducts.filter(p=>{
    if(catF!=='all'&&String(p.category||'').toLowerCase()!==catF)return false;
    if(q&&!normalize(`${p.name||''} ${p.category||''} ${p.seed_key||''}`).includes(q))return false;
    return true;
   });
   view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت هوشمند کاتالوگ','نرخ دلار 30 دقیقه‌ای · درصد سود · آیکون خودکار')}${tabsHtml}
    <div class="nxf-adm-fx-banner">
     <div><strong>نرخ زنده دلار مبنا: ${fxRate>0?formatMoney(fxRate,'تومان'):'در انتظار بروزرسانی'}</strong><small>محصولات دلاری هر 30 دقیقه خودکار محاسبه و بروزرسانی می‌شوند</small></div>
     <button type="button" class="nxf-diamond-soft" style="padding:7px 11px;font-size:11px" data-action="admin-refresh-usd">بروزرسانی نرخ ↻</button>
    </div>
    <div class="nxf-admin-toolbar">
     <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" class="nxf-diamond-btn" style="padding:9px 14px;font-size:12px" data-action="admin-toggle-create">${state.adminCreateOpen?'بستن فرم محصول جدید':'+ افزودن محصول هوشمند'}</button>
      <button type="button" class="nxf-diamond-soft" style="padding:9px 14px;font-size:12px" data-action="admin-toggle-catmgr">${state.adminCatOpen?'بستن دسته‌بندی‌ها':'مدیریت دسته‌ها و آیکون ✦'}</button>
     </div>
     ${state.adminCatOpen?`<section class="nxf-admin-product">
      <h3 class="nxf-panel-title">مدیریت دسته‌بندی‌ها و حذف خودکار پس‌زمینه آیکون</h3>
      <div class="nxf-admin-product-fields" style="margin-bottom:10px">
       <label>شناسه دسته (انگلیسی)<input id="nxf-cat-key" type="text" style="direction:ltr;text-align:left" placeholder="مثلاً games"></label>
       <label>نام فارسی دسته<input id="nxf-cat-name" type="text" placeholder="مثلاً گیفت‌کارت بازی"></label>
       <label>آپلود آیکون (پس‌زمینه سفید خودکار حذف می‌شود)<input id="nxf-cat-icon-file" type="file" accept="image/*" data-action="admin-icon-upload" data-target="#nxf-cat-icon"></label>
       <label>یا ایموجی / مسیر آیکون<input id="nxf-cat-icon" type="text" value="✦" placeholder="🎮 یا data:image..."></label>
       <button type="button" class="nxf-diamond-btn" style="padding:9px" data-action="admin-save-category">ثبت / بروزرسانی دسته با فریم لوکس</button>
      </div>
      ${allCategories.map(c=>`<div class="nxf-adm-cat-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px">
       <div style="display:flex;align-items:center;gap:10px"><span class="nxf-auto-lux-icon">${(String(c.icon||'').includes('/')||String(c.icon||'').startsWith('data:image/'))?`<img src="${escapeHtml(c.icon)}" alt="">`:escapeHtml(c.icon||'✦')}</span><div><strong>${escapeHtml(c.display_name||c.category_key)}</strong><small style="display:block;color:#6c5d7a;font-size:10px" dir="ltr">${escapeHtml(c.category_key)}</small></div></div>
       <button type="button" class="nxf-chip ${c.active?'is-active':''}" data-action="admin-toggle-category" data-key="${escapeHtml(c.category_key)}" data-active="${c.active?0:1}">${c.active?'فعال ✓':'غیرفعال ✕'}</button>
      </div>`).join('')}
     </section>`:''}
     ${state.adminCreateOpen?`<section class="nxf-admin-product">
      <h3 class="nxf-panel-title">ایجاد محصول هوشمند (تشخیص خودکار فرم و دکمه)</h3>
      <div class="nxf-admin-product-fields">
       <label>نام محصول (سیستم خودکار دسته و دکمه را تشخیص می‌دهد)<input id="nxf-new-prod-name" type="text" placeholder="مثلاً بسته استارز یا اکانت VPN"></label>
       <label>شناسه دسته (انگلیسی)<input id="nxf-new-prod-cat" list="nxf-cat-datalist" type="text" style="direction:ltr;text-align:left" placeholder="premium"><datalist id="nxf-cat-datalist">${cats.map(c=>`<option value="${escapeHtml(c)}">`).join('')}</datalist></label>
       <label>روش قیمت‌گذاری<select id="nxf-new-prod-pmode"><option value="usd">دلاری ($) — محاسبه خودکار با نرخ دلار</option><option value="toman" selected>تومانی (تومان)</option></select></label>
       <label>واحد قیمت‌گذاری<select id="nxf-new-prod-punit"><option value="item">هر محصول / بسته کامل</option><option value="per_unit">تعدادی (قیمت هر 1 استارز / هر 1 بوست)</option></select></label>
       <label>قیمت خرید دلاری (اختیاری - مثلاً 0.75 یا 0.225)<input id="nxf-new-prod-usd" type="text" style="direction:ltr;text-align:left" placeholder="0.75"></label>
       <label>درصد سود شما (%)<input id="nxf-new-prod-pct" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="decimal" min="0" max="500" step="0.5" value="25"></label>
       <label>قیمت خرید تومانی (اگر روش تومانی است)<input id="nxf-new-prod-cost" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" min="0" placeholder="مثلاً 700000"></label>
       <label>قیمت فروش تومانی (در روش دلاری خودکار پر می‌شود)<input id="nxf-new-prod-price" type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" min="0" value="0"></label>
       <label>مدل دکمه و فرم محصول<select id="nxf-new-prod-bpreset"><option value="auto">تشخیص خودکار از نام محصول ✦</option><option value="activate_id">فعال‌سازی روی آیدی تلگرام</option><option value="buy_stars">خرید تعدادی استارز</option><option value="buy_boost">بوست تعدادی کانال</option><option value="buy_sub">خرید اشتراک / اکانت</option><option value="send_gift">ارسال هدیه</option></select></label>
       <label>آپلود آیکون اختصاصی (حذف خودکار پس‌زمینه سفید)<input type="file" accept="image/*" data-action="admin-icon-upload" data-target="#nxf-new-prod-icon"></label>
       <input id="nxf-new-prod-icon" type="hidden" value="">
       <label class="nxf-admin-check"><input type="checkbox" id="nxf-new-prod-disc" checked><span>تخفیف خودکار برای این محصول فعال باشد</span></label>
       <label>توضیحات<textarea id="nxf-new-prod-desc" rows="2"></textarea></label>
       <button type="button" class="nxf-diamond-btn" style="padding:10px" data-action="admin-create-product">ثبت محصول هوشمند</button>
      </div>
     </section>`:''}
     <input id="nxf-admin-search-input" type="search" value="${escapeHtml(state.adminSearch||'')}" placeholder="جستجو در نام یا دسته محصول...">
     <div class="nxf-chip-row">
      <button type="button" class="nxf-chip ${catF==='all'?'is-active':''}" data-action="admin-cat-filter" data-cat="all">همه (${formatNumber(allProducts.length)})</button>
      ${cats.slice(0,16).map(c=>`<button type="button" class="nxf-chip ${catF===c?'is-active':''}" data-action="admin-cat-filter" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
     </div>
    </div>
    ${list.map(p=>{
     const id=Number(p.id)||0;
     const livePrice=Number(p.live_sale_price||p.price||0);
     const netProfit=Number(p.net_profit_toman||0),b30=Number(p.reward_budget_30_toman||0),o70=Number(p.owner_floor_70_toman||0);
     const discOn=p.discount_enabled!==false;
     const pMode=String(p.pricing_mode||'toman');
     const pUnit=String(p.pricing_unit||'item');
     const customIcon=String(p.custom_icon_data||'');
     return `<article class="nxf-admin-product">
      <div class="nxf-admin-product-head">
       <div style="display:flex;align-items:center;gap:8px">
        ${customIcon?`<span class="nxf-auto-lux-icon" style="width:42px;height:42px"><img src="${escapeHtml(customIcon)}" alt=""></span>`:''}
        <div><strong>${escapeHtml(p.name||'محصول')}</strong><small>${escapeHtml(p.category||'')} · #${id}${pUnit==='per_unit'?' · تعدادی':''}</small></div>
       </div>
       <span class="nxf-admin-pill ${p.active?'is-active':'is-draft'}">${p.active?'فعال':'غیرفعال'}</span>
      </div>
      <div class="nxf-adm-profit-box">
       <div><small>قیمت فروش زنده</small><strong>${livePrice>0?formatMoney(livePrice,'تومان'):'خودکار/نامشخص'}</strong></div>
       <div><small>سود خالص</small><strong>${formatMoney(netProfit,'تومان')}</strong></div>
       <div><small>30٪ پاداش / 70٪ شما</small><strong>${formatMoney(b30)} / ${formatMoney(o70)}</strong></div>
      </div>
      <div class="nxf-admin-product-fields">
       <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <label>نوع نرخ<select id="nxf-adm-pmode-${id}"><option value="toman" ${pMode==='toman'?'selected':''}>تومانی (تومان)</option><option value="usd" ${pMode==='usd'?'selected':''}>دلاری ($ خودکار)</option></select></label>
        <label>واحد<select id="nxf-adm-punit-${id}"><option value="item" ${pUnit==='item'?'selected':''}>بسته / محصول کامل</option><option value="per_unit" ${pUnit==='per_unit'?'selected':''}>تعدادی (هر 1 عدد)</option></select></label>
       </div>
       <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <label>قیمت خرید دلاری ($)<input type="text" id="nxf-adm-usd-${id}" style="direction:ltr;text-align:left" value="${escapeHtml(p.cost_usd||'')}" placeholder="0.75 یا 0.225"></label>
        <label>درصد سود (%)<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="decimal" id="nxf-adm-pct-${id}" value="${Number(p.profit_percent||0)}" min="0" max="500" step="0.5"></label>
       </div>
       <label>قیمت فروش دستی (تومان - در حالت دلاری خودکار پر می‌شود)<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" id="nxf-adm-price-${id}" value="${Number(p.price||0)}" min="0"></label>
       <label>قیمت خرید قطعی تومانی<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" id="nxf-adm-ovr-${id}" value="${p.loyalty_cost_override_toman??p.purchase_cost_toman??''}" min="0" placeholder="مثلاً 700000"></label>
       <label>مدل دکمه محصول<select id="nxf-adm-bpreset-${id}"><option value="auto" ${(p.button_preset||'auto')==='auto'?'selected':''}>تشخیص خودکار</option><option value="activate_id" ${p.button_preset==='activate_id'?'selected':''}>فعال‌سازی روی آیدی</option><option value="buy_stars" ${p.button_preset==='buy_stars'?'selected':''}>خرید تعدادی استارز</option><option value="buy_boost" ${p.button_preset==='buy_boost'?'selected':''}>بوست تعدادی کانال</option><option value="buy_sub" ${p.button_preset==='buy_sub'?'selected':''}>خرید اشتراک</option></select></label>
       <label>تغییر آیکون (حذف خودکار پس‌زمینه سفید)<input type="file" accept="image/*" data-action="admin-icon-upload" data-target="#nxf-adm-icon-${id}"></label>
       <input type="hidden" id="nxf-adm-icon-${id}" value="${escapeHtml(customIcon)}">
       <label class="nxf-admin-check"><input type="checkbox" id="nxf-adm-disc-${id}" ${discOn?'checked':''}><span>تخفیف خودکار برای این محصول فعال باشد</span></label>
       <label>زیرعنوان<input type="text" id="nxf-adm-sub-${id}" value="${escapeHtml(p.subtitle||'')}"></label>
       <label>توضیحات<textarea id="nxf-adm-desc-${id}" rows="2">${escapeHtml(p.description||'')}</textarea></label>
       <div class="nxf-admin-actions">
        <button type="button" class="nxf-diamond-btn" style="padding:9px 14px;font-size:12px" data-action="admin-product-save" data-id="${id}">ذخیره سود و نرخ</button>
        <button type="button" class="nxf-diamond-soft" style="padding:9px 14px;font-size:12px" data-action="admin-product-toggle" data-id="${id}" data-active="${p.active?0:1}">${p.active?'غیرفعال کردن':'فعال‌سازی'}</button>
       </div>
      </div>
     </article>`;
    }).join('')}
   </section>`;
 }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle('پنل مدیریت')}${errorBox(e)}</section>`}
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();


document.addEventListener('input',e=>{
 if(e.target?.matches&&e.target.matches('[data-members-url]')){
 state.membersTargetUrl=String(e.target.value||'');
 const pid=Number(e.target.dataset.pid||0);
 const v=r100ValidateMemberLink(state.membersTargetUrl);
 if(pid){
  r100SetDraft(pid,'target_url',v.normalized||state.membersTargetUrl.trim());
  r100SetDraft(pid,'_plain',v.normalized||state.membersTargetUrl.trim());
 }
 r100SyncMembersLinkDom();
 return;
}
if(e.target?.matches&&e.target.matches('[data-rx-custom-qty]')){
  const pid=Number(e.target.dataset.pid||0);
  state.rxCustomQty=r100NormalizeDigits(String(e.target.value||'')).replace(/[^0-9]/g,'');
  if(pid&&state.rxCustomQty)r100ScheduleRxQuote(pid,state.rxCustomQty);
  return;
 }
 if(e.target?.matches&&e.target.matches('[data-rx-post-url]')){
  state.rxPostUrl=String(e.target.value||'');
  const prods=Array.isArray(state.products)?state.products.filter(p=>String(p.category||'').toLowerCase()==='reactions'):[];
  const sel=r100PickSelected('reactions',prods);
  if(sel)r100SetDraft(Number(sel.id||0),'target_url',state.rxPostUrl.trim());
  r100SyncRxValidationDom();
  return;
 }
 if(e.target?.matches&&e.target.matches('[data-views-link]')){
  state.viewsLinkInput=String(e.target.value||'').trim();
  const selProd=r100PickSelected('views',(state.products||[]).filter(p=>String(p.category||'').toLowerCase()==='views'));
  if(selProd&&selProd.id&&!(Array.isArray(selProd.form_schema)&&selProd.form_schema.length)){
   r100SetDraft(Number(selProd.id),'_plain',state.viewsLinkInput);
  }
  r100SyncViewsLinkDom();
  return;
 }
 if(e.target?.matches&&e.target.matches('[data-ads-field]')){
  const f=e.target.dataset.adsField;
  if(f==='destLink')state.adsDestLink=e.target.value;
  else if(f==='adTitle')state.adsTitle=e.target.value;
  else if(f==='adText'){
   state.adsText=e.target.value;
   const cnt=document.getElementById('nxf-ads-char-count');
   if(cnt){const l=String(e.target.value||'').trim().length;cnt.textContent=`${l} / 160`;cnt.className=`nxf-ads-counter ${l>160?'is-over':''}`;}
   return;
  }
  else if(f==='targetInput')state.adsTargetInput=e.target.value;
  else if(f==='budget')state.adsBudget=r100NormalizeDigits(e.target.value);
  else if(f==='terms')state.adsTermsAccepted=!!e.target.checked;
  return;
 }
 if(e.target?.matches&&e.target.matches('[data-vn-search]')){
  state.vnCountryQuery=String(e.target.value||'');
  renderStore();
  const inp=document.querySelector('[data-vn-search]');
  if(inp){inp.focus();try{const l=inp.value.length;inp.setSelectionRange(l,l);}catch(_){}}
  return;
 }
 if(e.target?.matches&&e.target.matches('[data-stars-qty]')){
  state.starsQty=e.target.value;
  state.starsQtyDirty=true;
  const q=Number(r100NormalizeDigits(e.target.value).trim());
  r100ScheduleStarsQuote(Number.isInteger(q)?q:0);
 }
});



/* === NEXFAI — AI SUBSCRIPTION UNIVERSE (AIVORA) === */
function r100AnimatedBrandIcon(brandKey,label){
 const k=String(brandKey||'chatgpt').toLowerCase();
 const map={chatgpt:['openai.png','is-orbit'],gemini:['gemini.png','is-prisma'],claude:['claude.png','is-sage'],grok:['grok.png','is-pulsar']};
 const [file,cls]=map[k]||['openai.png','is-orbit'];
 return `<span class="nxf-ai-icon-frame ${cls}"><img src="${imagePath('brands/'+file)}" alt="${escapeHtml(label||k)}" loading="lazy"></span>`;
}
async function r100LoadAiUniverse(force=false){
 if(state.aiLoading)return state.aiUniverse;
 if(state.aiUniverse&&!force)return state.aiUniverse;
 state.aiLoading=true;state.aiError='';
 try{
  const res=await api('/api/miniapp/ai/universe');
  state.aiUniverse=res;
  return res;
 }catch(e){
  state.aiError=e.message||'خطا در دریافت اطلاعات اشتراک‌های هوش مصنوعی';
  return null;
 }finally{
  state.aiLoading=false;
 }
}
async function r100RenderAiUniverse(svc){
 const view=$('#view');if(!view)return;
 if(!state.aiUniverse&&!state.aiLoading){
  view.innerHTML=r100Skeleton('دنیای اشتراک‌های هوش مصنوعی','در حال آماده‌سازی AIVORA و برندهای رسمی...');
  await r100LoadAiUniverse(true);
 }
 const data=state.aiUniverse||{};
 const brands=Array.isArray(data.brands)?data.brands:[];
 const allPlans=Array.isArray(data.plans)?data.plans:[];
 const mySubs=Array.isArray(data.my_subscriptions)?data.my_subscriptions:[];
 const tickets=Array.isArray(data.tickets)?data.tickets:[];
 const supportCats=Array.isArray(data.support_categories)?data.support_categories:['مشکل دسترسی / دعوت‌نامه'];

 const activeBrand=brands.find(b=>b.brand_key===state.aiBrand)||null;
 const brandPlans=allPlans.filter(p=>{
  if(state.aiBrand!=='all'&&p.brand_key!==state.aiBrand)return false;
  if(state.aiMemberFilter!=='all'&&Number(p.member_count)!==Number(state.aiMemberFilter))return false;
  return true;
 });
 const selPlan=brandPlans.find(p=>Number(p.id)===Number(state.aiSelectedPlanId))||brandPlans.find(p=>p.purchasable)||brandPlans[0]||null;
 if(selPlan&&Number(selPlan.id)!==Number(state.aiSelectedPlanId))state.aiSelectedPlanId=Number(selPlan.id);

 const moodText={
  welcome:'AIVORA آماده راهنمایی تو برای انتخاب اشتراک رسمی هوش مصنوعی است ✦',
  searching:'در حال بررسی پلن‌های رسمی و قوانین هر برند...',
  comparing:'بسته‌های 1، 4 و 8 نفره را با قیمت و شرایط واقعی مقایسه کن.',
  selection:selPlan?`${selPlan.brand_key.toUpperCase()} · ${selPlan.plan_name} انتخاب شد.`:'یک پلن را انتخاب کن.',
  processing:'در حال ثبت سفارش امن روی ایمیل رسمی...',
  success:'سفارش گروهی ثبت شد! از بخش «اشتراک‌های من» پیگیری کن.',
  support:'تیم پشتیبانی و گارانتی 30 روزه NEXFAI همراه توست.',
  warning:'برای فعال‌سازی فقط ایمیل لازم است؛ هرگز رمز عبور وارد نکن.',
  error:'بررسی اطلاعات با خطا مواجه شد؛ لطفاً ورودی‌ها را چک کن.'
 }[state.aiMood]||'AIVORA آماده است ✦';

 const needMembers=selPlan?Math.max(1,Number(selPlan.member_count||1)):1;

 view.innerHTML=`<section class="nxf-page nxf-ai-wrap">
  <div class="nxf-ai-header">
   <button class="nxf-back" data-action="back" aria-label="بازگشت">${icons.back}</button>
   <div style="flex:1;min-width:0"><h1>دنیای اشتراک‌های هوش مصنوعی</h1><small>AIVORA · فعال‌سازی روی ایمیل شخصی</small></div>
   <button type="button" class="nxf-chip" data-action="ai-calm-toggle">${state.aiCalmMotion?'حالت پویا':'حالت آرام'}</button>
  </div>

  <div class="nxf-ai-hero">
   <div class="nxf-ai-hero-copy">
    <span class="nxf-ai-pill">${escapeHtml(activeBrand?`${activeBrand.character_name} · ${activeBrand.title_fa}`:'AIVORA · راهنمای مرکزی هوش مصنوعی')}</span>
    <h2>${escapeHtml(activeBrand?activeBrand.tagline_fa:'اکوسیستم الماسی اشتراک‌های رسمی AI')}</h2>
    <p>${escapeHtml(moodText)}</p>
   </div>
   <div class="nxf-ai-char-stage">
    ${activeBrand?r100AnimatedBrandIcon(activeBrand.brand_key,activeBrand.title_en):''}
   </div>
  </div>

  ${state.aiError?`<div class="nxf-empty">${escapeHtml(state.aiError)}</div>`:''}

  <div class="nxf-ai-tabs" role="tablist">
   <button type="button" class="nxf-ai-dia-btn nxf-ai-tab ${state.aiTab==='plans'?'is-selected':''}" data-action="ai-tab" data-tab="plans">پلن‌ها و خرید</button>
   <button type="button" class="nxf-ai-dia-btn nxf-ai-tab ${state.aiTab==='my'?'is-selected':''}" data-action="ai-tab" data-tab="my">اشتراک‌های من (${formatNumber(mySubs.length)})</button>
  </div>

  ${state.aiTab==='plans'?`
   <div class="nxf-ai-tabs" aria-label="انتخاب برند">
    <button type="button" class="nxf-ai-dia-btn nxf-ai-tab ${state.aiBrand==='all'?'is-selected':''}" data-action="ai-brand" data-brand="all">همه برندها</button>
    ${brands.map(b=>`<button type="button" class="nxf-ai-dia-btn nxf-ai-tab ${state.aiBrand===b.brand_key?'is-selected':''}" data-action="ai-brand" data-brand="${escapeHtml(b.brand_key)}">${r100AnimatedBrandIcon(b.brand_key,b.title_en)}<span>${escapeHtml(b.title_fa)}</span></button>`).join('')}
   </div>

   <div class="nxf-ai-tabs" aria-label="تعداد اعضا">
    <button type="button" class="nxf-chip ${state.aiMemberFilter==='all'?'is-active':''}" data-action="ai-member-filter" data-cnt="all">همه ظرفیت‌ها</button>
    <button type="button" class="nxf-chip ${state.aiMemberFilter==='1'?'is-active':''}" data-action="ai-member-filter" data-cnt="1">تک‌نفره</button>
    <button type="button" class="nxf-chip ${state.aiMemberFilter==='4'?'is-active':''}" data-action="ai-member-filter" data-cnt="4">بسته 4 نفره</button>
    <button type="button" class="nxf-chip ${state.aiMemberFilter==='8'?'is-active':''}" data-action="ai-member-filter" data-cnt="8">بسته 8 نفره</button>
   </div>

   <div class="nxf-ai-plan-list">
    ${brandPlans.length?brandPlans.map(p=>{
     const isSel=selPlan&&Number(selPlan.id)===Number(p.id);
     const blocked=!p.provider_allowed||p.approval_status==='Disabled';
     const priceOk=Number(p.final_price_toman||0)>0;
     return `<button type="button" class="nxf-ai-dia-btn nxf-ai-plan-card ${isSel?'is-selected':''}" data-action="ai-select-plan" data-id="${Number(p.id)}">
      <div class="nxf-ai-plan-head">
       <span class="nxf-ai-plan-title">${escapeHtml(p.plan_name)}</span>
       <span class="nxf-ai-badge ${p.purchasable?'is-gold':''}">${p.purchasable?'قابل خرید':blocked?'غیرمجاز طبق قوانین رسمی':'در انتظار قیمت‌گذاری مدیر'}</span>
      </div>
      <div class="nxf-ai-badges">
       <span class="nxf-ai-badge">${formatNumber(p.member_count)} نفره</span>
       <span class="nxf-ai-badge">مرجع رسمی: ${escapeHtml(p.official_price_usd||'—')}</span>
       <span class="nxf-ai-badge">گارانتی ${formatNumber(p.warranty_days||0)} روز</span>
       ${Number(p.group_discount_percent||0)>0?`<span class="nxf-ai-badge is-gold">${formatNumber(p.group_discount_percent)}٪ تخفیف گروهی</span>`:''}
      </div>
      <div class="nxf-ai-plan-head">
       <small style="color:#524463">${escapeHtml(p.delivery_method)}</small>
       <strong style="color:#45105F;font-size:12.5px">${priceOk?formatMoney(p.final_price_toman,'تومان'):'نیازمند قیمت‌گذاری مدیر'}</strong>
      </div>
      ${Number(p.member_count)>1&&priceOk?`<small style="color:#7A4F0B">سهم هر عضو: ${formatMoney(p.per_member_price_toman,'تومان')}</small>`:''}
      ${p.license_doc_note?`<small style="color:#6B7280">${escapeHtml(p.license_doc_note)}</small>`:''}
     </button>`;
    }).join(''):'<div class="nxf-empty">پلنی با این فیلتر یافت نشد.</div>'}
   </div>

   ${selPlan?`<section class="nxf-panel">
    <h3 class="nxf-panel-title">فعال‌سازی روی ایمیل خودم · ${escapeHtml(selPlan.plan_name)}</h3>
    <p style="font-size:11.5px;color:#524463;line-height:1.7;margin:0 0 8px">
     ${escapeHtml(selPlan.warranty_terms||'')} · منبع رسمی: <a href="${escapeHtml(selPlan.official_source_url||'#')}" target="_blank" rel="noopener">${escapeHtml(selPlan.official_source_url||'سایت رسمی')}</a>
    </p>
    <p style="font-size:11px;color:#9A6712;margin:0 0 10px">امنیت: NEXFAI هرگز رمز عبور، کد دو مرحله‌ای یا کد بازیابی شما را درخواست نمی‌کند.</p>
    <div class="nxf-admin-product-fields">
     <label>ایمیل اصلی فعال‌سازی (سرگروه)<input type="email" data-ai-email value="${escapeHtml(state.aiEmail)}" placeholder="name@example.com" dir="ltr"></label>
     ${needMembers>1?Array.from({length:needMembers},(_,i)=>`<label>ایمیل عضو ${formatNumber(i+1)} ${i===0?'(اختیاری - سرگروه)':''}<input type="email" data-ai-member-idx="${i}" value="${escapeHtml(state.aiMemberEmails[i]||'')}" placeholder="member${i+1}@example.com" dir="ltr"></label>`).join(''):''}
     <label style="display:flex;align-items:center;gap:8px;font-size:11.5px"><input type="checkbox" data-ai-terms ${state.aiConfirmTerms?'checked':''}> قوانین رسمی سرویس، عدم درخواست رمز عبور و شرایط گارانتی را می‌پذیرم.</label>
    </div>
    ${state.aiOrderResult?`<div class="nxf-empty" style="border-color:#10B981;color:#065F46;margin-top:8px">سفارش شماره #${formatNumber(state.aiOrderResult.group_order_id)} برای ${formatNumber(state.aiOrderResult.member_count)} عضو با موفقیت ثبت شد (${escapeHtml(state.aiOrderResult.status)}).</div>`:''}
    <button type="button" class="nxf-ai-dia-btn nxf-primary ${state.aiBusy?'is-loading':''}" style="width:100%;margin-top:10px;padding:12px;border-radius:16px;font-weight:900;color:#27103B" data-action="ai-submit-order" ${(!selPlan.purchasable||state.aiBusy)?'disabled':''}>
     ${state.aiBusy?'در حال ثبت سفارش...':selPlan.purchasable?`ثبت سفارش (${formatMoney(selPlan.final_price_toman,'تومان')})`:'این پلن در حال حاضر قابل خرید نیست'}
    </button>
   </section>`:''}
  `:`
   <section class="nxf-panel">
    <h3 class="nxf-panel-title">سفارش‌ها و بسته‌های اشتراک من</h3>
    ${mySubs.length?mySubs.map(o=>`<div class="nxf-pkg-card" style="margin-bottom:8px">
     <div class="nxf-pkg-card-row"><strong>#${formatNumber(o.id)} · ${escapeHtml(o.plan_name)}</strong><span>${formatMoney(o.total_price_toman,'تومان')}</span></div>
     <small>وضعیت: ${escapeHtml(o.status)} · ${formatNumber(o.member_count)} عضو · گارانتی تا ${escapeHtml(o.warranty_expires_at||'—')}</small>
     <small style="direction:ltr;display:block">ایمیل اصلی: ${escapeHtml(o.activation_email)}</small>
     ${(o.members||[]).map(m=>`<div style="font-size:11px;display:flex;justify-content:space-between;margin-top:4px"><span dir="ltr">#${formatNumber(m.member_index)} ${escapeHtml(m.member_email||'در انتظار تکمیل')}</span><span>${escapeHtml(m.seat_status)}</span></div>`).join('')}
    </div>`).join(''):'<div class="nxf-empty">هنوز اشتراک هوش مصنوعی ثبت نکرده‌اید.</div>'}
   </section>

   <section class="nxf-panel">
    <h3 class="nxf-panel-title">پشتیبانی و گارانتی اشتراک هوش مصنوعی</h3>
    <div class="nxf-admin-product-fields">
     <label>سفارش مرتبط<select data-ai-ticket-order><option value="0">عمومی</option>${mySubs.map(o=>`<option value="${Number(o.id)}" ${Number(state.aiTicketOrderId)===Number(o.id)?'selected':''}>#${formatNumber(o.id)} · ${escapeHtml(o.plan_name)}</option>`).join('')}</select></label>
     <label>موضوع<select data-ai-ticket-cat>${supportCats.map(c=>`<option value="${escapeHtml(c)}" ${state.aiTicketCategory===c?'selected':''}>${escapeHtml(c)}</option>`).join('')}</select></label>
     <label>توضیحات<textarea data-ai-ticket-msg rows="2" placeholder="مشکل دعوت‌نامه، صندلی یا گارانتی را بنویسید...">${escapeHtml(state.aiTicketMsg)}</textarea></label>
    </div>
    <button type="button" class="nxf-ai-dia-btn" style="width:100%;margin-top:8px;padding:10px;border-radius:14px;font-weight:800;color:#27103B" data-action="ai-submit-ticket">ارسال تیکت پشتیبانی</button>
    ${tickets.length?`<div style="margin-top:10px;display:grid;gap:6px">${tickets.map(tk=>`<div class="nxf-pkg-card"><strong>#${formatNumber(tk.id)} · ${escapeHtml(tk.category)}</strong><small>${escapeHtml(tk.message)}</small><small>وضعیت: ${escapeHtml(tk.status)}</small></div>`).join('')}</div>`:''}
   </section>
  `}
 </section>`;
}
async function r100SubmitAiOrder(){
 if(state.aiBusy)return;
 const email=String(state.aiEmail||'').trim();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){state.aiMood='warning';showToast('ایمیل فعال‌سازی معتبر وارد کنید.');renderStore();return;}
 if(!state.aiConfirmTerms){state.aiMood='warning';showToast('تأیید شرایط سرویس الزامی است.');renderStore();return;}
 if(!state.aiIdemKey)state.aiIdemKey='ai_'+Date.now()+'_'+Math.random().toString(36).slice(2,8);
 state.aiBusy=true;state.aiMood='processing';renderStore();
 try{
  const res=await api('/api/miniapp/ai/order',{method:'POST',body:{plan_id:state.aiSelectedPlanId,activation_email:email,member_emails:state.aiMemberEmails,confirm_terms:true,idempotency_key:state.aiIdemKey}});
  state.aiOrderResult=res;state.aiMood='success';state.aiIdemKey='';
  showToast('سفارش اشتراک هوش مصنوعی ثبت شد.');
  await r100LoadAiUniverse(true);
 }catch(e){
  state.aiMood='error';
  showToast(e.message||'خطا در ثبت سفارش اشتراک');
 }finally{
  state.aiBusy=false;renderStore();
 }
}
async function r100SubmitAiTicket(){
 const msg=String(state.aiTicketMsg||'').trim();
 if(msg.length<5){showToast('متن پیام پشتیبانی باید حداقل 5 کاراکتر باشد.');return;}
 try{
  await api('/api/miniapp/ai/tickets',{method:'POST',body:{group_order_id:Number(state.aiTicketOrderId)||0,category:state.aiTicketCategory,message:msg}});
  state.aiTicketMsg='';
  showToast('تیکت پشتیبانی ثبت شد.');
  await r100LoadAiUniverse(true);
  renderStore();
 }catch(e){
  showToast(e.message||'خطا در ثبت تیکت');
 }
}
async function r100RenderAdminAiPanel(view,tabsHtml){
 try{
  const data=await r100LoadAiUniverse(true);
  const plans=Array.isArray(data?.plans)?data.plans:[];
  view.innerHTML=`<section class="nxf-page nxf-svc-page">${headerTitle('مدیریت اشتراک‌های هوش مصنوعی','قیمت‌گذاری، حاشیه سود، تخفیف گروهی و وضعیت رسمی')}${tabsHtml}
   <div class="nxf-pkg-list">${plans.map(p=>{
    const id=Number(p.id);
    return `<article class="nxf-pkg-card" style="margin-bottom:10px">
     <div class="nxf-pkg-card-row"><strong>${escapeHtml(p.brand_key.toUpperCase())} · ${escapeHtml(p.plan_name)}</strong><span class="nxf-card-tag ${p.approval_status==='Active'?'is-live':'is-draft'}">${escapeHtml(p.approval_status)}</span></div>
     <small>مرجع رسمی: ${escapeHtml(p.official_price_usd||'—')} · ${formatNumber(p.member_count)} نفره · نهایی: ${formatMoney(p.final_price_toman,'تومان')}</small>
     <div class="nxf-admin-product-fields">
      <label>هزینه تأمین (تومان)<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" id="nxf-ai-sup-${id}" value="${Number(p.supplier_cost_toman||0)}" min="0"></label>
      <label>هزینه عملیاتی (تومان)<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" id="nxf-ai-op-${id}" value="${Number(p.operating_cost_toman||0)}" min="0"></label>
      <label>سود (٪)<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="decimal" id="nxf-ai-margin-${id}" value="${escapeHtml(p.profit_margin_percent||'15')}" min="0" step="0.5"></label>
      <label>تخفیف گروهی (٪)<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="decimal" id="nxf-ai-disc-${id}" value="${escapeHtml(p.group_discount_percent||'0')}" min="0" step="0.5"></label>
      <label>گارانتی (روز)<input type="text" data-en-digits="1" dir="ltr" lang="en" inputmode="numeric" id="nxf-ai-war-${id}" value="${Number(p.warranty_days||30)}" min="0"></label>
      <label>وضعیت<select id="nxf-ai-st-${id}">${['Draft','PendingPricing','Active','Disabled'].map(st=>`<option value="${st}" ${p.approval_status===st?'selected':''}>${st}</option>`).join('')}</select></label>
     </div>
     <button type="button" class="nxf-primary" data-action="admin-ai-save" data-id="${id}">ذخیره پلن</button>
    </article>`;
   }).join('')}</div>
  </section>`;
 }catch(e){view.innerHTML=`<section class="nxf-page">${headerTitle('مدیریت هوش مصنوعی')}${errorBox(e)}</section>`;}
}
async function r100AdminSaveAiPlan(planId){
 try{
  await api('/api/miniapp/admin/ai/plans',{method:'POST',body:{
   plan_id:planId,
   supplier_cost_toman:Number($('#nxf-ai-sup-'+planId)?.value||0),
   operating_cost_toman:Number($('#nxf-ai-op-'+planId)?.value||0),
   profit_margin_percent:$('#nxf-ai-margin-'+planId)?.value||'15',
   group_discount_percent:$('#nxf-ai-disc-'+planId)?.value||'0',
   warranty_days:Number($('#nxf-ai-war-'+planId)?.value||30),
   approval_status:$('#nxf-ai-st-'+planId)?.value||'Draft'
  }});
  showToast('پلن هوش مصنوعی ذخیره شد.');
  renderAdminHub('ai');
 }catch(e){
  showToast(e.message||'خطا در ذخیره پلن');
 }
}
document.addEventListener('input',e=>{
 const el=e.target;if(!el)return;
 if(el.matches&&el.matches('[data-ai-email]')){state.aiEmail=el.value;}
 else if(el.matches&&el.matches('[data-ai-member-idx]')){const i=Number(el.dataset.aiMemberIdx||0);state.aiMemberEmails[i]=el.value;}
 else if(el.matches&&el.matches('[data-ai-ticket-msg]')){state.aiTicketMsg=el.value;}
});
document.addEventListener('change',e=>{
 const el=e.target;if(!el)return;
 if(el.matches&&el.matches('[data-ai-terms]')){state.aiConfirmTerms=!!el.checked;}
 else if(el.matches&&el.matches('[data-ai-ticket-cat]')){state.aiTicketCategory=el.value;}
 else if(el.matches&&el.matches('[data-ai-ticket-order]')){state.aiTicketOrderId=Number(el.value||0);}
});

window.__NXF_PREVIEW={setPage,getState:()=>state,render,renderAdminHub,openCart,closeCart,walletSetStep};
})();


/* === REFERRAL PAGE V2 ENHANCEMENTS === */
(() => {
  'use strict';
  const refSvg = {
    hero: `<svg class="nxf-ref-hero-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="nxfG1" x1="15" y1="10" x2="105" y2="110" gradientUnits="userSpaceOnUse"><stop stop-color="#8B5CF6"/><stop offset=".55" stop-color="#5B148C"/><stop offset="1" stop-color="#3B0764"/></linearGradient>
        <linearGradient id="nxfGold" x1="20" y1="15" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#FFE699"/><stop offset=".5" stop-color="#D99B26"/><stop offset="1" stop-color="#9A630C"/></linearGradient>
      </defs>
      <circle cx="60" cy="60" r="50" fill="url(#nxfG1)" fill-opacity=".1"/>
      <rect x="24" y="48" width="72" height="50" rx="14" fill="url(#nxfG1)"/>
      <rect x="20" y="38" width="80" height="16" rx="7" fill="#6D28D9" stroke="#FDE68A" stroke-width="1.5"/>
      <rect x="54" y="38" width="12" height="60" fill="url(#nxfGold)"/>
      <path d="M60 38C50 22 33 23 35 33C36 39 49 38 60 38Z" fill="url(#nxfGold)"/>
      <path d="M60 38C70 22 87 23 85 33C84 39 71 38 60 38Z" fill="url(#nxfGold)"/>
      <circle cx="92" cy="24" r="13" fill="url(#nxfGold)" stroke="#FFFBEB" stroke-width="2"/>
      <path d="M92 17L94 21.5L99 22L95.2 25.4L96.2 30.2L92 27.8L87.8 30.2L88.8 25.4L85 22L90 21.5L92 17Z" fill="#FFFBEB"/>
      <path d="M22 22L23.5 26L27.5 27.5L23.5 29L22 33L20.5 29L16.5 27.5L20.5 26L22 22Z" fill="#F59E0B"/>
    </svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5L19.5 5.6V11.2C19.5 16 16.3 19.9 12 21.5C7.7 19.9 4.5 16 4.5 11.2V5.6L12 2.5Z" fill="#10B981" fill-opacity=".18" stroke="#059669" stroke-width="1.8"/><path d="M9 12.2L11.1 14.3L15.4 9.8" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 13.5a4.5 4.5 0 0 0 6.4.4l2.5-2.5a4.5 4.5 0 0 0-6.4-6.4L11 6.5" stroke="#6D28D9" stroke-width="2" stroke-linecap="round"/><path d="M14 10.5a4.5 4.5 0 0 0-6.4-.4L5.1 12.6a4.5 4.5 0 0 0 6.4 6.4L13 17.5" stroke="#D97706" stroke-width="2" stroke-linecap="round"/></svg>`,
    invited: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9.5" cy="8.5" r="3.5" fill="#3B82F6" fill-opacity=".22" stroke="#2563EB" stroke-width="1.8"/><path d="M3.5 19c.6-3 3-4.8 6-4.8s5.4 1.8 6 4.8" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/><path d="M17 7.5a2.8 2.8 0 0 1 0 5.4M19.5 19c-.4-2-1.7-3.4-3.5-4" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    success: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#10B981" fill-opacity=".2" stroke="#059669" stroke-width="1.8"/><path d="M8.5 12.3L11 14.8L16 9.5" stroke="#059669" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bonus: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#F59E0B" fill-opacity=".22" stroke="#D97706" stroke-width="1.8"/><path d="M12 7l1.5 3.1 3.4.5-2.4 2.4.6 3.4L12 14.8l-3.1 1.6.6-3.4-2.4-2.4 3.4-.5L12 7z" fill="#D97706"/></svg>`,
    commission: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.5 4.5h9l4 5.2L12 20 3.5 9.7l4-5.2z" fill="#9333EA" fill-opacity=".2" stroke="#7E22CE" stroke-width="1.8" stroke-linejoin="round"/><path d="M3.5 9.7h17M12 4.5v15.5" stroke="#9333EA" stroke-width="1.4"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3.5" fill="#10B981" fill-opacity=".18" stroke="#059669" stroke-width="1.8"/><path d="M15.5 12.5h5.5v3h-5.5a1.5 1.5 0 0 1 0-3z" fill="#D97706"/></svg>`,
    hourglass: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4h10M7 20h10M8 4c0 4 4 5.5 4 8s-4 4-4 8M16 4c0 4-4 5.5-4 8s4 4 4 8" stroke="#D97706" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    tier: (key) => {
      const palettes = {
        regular: ['#B45309', '#F59E0B', '#FEF3C7'],
        silver: ['#475569', '#94A3B8', '#F1F5F9'],
        gold: ['#B45309', '#FBBF24', '#FEF9C3'],
        platinum: ['#0369A1', '#38BDF8', '#E0F2FE'],
        diamond: ['#6D28D9', '#C084FC', '#F3E8FF']
      };
      const [c1, c2, c3] = palettes[key] || palettes.regular;
      return `<svg class="nxf-vip-shield-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M24 4L40 10.5V22.5C40 32.5 33.2 40.5 24 44C14.8 40.5 8 32.5 8 22.5V10.5L24 4Z" fill="${c3}" stroke="${c1}" stroke-width="2.2"/>
        <path d="M24 12L27.2 18.6L34.5 19.6L29.2 24.7L30.5 32L24 28.5L17.5 32L18.8 24.7L13.5 19.6L20.8 18.6L24 12Z" fill="${c2}" stroke="${c1}" stroke-width="1.4" stroke-linejoin="round"/>
      </svg>`;
    }
  };

  let __waitReadyTicks = 0;
  const waitReady = setInterval(() => {
    if (++__waitReadyTicks > 200 && !window.__NXF_PREVIEW) { clearInterval(waitReady); return; }
    if (!window.__NXF_PREVIEW) return;
    clearInterval(waitReady);

    // Enhance share-referral to use Telegram openTelegramLink when available
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="share-referral"]');
      if (!btn) return;
      const value = btn.dataset.share || '';
      if (!value) return;
      const tg = window.Telegram && window.Telegram.WebApp;
      if (tg && typeof tg.openTelegramLink === 'function') {
        e.stopImmediatePropagation();
        const shareUrl = 'https://t.me/share/url?url=' + encodeURIComponent(value) + '&text=' + encodeURIComponent('با لینک اختصاصی من وارد NEXFAI PREMIUM شو و از خدمات ویژه استفاده کن:');
        try { tg.openTelegramLink(shareUrl); } catch (_) {}
      }
    }, true);

    // Patch earnings view after render via MutationObserver on #view when on earnings page
    const view = document.getElementById('view');
    if (!view) return;
    let patching = false;
    const enhanceReferralDom = () => {
      if (patching) return;
      const page = view.querySelector('.nxf-referral-page');
      if (!page || page.dataset.v2Done) return;
      patching = true;
      page.dataset.v2Done = '1';

      // 1. Compact header (remove duplicate crystal logo & tall card)
      const oldHead = page.querySelector('.nxf-referral-head');
      if (oldHead) {
        const backBtn = oldHead.querySelector('.nxf-back')?.outerHTML || '';
        oldHead.outerHTML = `<div class="nxf-ref-compact-head">${backBtn}<div class="nxf-ref-compact-title"><h1>معرفی دوستان و کسب درآمد</h1><p>دعوت کن، امتیاز بگیر و کمیسیون تومانی بساز</p></div><span class="nxf-ref-pill-badge">✦ باشگاه VIP</span></div>`;
      }

      // 2. Keep all original 3D WebP icons completely clean (no box/background) and larger

      // 5. Use the exact Account tier icons (icons/account/tier-*.webp) for visual consistency
      const vipShield = page.querySelector('.nxf-ref-vip-shield');
      if (vipShield) {
        const m = (vipShield.getAttribute('src') || '').match(/tier-(\w+)/);
        const tk = m ? m[1] : 'silver';
        const accKey = 'icons/account/tier-' + tk + '.webp';
        if (window.__NXF_ASSETS && window.__NXF_ASSETS[accKey]) vipShield.src = window.__NXF_ASSETS[accKey];
      }
      const tierKeys = ['regular', 'silver', 'gold', 'platinum', 'diamond'];
      page.querySelectorAll('.nxf-vip-row img').forEach((img, i) => {
        const tk = tierKeys[i] || 'regular';
        const accKey = 'icons/account/tier-' + tk + '.webp';
        if (window.__NXF_ASSETS && window.__NXF_ASSETS[accKey]) img.src = window.__NXF_ASSETS[accKey];
      });

      // 6. Keep rules box original shield WebP with balanced sizing

      // 6b. Add 3-step strip under invite link card
      const shareBtn = page.querySelector('.nxf-ref-share-premium');
      if (shareBtn && !page.querySelector('.nxf-ref-steps-strip')) {
        const stepsEl = document.createElement('div');
        stepsEl.className = 'nxf-ref-steps-strip';
        stepsEl.innerHTML = `
          <div class="nxf-ref-step-pill"><b>1</b><span>ارسال لینک دعوت</span></div>
          <div class="nxf-ref-step-pill"><b>2</b><span>اولین خرید دوست</span></div>
          <div class="nxf-ref-step-pill"><b>3</b><span>50 امتیاز + پورسانت</span></div>
        `;
        shareBtn.insertAdjacentElement('afterend', stepsEl);
      }

      // 6c. Add compact Toman earnings summary on Tab 1 (inside VIP progress card)
      const vipCard = page.querySelector('.nxf-ref-vip-progress');
      const moneyGrid = page.querySelector('[data-ref-panel="tiers"] .nxf-ref-money-grid');
      if (vipCard && moneyGrid && !vipCard.querySelector('.nxf-ref-toman-strip')) {
        const vals = moneyGrid.querySelectorAll('strong');
        const pendingOrApproved = (vals[0]?.textContent || '0 تومان') + ' / ' + (vals[1]?.textContent || '0 تومان');
        const paidVal = vals[2]?.textContent || '0 تومان';
        const totalVal = vals[3]?.textContent || '0 تومان';
        const strip = document.createElement('div');
        strip.className = 'nxf-ref-toman-strip';
        strip.innerHTML = `
          <div class="nxf-ref-toman-box is-paid"><small>واریزشده به کیف پول</small><strong>${paidVal}</strong></div>
          <div class="nxf-ref-toman-box"><small>مجموع کمیسیون ساخته‌شده</small><strong>${totalVal}</strong></div>
        `;
        const jumpBtn = vipCard.querySelector('.nxf-ref-jump-btn');
        if (jumpBtn) vipCard.insertBefore(strip, jumpBtn);
      }

      // 6d. Add quick filter chips to Tab 3 (Friends list)
      const friendsList = page.querySelector('.nxf-ref-friends-list');
      if (friendsList && !page.querySelector('.nxf-ref-filter-row')) {
        const friendCards = Array.from(friendsList.querySelectorAll('.nxf-ref-friend'));
        if (friendCards.length) {
          const countEarned = friendCards.filter(c => c.querySelector('.nxf-ref-friend-bonus.is-earned')).length;
          const countPending = friendCards.length - countEarned;
          const filterRow = document.createElement('div');
          filterRow.className = 'nxf-ref-filter-row';
          filterRow.innerHTML = `
            <button type="button" class="nxf-ref-filter-chip is-active" data-ref-friend-filter="all">همه (${friendCards.length})</button>
            <button type="button" class="nxf-ref-filter-chip" data-ref-friend-filter="earned">دارای خرید موفق (${countEarned})</button>
            <button type="button" class="nxf-ref-filter-chip" data-ref-friend-filter="pending">در انتظار خرید (${countPending})</button>
          `;
          friendsList.parentNode.insertBefore(filterRow, friendsList);
          const emptyNotice = document.createElement('div');
          emptyNotice.className = 'nxf-ref-empty';
          emptyNotice.hidden = true;
          emptyNotice.textContent = 'دوستی با این فیلتر یافت نشد.';
          friendsList.appendChild(emptyNotice);

          filterRow.querySelectorAll('[data-ref-friend-filter]').forEach(btn => {
            btn.addEventListener('click', () => {
              const f = btn.getAttribute('data-ref-friend-filter');
              filterRow.querySelectorAll('[data-ref-friend-filter]').forEach(b => b.classList.toggle('is-active', b === btn));
              let shown = 0;
              friendCards.forEach(c => {
                const isEarned = !!c.querySelector('.nxf-ref-friend-bonus.is-earned');
                const match = f === 'all' || (f === 'earned' && isEarned) || (f === 'pending' && !isEarned);
                c.hidden = !match;
                if (match) shown++;
              });
              emptyNotice.hidden = shown > 0;
            });
          });
        }
      }

      // 7. Add ARIA attributes + smooth scroll on tab jump
      const tabs = page.querySelectorAll('[data-ref-tab]');
      const panels = page.querySelectorAll('[data-ref-panel]');
      tabs.forEach(t => {
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', t.classList.contains('is-active') ? 'true' : 'false');
        t.addEventListener('click', () => {
          const active = t.getAttribute('data-ref-tab');
          tabs.forEach(x => x.setAttribute('aria-selected', x.getAttribute('data-ref-tab') === active ? 'true' : 'false'));
        });
      });
      panels.forEach(p => p.setAttribute('role', 'tabpanel'));
      page.querySelectorAll('[data-ref-jump]').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetTab = btn.getAttribute('data-ref-jump');
          tabs.forEach(x => x.setAttribute('aria-selected', x.getAttribute('data-ref-tab') === targetTab ? 'true' : 'false'));
          const tabBar = page.querySelector('.nxf-ref-tabs');
          if (tabBar) tabBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      patching = false;
    };

    const obs = new MutationObserver(enhanceReferralDom);
    obs.observe(view, { childList: true, subtree: true });

    // Keep initial entry strictly on Home page (never auto-redirect to earnings).
  }, 40);
})();


document.addEventListener('focusin',e=>{if(e.target&&(e.target.id==='nxf-bs-qty-inp'||e.target.id==='nxf-bs-link-inp')){const pg=e.target.closest('.nxf-bs-page');if(pg)pg.classList.add('is-typing');}});
document.addEventListener('focusout',e=>{if(e.target&&(e.target.id==='nxf-bs-qty-inp'||e.target.id==='nxf-bs-link-inp')){const pg=e.target.closest('.nxf-bs-page');if(pg)pg.classList.remove('is-typing');}});


/* === NXF GLOBAL ZERO-LAG KEYBOARD ENGINE === */
(function(){
 let blurTimer=null;
 const isTextField=(el)=>{
  if(!el||!el.tagName) return false;
  const tag=el.tagName.toUpperCase();
  if(tag==='TEXTAREA') return true;
  if(tag==='INPUT'){
   const t=(el.type||'text').toLowerCase();
   return t!=='checkbox'&&t!=='radio'&&t!=='button'&&t!=='submit'&&t!=='file'&&t!=='range';
  }
  return !!el.isContentEditable;
 };
 document.addEventListener('focusin',(ev)=>{
  if(isTextField(ev.target)){
   if(blurTimer){clearTimeout(blurTimer);blurTimer=null;}
   document.documentElement.classList.add('nxf-kbd-active');
  }
 },{passive:true,capture:true});
 document.addEventListener('focusout',()=>{
  if(blurTimer) clearTimeout(blurTimer);
  blurTimer=setTimeout(()=>{
   if(!isTextField(document.activeElement)){
    document.documentElement.classList.remove('nxf-kbd-active');
   }
  },180);
 },{passive:true,capture:true});
})();


/* === NXF TURBO PERFORMANCE PACK (JS) === */
(function(){
 if(window.__NXF_TURBO_INIT__) return;
 window.__NXF_TURBO_INIT__=true;

 // 1. Stale-While-Revalidate JSON cache helper
 window.nxfFetchSWR=async function(cacheKey,url,onUpdate,maxAgeMs){
  const k='nxf_swr_'+cacheKey;
  const maxAge=Number(maxAgeMs||120000);
  let cached=null;
  try{
   const raw=localStorage.getItem(k);
   if(raw){
    const obj=JSON.parse(raw);
    if(obj&&obj.data!==undefined){
     cached=obj;
     if(typeof onUpdate==='function') onUpdate(obj.data,true);
    }
   }
  }catch(_){}
  const freshEnough=cached&&(Date.now()-Number(cached.ts||0)<maxAge);
  try{
   const res=await fetch(url,{cache:'no-store'});
   if(res&&res.ok){
    const data=await res.json();
    try{localStorage.setItem(k,JSON.stringify({ts:Date.now(),data}));}catch(_){}
    if(typeof onUpdate==='function') onUpdate(data,false);
    return data;
   }
  }catch(_){}
  return cached?cached.data:(freshEnough?cached.data:null);
 };

 // 2. Silent idle prefetcher for core service icons (Premium, Stars, Gifts, Fragment, Boost)
 const CORE_ICONS=[
  'icons/premium/prem-3m.webp','icons/premium/prem-6m.webp','icons/premium/prem-12m.webp',
  'icons/premium/prem-shield.webp','icons/premium/prem-bolt.webp','icons/premium/prem-cart.webp',
  'icons/stars/stars-custom.webp','icons/stars/stars-50.webp','icons/stars/stars-75.webp',
  'icons/stars/stars-100.webp','icons/stars/stars-250.webp','icons/stars/stars-500.webp',
  'icons/stars/stars-1000.webp','icons/stars/stars-2000.webp','icons/stars/stars-3000.webp',
  'icons/gifts/gift-heart.webp','icons/gifts/gift-teddy.webp','icons/gifts/gift-rose.webp',
  'icons/gifts/gift-box.webp','icons/gifts/gift-bouquet.webp','icons/gifts/gift-cake.webp',
  'icons/gifts/gift-rocket.webp','icons/gifts/gift-bottle.webp','icons/gifts/gift-ring.webp',
  'icons/gifts/gift-trophy.webp','icons/gifts/gift-diamond.webp','icons/gifts/gift-nft.webp',
  'icons/gifts/frag-plushpepe.webp','icons/gifts/frag-durovscap.webp','icons/gifts/frag-heartlocket.webp',
  'icons/gifts/frag-scaredcat.webp','icons/gifts/frag-swisswatch.webp','icons/gifts/frag-preciouspeach.webp',
  'icons/boost/boost-guaranteed.webp','icons/boost/boost-economy.webp','icons/boost/boost-dur-short.webp',
  'icons/boost/boost-dur-med.webp','icons/boost/boost-dur-long.webp','icons/boost/boost-dur-max.webp',
  'icons/boost/boost-qty.webp','icons/boost/boost-channel.webp','icons/boost/boost-group.webp'
 ];
 window.nxfPrefetchCoreIcons=function(){
  if(window.__NXF_ICONS_PREFETCHED__) return;
  window.__NXF_ICONS_PREFETCHED__=true;
  let i=0;
  const pump=()=>{
   const end=Math.min(i+4,CORE_ICONS.length);
   for(;i<end;i++){
    try{
     const src=(typeof imagePath==='function'?imagePath(CORE_ICONS[i]):'/miniapp/assets/'+CORE_ICONS[i]);
     const img=new Image();
     img.decoding='async';
     img.src=src;
    }catch(_){}
   }
   if(i<CORE_ICONS.length){
    if(window.requestIdleCallback) window.requestIdleCallback(pump,{timeout:1200});
    else setTimeout(pump,180);
   }
  };
  setTimeout(()=>{
   if(window.requestIdleCallback) window.requestIdleCallback(pump,{timeout:1500});
   else pump();
  },1200);
 };
 window.addEventListener('load',()=>{try{window.nxfPrefetchCoreIcons();}catch(_){}});
})();


/* === NXF TURBO PERFORMANCE ENGINE === */
(function(){
 if(window.__NXF_TURBO_INIT__) return;
 window.__NXF_TURBO_INIT__=true;

 const TURBO_ICONS=[
  // Premium
  'icons/premium/prem-3m.webp','icons/premium/prem-6m.webp','icons/premium/prem-12m.webp',
  'icons/premium/prem-shield.webp','icons/premium/prem-bolt.webp','icons/premium/prem-cart.webp',
  // Stars
  'icons/stars/stars-custom.webp','icons/stars/stars-50.webp','icons/stars/stars-75.webp',
  'icons/stars/stars-100.webp','icons/stars/stars-250.webp','icons/stars/stars-500.webp',
  'icons/stars/stars-1000.webp','icons/stars/stars-2000.webp','icons/stars/stars-3000.webp',
  // Gifts (11 official + NFT emblem)
  'icons/gifts/gift-heart.webp','icons/gifts/gift-teddy.webp','icons/gifts/gift-rose.webp',
  'icons/gifts/gift-box.webp','icons/gifts/gift-bouquet.webp','icons/gifts/gift-cake.webp',
  'icons/gifts/gift-rocket.webp','icons/gifts/gift-bottle.webp','icons/gifts/gift-ring.webp',
  'icons/gifts/gift-trophy.webp','icons/gifts/gift-diamond.webp','icons/gifts/gift-nft.webp',
  // Fragment top collections
  'icons/gifts/frag-plushpepe.webp','icons/gifts/frag-durovscap.webp','icons/gifts/frag-heartlocket.webp',
  'icons/gifts/frag-scaredcat.webp','icons/gifts/frag-swisswatch.webp','icons/gifts/frag-preciouspeach.webp',
  // Boost V2
  'icons/boost/boost-guaranteed.webp','icons/boost/boost-economy.webp','icons/boost/boost-dur-short.webp',
  'icons/boost/boost-dur-med.webp','icons/boost/boost-dur-long.webp','icons/boost/boost-dur-max.webp',
  'icons/boost/boost-qty.webp','icons/boost/boost-channel.webp','icons/boost/boost-group.webp'
 ];

 // Silent idle prefetch so switching tabs/pages feels instant
 window.nxfTurboPrefetchIcons=function(){
  if(window.__NXF_ICONS_PREFETCHED__) return;
  window.__NXF_ICONS_PREFETCHED__=true;
  const run=()=>{
   if(typeof imagePath!=='function') return;
   let i=0;
   const step=()=>{
    const end=Math.min(i+6,TURBO_ICONS.length);
    for(;i<end;i++){
     try{
      const src=imagePath(TURBO_ICONS[i]);
      if(src&&!src.startsWith('data:')){
       const img=new Image();
       img.decoding='async';
       img.src=src;
      }
     }catch(_){}
    }
    if(i<TURBO_ICONS.length) setTimeout(step,120);
   };
   step();
  };
  if(typeof requestIdleCallback==='function') requestIdleCallback(run,{timeout:1800});
  else setTimeout(run,900);
 };

 // Lightweight Stale-While-Revalidate cache helper for fast instant loads
 window.nxfSwrRead=function(key,maxAgeMs){
  try{
   const raw=localStorage.getItem('nxf_swr_'+key);
   if(!raw) return null;
   const box=JSON.parse(raw);
   if(!box||box.t===undefined) return null;
   return {data:box.d,fresh:(Date.now()-box.t)<(maxAgeMs||60000)};
  }catch(_){return null;}
 };
 window.nxfSwrWrite=function(key,data){
  try{localStorage.setItem('nxf_swr_'+key,JSON.stringify({t:Date.now(),d:data}));}catch(_){}
 };

 // Mark dynamically rendered images as decoding=async
 try{
  const obs=new MutationObserver(muts=>{
   for(let m=0;m<muts.length;m++){
    const nodes=muts[m].addedNodes;
    for(let n=0;n<nodes.length;n++){
     const el=nodes[n];
     if(!el||el.nodeType!==1) continue;
     if(el.tagName==='IMG'&&!el.getAttribute('decoding')) el.setAttribute('decoding','async');
     else if(el.querySelectorAll){
      const imgs=el.querySelectorAll('img:not([decoding])');
      for(let k=0;k<imgs.length;k++) imgs[k].setAttribute('decoding','async');
     }
    }
   }
  });
  const startObs=()=>{
   if(document.body){
    obs.observe(document.body,{childList:true,subtree:true});
    window.nxfTurboPrefetchIcons();
   }
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',startObs,{once:true});
  else startObs();
 }catch(_){}
})();


/* === NEXFAI INTELLIGENT SALES ASSISTANT V2 START === */
(function(){
 'use strict';

 function toEnDigits(str){
  return String(str==null?'':str)
   .replace(/[۰-۹]/g,d=>'0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)])
   .replace(/[٠-٩]/g,d=>'0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);
 }
 function fmtNum(n){
  const v=Number(n);
  if(!Number.isFinite(v)) return '0';
  return Math.round(v).toLocaleString('en-US');
 }
 function esc(s){
  return String(s==null?'':s)
   .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
   .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 }
 function assetUrl(rel){
  try{ if(typeof imagePath==='function') return imagePath(rel); }catch(_){}
  return '/miniapp/assets/'+rel;
 }
 function getUserKey(){
  try{
   const uid=window.state?.bootstrap?.profile?.telegram_id
    || window.state?.bootstrap?.user?.id
    || window.__NXF_PREVIEW_DB?.user?.id
    || 'guest';
   return 'nxf_ai_mem_v1_'+String(uid);
  }catch(_){ return 'nxf_ai_mem_v1_guest'; }
 }

 // 1. Analytics Engine (quiet real event log; never shown as fake stats to customers)
 const AnalyticsEngine={
  events:[],
  track(name,meta){
   this.events.push({event:name,meta:meta||{},ts:Date.now()});
   if(this.events.length>200) this.events.shift();
  },
  getSummary(){
   const counts={};
   this.events.forEach(e=>{counts[e.event]=(counts[e.event]||0)+1;});
   return {total:this.events.length,counts,recent:this.events.slice(-10)};
  }
 };

 // 2. Customer Memory Engine (strictly per-user isolated)
 const CustomerMemoryEngine={
  load(){
   const def={goals:[],budget:null,preferredService:null,pendingQuestion:null,messages:[]};
   try{
    const raw=localStorage.getItem(getUserKey());
    if(!raw) return def;
    const p=JSON.parse(raw);
    return Object.assign({},def,p,{messages:Array.isArray(p.messages)?p.messages.slice(-24):[]});
   }catch(_){ return def; }
  },
  save(mem){
   try{
    const safe=Object.assign({},mem,{messages:(mem.messages||[]).slice(-24)});
    localStorage.setItem(getUserKey(),JSON.stringify(safe));
   }catch(_){}
  },
  clear(){
   try{ localStorage.removeItem(getUserKey()); }catch(_){}
  }
 };

 // 3. Store Knowledge Engine (reads real live catalog & state — zero fabricated discounts or fake scarcity)
 const StoreKnowledgeEngine={
  getStarUnitPrice(){
   try{
    if(typeof r100StarsUnitPrice==='function'){
     const p=r100StarsUnitPrice(window.state?.products||[]);
     if(p>0) return Number(p);
    }
   }catch(_){}
   return 1850;
  },
  getCatalogItems(){
   const items=[];
   const starUnit=this.getStarUnitPrice();

   // Telegram Premium
   const premPlans=[
    {id:'prem_3m',svc:'premium',name:'تلگرام پرمیوم 3 ماهه',sub:'اشتراک رسمی 3 ماهه با فعال‌سازی آنی',price:1490000,stock:'موجود',icon:'icons/premium/prem-3m.webp',tags:['پرمیوم','پریمیوم','اشتراک','premium','3 ماهه','اقتصادی']},
    {id:'prem_6m',svc:'premium',name:'تلگرام پرمیوم 6 ماهه',sub:'اشتراک رسمی 6 ماهه (محبوب‌ترین انتخاب)',price:2490000,stock:'موجود',icon:'icons/premium/prem-6m.webp',tags:['پرمیوم','پریمیوم','اشتراک','premium','6 ماهه','پیشنهادی']},
    {id:'prem_12m',svc:'premium',name:'تلگرام پرمیوم 12 ماهه',sub:'اشتراک رسمی یک‌ساله با بیشترین صرفه',price:4290000,stock:'موجود',icon:'icons/premium/prem-12m.webp',tags:['پرمیوم','پریمیوم','اشتراک','premium','12 ماهه','یک ساله','ساله']}
   ];
   premPlans.forEach(p=>items.push(p));

   // Telegram Stars
   [50,100,250,500,1000,2000,3000].forEach(q=>{
    items.push({
     id:'stars_'+q,svc:'stars',qty:q,
     name:fmtNum(q)+' استارز تلگرام',
     sub:'تحویل مستقیم روی آیدی · نرخ هر استارز '+fmtNum(starUnit)+' تومان',
     price:Math.round(q*starUnit),stock:'موجود',
     icon:'icons/stars/stars-'+q+'.webp',
     tags:['استارز','استارس','ستاره','stars','star']
    });
   });

   // Official Gifts
   try{
    const gList=(typeof NXF_GIFT_CATALOG!=='undefined'&&Array.isArray(NXF_GIFT_CATALOG))?NXF_GIFT_CATALOG:[];
    gList.forEach(g=>{
     items.push({
      id:'gift_'+g.key,svc:'gifts',gkey:g.key,stars:g.stars,
      name:g.name,
      sub:fmtNum(g.stars)+' استارز · '+g.sub,
      price:Math.round(g.stars*starUnit),stock:'موجود',
      icon:g.icon,
      tags:['گیفت','هدیه','gift',g.name,g.key]
     });
    });
   }catch(_){}

   // Boost Plans
   try{
    if(typeof NXF_BOOST_PLANS!=='undefined'&&NXF_BOOST_PLANS){
     Object.keys(NXF_BOOST_PLANS).forEach(pk=>{
      const pl=NXF_BOOST_PLANS[pk];
      (pl.durations||[]).forEach(d=>{
       const defQty=10;
       items.push({
        id:'boost_'+d.key,svc:'boost',bkey:d.key,unitPrice:d.unitPrice,qty:defQty,
        name:'بوست '+d.label,
        sub:pl.title+' · '+fmtNum(d.unitPrice)+' تومان برای هر بوست',
        price:Math.round(d.unitPrice*defQty),stock:'موجود',
        icon:d.icon,
        tags:['بوست','boost','کانال','چنل','گروه','استوری','level',pk==='guaranteed'?'تضمینی':'اقتصادی']
       });
      });
     });
    }
   }catch(_){}

   return items;
  },
  getOrders(){
   try{
    const list=window.state?.orders || window.__NXF_PREVIEW_DB?.orders || [];
    return Array.isArray(list)?list:[];
   }catch(_){ return []; }
  },
  getSelfUsername(){
   try{
    if(typeof r100SelfTelegramUsername==='function') return r100SelfTelegramUsername()||'';
    return window.__NXF_PREVIEW_DB?.user?.username||'';
   }catch(_){ return ''; }
  }
 };

 // 4. Intent Understanding Engine (Complete NEXFAI Mini App & Bot Knowledge)
 const IntentUnderstanding={
  normalize(text){
   return toEnDigits(String(text||'')).toLowerCase()
    .replace(/ي/g,'ی').replace(/ك/g,'ک')
    .replace(/\u200c/g,' ')
    .replace(/پریمیوم|پرمیو|پریمیم|prm|premium/g,' پرمیوم ')
    .replace(/استارس|ستاره|استار|stars|star/g,' استارز ')
    .replace(/هدیه|گیف|gift|gifts/g,' گیفت ')
    .replace(/چنل|کانالم|کانالو|channel/g,' کانال ')
    .replace(/بوستم|بوس|بوشت|boost/g,' بوست ')
    .replace(/تبلیغ|تبلیغاتی|پروموت|promote|ad\b|ads\b|advertising/g,' تبلیغات ')
    .replace(/پشتيبان|پشتیبان|پشتیبانی|ادمین|تیکت|تاخیر|تأخیر|نرسید|دیر رسید|انجام نشد|واریز نشد|کد خطا|مشکل\s*(سفارش|پرداخت|تحویل|فنی|شارژ|ورود|ربات|لینک|اکانت|کیف پول)|سفارش\s*خراب|لینک\s*خراب|پرداخت\s*خراب|خطای\s*(پرداخت|سفارش|ارسال|سیستم)/g,' پشتیبانی ')
    .replace(/تونکیپر|tonkeeper|getgems|tonnel|plush\s*pepe|durov|heart\s*locket|scared\s*cat|swiss\s*watch|precious\s*peach|فرگمنت|پپه|دوروف/g,' nft ')
    .replace(/جبران\s*ریزش|با\s*جبران|بدون\s*جبران/g,' بوست ')
    .replace(/سفارشم|پیگیری|وضعیت|کد سفارش/g,' پیگیری ')
    .replace(/فیلترشکن|فیلتر شکن|وی پی ان|vpn|v2ray|wireguard|کانفیگم|config/g,' کانفیگ ')
    .replace(/چت جی پی تی|چتجیپیتی|chatgpt|openai|gemini|جمینای|کلود|claude|گروک|grok|هوشمصنوعی/g,' هوش مصنوعی ')
    .replace(/اینستا|اینستاگرام|instagram|تیک تاک|تیکتاک|tiktok|فیسبوک|facebook/g,' سوشال ')
    .replace(/یوتوب|یوتیوب|youtube|سابسکرایب|شورتس/g,' یوتیوب ')
    .replace(/تون کوین|تونکوین|رمزارز|رمز ارز|ارز دیجیتال|crypto|ton\b|usdt/g,' رمزارز ')
    .replace(/رفرال|زیرمجموعه|کسب درامد|کسب درآمد|پورسانت|کمیسیون|دعوت/g,' دعوت ')
    .replace(/ولت|کیفپول|wallet|شارژ کیف|موجودی/g,' کیف پول ')
    .replace(/واکنش|ریاکشن|ری اکشن|reaction/g,' ری اکشن ')
    .replace(/بازدید|ویو|view/g,' ویو ')
    .replace(/عضو|ممبر|member/g,' ممبر ')
    .replace(/شمارهمجازی|شماره مجازی|virtual number|otp/g,' شماره مجازی ')
    .replace(/باشگاه|ماموریت|مأموریت|امتیاز|پاداش|loyalty|mission/g,' ماموریت ')
    .replace(/\s+/g,' ').trim();
  },
  parse(raw){
   const text=this.normalize(raw);
   const rawLow=toEnDigits(String(raw||'')).toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\u200c/g,' ').trim();
   const wantsPersonalOrOffTopic=/(حالم\s*(خرابه|خراب|بده|بد|خوب\s*نیست|داغونه|گرفته)|اصلا\s*خوب\s*نیستم|ناراحتم|اعصابم\s*خورده|کلافه\s*ام|دلم\s*گرفته|افسرده\s*ام|بی\s*حوصله\s*ام|دپرسم|تنهام|خوابم\s*میاد|گشنمه|گریه\s*ام|حالم\s*بده|خستم|خسته\s*ام|هوا\s*چطوره|آب\s*و\s*هوا|فوتبال|غذا|شام|ناهار|آهنگ|موسیقی|فیلم|سریال|امتحان|کنکور|مدرسه|دانشگاه|شوخی|جوک|داستان|عاشقم|دوست\s*دختر|دوست\s*پسر)/.test(rawLow);
   const hasRealBotTopic=/(پرمیوم|استارز|گیفت|بوست|ممبر|ویو|ری اکشن|تبلیغات|nft|fragment|سفارش|پیگیری|پرداخت|کیف پول|پشتیبانی|تیکت|ادمین|کانفیگ|vpn|شماره مجازی|هوش مصنوعی|رمزارز|دعوت|رفرال|ماموریت|ضمانت|استرداد|قیمت)/.test(text);
   const userMatch=String(raw||'').match(/@[A-Za-z0-9_]{4,}/);
   const username=userMatch?userMatch[0]:null;
   const numMatches=toEnDigits(String(raw||'')).match(/\d+/g)||[];
   const numbers=numMatches.map(n=>Number(n)).filter(n=>Number.isFinite(n)&&n>0);

   const hasSelf=/برای خودم|اکانت خودم|خودم|مال خودم/.test(text);
   const wantsCheap=/ارزون|ارزان|اقتصادی|کم هزینه|مناسب|تست/.test(text);
   const wantsGuaranteed=/تضمینی|جبران|با کیفیت|ماندگار/.test(text);
   const wantsGuaranteeInfo=/ضمانت|بازگشت وجه|استرداد|کلاهبرداری|امنه|امنیت|اعتماد|مطمئن|پسورد|رمز عبور|ورود/.test(text);
   const wantsPaymentInfo=/پرداخت|کارت به کارت|درگاه|تونکیپر|tonkeeper|چطور پول|نحوه پرداخت/.test(text);
   const wantsHowTo=/(چطور\s*(بخرم|خرید|سفارش|بگیرم|پرداخت|انجام|ثبت)|چطوری\s*(بخرم|خرید|سفارش|بگیرم|پرداخت|ثبت)|چجوری\s*(بخرم|خرید|سفارش|بگیرم|پرداخت)|نحوه\s*خرید|آموزش\s*خرید|راهنمای\s*خرید|مراحل\s*خرید|روش\s*سفارش|طریقه\s*خرید)/.test(text);
   const wantsAllServices=/چی دارید|چه سرویس|همه سرویس|همه خدمات|لیست خدمات|منو|چیا دارید|کلاً چیا|خدمات شما/.test(text);
   const wantsChannelAdvice=(/کانال/.test(text)&&/چی|پیشنهاد|بهتر|لازم|مناسب|کمک|رشد/.test(text))&&!/تبلیغات|ممبر|ویو|ری اکشن|بوست/.test(text);
   const wantsCompare=/مقایسه|فرق|تفاوت|کدوم بهتر|کدام بهتر/.test(text);
   const wantsNft=/nft|ان اف تی|انافتی|کلکسیونی|fragment|فرگمنت|اجاره/.test(text);
   const wantsNftRent=/اجاره/.test(text)&&wantsNft;
   const wantsSupport=/پشتیبانی/.test(text);
   const wantsOrders=/پیگیری|سفارشم|سفارش های من|سفارش‌ها/.test(text);
   const wantsRenewal=/تمدید/.test(text);
   const wantsCart=/سبد خرید|سبدم|کارت خرید/.test(text);
   const wantsFavorites=/علاقه مندی|مورد علاقه|نشان شده/.test(text);
   const wantsNotifications=/اعلان|نوتیفیکیشن|اطلاعیه/.test(text);
   const wantsSettings=/تنظیمات|پروفایل|حساب کاربری/.test(text);
   const wantsGreetingOnly=/^(سلام|سلاام|صلام|درود|علیکم|هی|های|صبح بخیر|ظهر بخیر|عصر بخیر|شب بخیر|salam|slm|hi|hello|hey)[!؟?.،,\s]*$/i.test(text);
   const wantsHowAreYou=/^(سلام\s*|سلوم\s*|درود\s*|داش\s*|رفیق\s*|عزیز\s*|هی\s*)?(چطوری|چطورین|چطور|خوبی|خوبین|خبی|حالت چطوره|حالتون چطوره|چخبرا|چه خبر|چخبر|اوضاع چطوره|رو به راهی|خوب هستی|چیکار میکنی|چیکار می کنی|chetori|khubi|che khabar|how are you|how r u)[!؟?.،,\s]*$/i.test(text);
   const wantsBye=/^(خداحافظ|خدافظ|بای|فعلا|فعلاً|شب خوش|خوش گذشت|bye|goodbye|khodafez)[!؟?.،,\s]*$/i.test(text);
   const wantsIdentity=/(اسمت چیه|کی هستی|تو کی هستی|رباتی|آدمی یا ربات|هوش مصنوعی هستی|چی بلدی|چیکار میتونی|چه کارایی بلدی|who are you)/.test(text);
   const wantsRudeOrFrust=/(خل|خنگ|کصخل|اسکل|احمق|نفهم|چرت|مزخرف|دیوونه|اشتباه میگی|بد جواب|بی ربط|کسخل|گمشو)/.test(text);
   const wantsBoredOrLaugh=/^(حوصلم سر رفته|خستم|خسته ام|دلم گرفته|بیا حرف بزنیم|حرف بزنیم|ه+|ها+|😂+|😅+|❤️+|❤+)$/i.test(String(raw||'').trim());
   const wantsYes=/^(آره|اره|بله|بله حتما|اوکی|باشه|حله|حتما|اره خوبه|ok|okay|yes|yep|yeah)[!؟?.،,\s]*$/i.test(String(raw||'').trim());
   const wantsNo=/^(نه|خیر|نمیخوام|نمی خوام|ولش کن|بیخیال|فعلا نه|no|nope)[!؟?.،,\s]*$/i.test(String(raw||'').trim());
   const wantsHello=wantsGreetingOnly||wantsHowAreYou;
   const wantsThanks=/ممنون|مرسی|دستت درد نکنه|عالی|خوب بود|تشکر/.test(text);

   let service=null;
   if(/تبلیغات/.test(text)) service='ads';
   else if(/پرمیوم/.test(text)) service='premium';
   else if(/استارز/.test(text)) service='stars';
   else if(wantsNft) service=wantsNftRent?'gifts_nft_rent':'gifts_nft';
   else if(/گیفت|تدی|قلب|رز|کادو|کیک|سفینه|بطری|حلقه|جام|الماس/.test(text)) service='gifts';
   else if(/بوست/.test(text)) service='boost';
   else if(/ممبر/.test(text)) service='members';
   else if(/ری اکشن/.test(text)) service='reactions';
   else if(/ویو/.test(text)) service='views';
   else if(/رمزارز/.test(text)) service='crypto';
   else if(/شماره مجازی/.test(text)) service='numbers';
   else if(/کانفیگ/.test(text)) service='configs';
   else if(/یوتیوب/.test(text)) service='youtube';
   else if(/سوشال/.test(text)) service='social';
   else if(/هوش مصنوعی/.test(text)) service='ai_subscriptions';
   else if(/کیف پول|تراکنش|انتقال موجودی/.test(text)) service='wallet';
   else if(/دعوت/.test(text)) service='earnings';
   else if(/ماموریت/.test(text)) service='missions';

   let budget=null;
   if(/تومان|تومن|بودجه|میلیون/.test(text)&&numbers.length){
    const n=numbers[0];
    if(/میلیون/.test(text)) budget=n*1000000;
    else if(/هزار/.test(text)&&n<50000) budget=n*1000;
    else if(n>=10000) budget=n;
   }

   return {
    raw,text,service,numbers,username,hasSelf,wantsCheap,wantsGuaranteed,
    wantsGuaranteeInfo,wantsPaymentInfo,wantsHowTo,wantsAllServices,
    wantsChannelAdvice,wantsCompare,wantsNft,wantsNftRent,wantsSupport,wantsPersonalOrOffTopic:(wantsPersonalOrOffTopic&&!hasRealBotTopic),
    wantsOrders,wantsRenewal,wantsCart,wantsFavorites,wantsNotifications,
    wantsSettings,wantsHello,wantsGreetingOnly,wantsHowAreYou,wantsBye,wantsIdentity,wantsRudeOrFrust,wantsBoredOrLaugh,wantsYes,wantsNo,wantsThanks,budget
   };
  }
 };

 // 5. Product Search & Recommendation Engine (need-fit ranking, max 3 cards)
 const RecommendationEngine={
  search(parsed){
   const catalog=StoreKnowledgeEngine.getCatalogItems();
   if(!parsed.service) return [];
   if(parsed.service==='stars'){
    const starUnit=StoreKnowledgeEngine.getStarUnitPrice();
    const customQty=parsed.numbers.find(n=>n>=50&&n<=100000);
    if(customQty){
     return [{
      id:'stars_custom_'+customQty,svc:'stars',qty:customQty,
      name:fmtNum(customQty)+' استارز تلگرام',
      sub:'محاسبه لحظه‌ای · نرخ هر استارز '+fmtNum(starUnit)+' تومان',
      price:Math.round(customQty*starUnit),stock:'موجود',
      icon:'icons/stars/stars-custom.webp'
     }];
    }
    return catalog.filter(x=>x.svc==='stars'&&[100,500,1000].includes(x.qty));
   }
   if(parsed.service==='premium'){
    const list=catalog.filter(x=>x.svc==='premium');
    if(parsed.numbers.includes(3)) return list.filter(x=>x.id==='prem_3m');
    if(parsed.numbers.includes(6)) return list.filter(x=>x.id==='prem_6m');
    if(parsed.numbers.includes(12)) return list.filter(x=>x.id==='prem_12m');
    if(parsed.wantsCheap) return [list[0]];
    return list;
   }
   if(parsed.service==='gifts'){
    const gList=catalog.filter(x=>x.svc==='gifts');
    const exact=gList.filter(x=>parsed.text.includes(x.name.replace('گیفت ','').trim()));
    if(exact.length) return exact.slice(0,3);
    if(parsed.wantsCheap) return gList.slice(0,3);
    return [gList.find(x=>x.gkey==='heart'),gList.find(x=>x.gkey==='teddy'),gList.find(x=>x.gkey==='diamond')].filter(Boolean);
   }
   if(parsed.service==='boost'){
    const bList=catalog.filter(x=>x.svc==='boost');
    if(parsed.wantsCheap) return bList.filter(x=>x.bkey.startsWith('e_')).slice(0,3);
    if(parsed.wantsGuaranteed) return bList.filter(x=>x.bkey.startsWith('g_')).slice(0,3);
    return [bList.find(x=>x.bkey==='g_14_30'),bList.find(x=>x.bkey==='e_7'),bList.find(x=>x.bkey==='g_30_60')].filter(Boolean);
   }
   return [];
  }
 };

 // 6. Support Engine (truthful, checks real orders, never falsely claims resolution)
 const SupportEngine={
  checkOrders(){
   const orders=StoreKnowledgeEngine.getOrders();
   if(!orders.length){
    return {
     text:'در حال حاضر سفارشی روی حساب شما ثبت نشده است. اگر سفارشی خارج از این حساب دارید، می‌توانید به پشتیبانی پیام بدهید.',
     chips:['دیدن محصولات','ارتباط با پشتیبانی']
    };
   }
   const lines=orders.slice(0,3).map(o=>{
    const id=toEnDigits(o.id||o.order_no||'—');
    const st=o.status_fa||o.status||'در حال بررسی';
    const ttl=o.title||o.product_title||'سفارش';
    return '• '+ttl+' (کد '+id+') — '+st;
   });
   return {
    text:'آخرین سفارش‌های ثبت‌شده شما:\n'+lines.join('\n')+'\nاگر در تحویل یا پرداخت موردی نیاز به بررسی دارد، روی «ارتباط با پشتیبانی» بزنید.',
    chips:['ارتباط با پشتیبانی','سفارش جدید']
   };
  }
 };

 // 6B. Smart Bundle Engine (real catalog prices only, ZERO fake discounts)
 const SmartBundleEngine={
  buildForGoal(goal){
   const catalog=StoreKnowledgeEngine.getCatalogItems();
   if(goal==='channel_growth'){
    const b=catalog.find(x=>x.bkey==='g_14_30')||catalog.find(x=>x.svc==='boost');
    const s=catalog.find(x=>x.svc==='stars'&&x.qty===250)||catalog.find(x=>x.svc==='stars');
    const items=[b,s].filter(Boolean);
    if(!items.length) return null;
    const sum=items.reduce((a,x)=>a+Number(x.price||0),0);
    return {
     title:'بسته ترکیبی رشد کانال',
     reason:'ترکیب بوست تضمینی (ارتقای سطح و استوری) با استارز برای افزایش تعامل واقعی',
     items,
     totalPrice:Math.round(sum)
    };
   }
   if(goal==='personal_premium'){
    const p=catalog.find(x=>x.id==='prem_6m')||catalog.find(x=>x.svc==='premium');
    const s=catalog.find(x=>x.svc==='stars'&&x.qty===100)||catalog.find(x=>x.svc==='stars');
    const items=[p,s].filter(Boolean);
    if(!items.length) return null;
    const sum=items.reduce((a,x)=>a+Number(x.price||0),0);
    return {
     title:'بسته ترکیبی استفاده شخصی',
     reason:'اشتراک پرمیوم به‌همراه استارز برای ارسال گیفت و واکنش‌های ویژه',
     items,
     totalPrice:Math.round(sum)
    };
   }
   return null;
  }
 };

 // 6C. Sales Conversion Engine (gentle, non-pushy comparison, complement & abandoned cart)
 const SalesConversionEngine={
  compareTopic(text){
   const catalog=StoreKnowledgeEngine.getCatalogItems();
   if(/بوست/.test(text)&&(/تضمینی|ضمانت|بدون|فرق|تفاوت|مقایسه/.test(text))){
    const g=catalog.find(x=>x.bkey==='g_14_30');
    const e=catalog.find(x=>x.bkey==='e_7');
    return {
     text:'مقایسه واقعی طرح‌های بوست تلگرام:\n• با جبران ریزش (تضمینی): اگر در مدت ضمانت بوست کم شود، رایگان جبران می‌شود؛ مناسب کانال‌های جدی و رسمی.\n• بدون جبران ریزش (اقتصادی): هزینه کمتر، مناسب تست یا رویدادهای کوتاه‌مدت.',
     products:[g,e].filter(Boolean),
     chips:['بوست تضمینی 14 تا 30 روز','بوست اقتصادی 7 روزه']
    };
   }
   if(/پرمیوم/.test(text)&&(/3|6|12|مقایسه|فرق|تفاوت/.test(text))){
    const p3=catalog.find(x=>x.id==='prem_3m');
    const p6=catalog.find(x=>x.id==='prem_6m');
    const p12=catalog.find(x=>x.id==='prem_12m');
    return {
     text:'مقایسه واقعی اشتراک‌های پرمیوم تلگرام:\n• 3 ماهه: مناسب شروع و آزمایش امکانات.\n• 6 ماهه: تعادل عالی بین هزینه و مدت.\n• 12 ماهه: کمترین هزینه ماهانه در میان پلن‌ها.',
     products:[p3,p6,p12].filter(Boolean),
     chips:['خرید پرمیوم 6 ماهه','خرید پرمیوم 12 ماهه']
    };
   }
   return null;
  },
  getCartNudge(){
   try{
    const cart=(typeof state!=='undefined'&&Array.isArray(state.cart))?state.cart:[];
    if(cart.length){
     return 'یک سفارش ناتمام در سبد خرید شما هست ('+fmtNum(cart.length)+' مورد). هر زمان مایل بودید می‌توانید تکمیلش کنید.';
    }
   }catch(_){}
   return '';
  }
 };

 // 6D. Order Execution Engine (re-validates live price/stock, prevents duplicates, enforces explicit confirmation)
 const OrderExecutionEngine={
  _locks:new Map(),
  prepareOrder(prod,target){
   const catalog=StoreKnowledgeEngine.getCatalogItems();
   const fresh=catalog.find(x=>String(x.id)===String(prod.id))||prod;
   const livePrice=Math.round(Number(fresh.price||prod.price||0));
   const avail=(fresh.stock!=='ناموجود');
   if(!avail){
    return {ok:false,error:'این محصول در حال حاضر موجود نیست.'};
   }
   const cleanTarget=String(target||'').trim()||((typeof r100SelfTelegramUsername==='function'?r100SelfTelegramUsername():'')||'حساب متصل به ربات');
   const idemKey=[fresh.id,cleanTarget,livePrice].join('|');
   return {
    ok:true,
    order:{
     id:fresh.id,
     svc:fresh.svc||prod.svc||'',
     name:fresh.name||prod.name||'سفارش',
     price:livePrice,
     target:cleanTarget,
     qty:Number(fresh.qty||prod.qty||1),
     idemKey,
     preparedAt:Date.now()
    }
   };
  },
  canSubmit(idemKey){
   const now=Date.now();
   const last=this._locks.get(idemKey)||0;
   if(now-last<8000) return false;
   this._locks.set(idemKey,now);
   return true;
  }
 };

 // 6E. Renewal Engine (truthful subscription renewal check from real profile/orders)
 const RenewalEngine={
  check(){
   const orders=StoreKnowledgeEngine.getOrders();
   const activePrem=orders.find(o=>/پرمیوم|premium/i.test(String(o.title||o.product_title||'')));
   if(activePrem){
    return {
     text:'سابقه اشتراک پرمیوم در سفارش‌های شما دیده شد ('+String(activePrem.title||activePrem.product_title)+'). برای تمدید دقیق، می‌توانید همین الان یکی از پلن‌های 3، 6 یا 12 ماهه را انتخاب کنید.',
     chips:['قیمت پرمیوم 3 ماهه','قیمت پرمیوم 6 ماهه','قیمت پرمیوم 12 ماهه']
    };
   }
   return {
    text:'در حال حاضر اشتراک فعال نزدیک به سررسید روی این حساب ثبت نشده است. اگر قصد خرید یا تمدید جدید دارید، پلن مورد نظرتان را انتخاب کنید.',
    chips:['خرید پرمیوم 6 ماهه','خرید پرمیوم 12 ماهه','پیگیری سفارش']
   };
  }
 };

 // 6F. Customer Lifecycle Engine (loyalty tier context, private per user, non-intrusive)
 const CustomerLifecycleEngine={
  getProfile(){
   const prof=(typeof state!=='undefined'&&state.bootstrap&&state.bootstrap.profile)?state.bootstrap.profile:{};
   const tier=prof.loyalty_tier||prof.tier||'';
   const orders=StoreKnowledgeEngine.getOrders();
   return {
    tier:tier?String(tier):'عضو فروشگاه',
    orderCount:orders.length,
    isReturning:orders.length>0,
    cartHint:SalesConversionEngine.getCartNudge()
   };
  }
 };

 // 7. Core Intelligence Engine (Full NEXFAI Omniscient Concierge & Sales Advisor)
 const NXF_AI_KB={
  ads:{
   title:'تبلیغات تلگرام',
   text:'با تبلیغات هدفمند تلگرام می‌توانید کانال، گروه یا کسب‌وکار خود را مستقیم جلوی چشم مخاطبان واقعی بیاورید و جذب ممبر و فروش واقعی داشته باشید.\n• مناسب برای: رشد سریع کانال، فروش محصول و معرفی ربات\n• امکان ثبت دقیق سفارش و بررسی تخصصی از داخل مینی‌اپ',
   chips:['ممبر تلگرام','بوست تضمینی کانال','ویو و ری‌اکشن'],
   actionLink:{label:'ورود به تبلیغات تلگرام',svc:'ads'}
  },
  members:{
   title:'ممبر تلگرام',
   text:'سرویس افزایش اعضای کانال و گروه برای بالا بردن اعتبار ظاهری و اعتماد اولیه بازدیدکنندگان جدید عالی است.\n• مناسب برای شروع رشد کانال یا آماده‌سازی برای تبلیغات\n• ترکیب پیشنهادی: ممبر + ویو + ری‌اکشن برای تعادل طبیعی کانال',
   chips:['ویو تلگرام','ری‌اکشن تلگرام','تبلیغات تلگرام'],
   actionLink:{label:'باز کردن ممبر تلگرام',svc:'members'}
  },
  reactions:{
   title:'ری‌اکشن تلگرام',
   text:'ری‌اکشن‌های پست در 3 نوع فعال هستند:\n• عادی (افزایش تعامل پایه پست‌ها)\n• پرمیوم (اعتبار بالاتر روی پست‌های مهم)\n• استارزی (تقویت ویژه و جلب توجه فوری در کانال)',
   chips:['ویو تلگرام','استارز تلگرام','بوست تضمینی کانال'],
   actionLink:{label:'باز کردن ری‌اکشن تلگرام',svc:'reactions'}
  },
  views:{
   title:'ویو تلگرام',
   text:'افزایش بازدید پست‌های تلگرام باعث می‌شود کانال شما فعال‌تر و حرفه‌ای‌تر دیده شود و نرخ تبدیل تبلیغاتتان بالاتر برود.\n• قابل ترکیب با ری‌اکشن و ممبر برای نتیجه کاملاً طبیعی',
   chips:['ری‌اکشن تلگرام','ممبر تلگرام','تبلیغات تلگرام'],
   actionLink:{label:'باز کردن ویو تلگرام',svc:'views'}
  },
  crypto:{
   title:'خرید رمز ارز (TON و رمزارز)',
   text:'خرید سریع و مطمئن ارزهای دیجیتال به‌ویژه TON برای پرداخت‌ها، خرید NFTهای Fragment و استفاده در اکوسیستم تلگرام مستقیم از داخل فروشگاه انجام می‌شود.',
   chips:['خرید NFT','کیف پول من','ضمانت تحویل'],
   actionLink:{label:'باز کردن خرید رمز ارز',svc:'crypto'}
  },
  numbers:{
   title:'خرید شماره مجازی',
   text:'شماره‌های مجازی ثبت‌شده و آماده فروشگاه برای ثبت‌نام و فعال‌سازی سرویس‌های مختلف با تحویل شفاف و پشتیبانی آنلاین در دسترس هستند.',
   chips:['خرید کانفیگ VPN','پرمیوم تلگرام','پشتیبانی'],
   actionLink:{label:'باز کردن شماره مجازی',svc:'numbers'}
  },
  configs:{
   title:'خرید کانفیگ و VPN',
   text:'پلن‌های فعال کانفیگ و VPN (شامل V2Ray و WireGuard و سرویس‌های ثبت‌شده فروشگاه) برای اتصال پایدار، سریع و مطمئن قابل سفارش هستند.',
   chips:['شماره مجازی','اشتراک هوش مصنوعی','کیف پول من'],
   actionLink:{label:'باز کردن کانفیگ‌ها',svc:'configs'}
  },
  social:{
   title:'خدمات شبکه‌های اجتماعی',
   text:'علاوه بر تلگرام، خدمات تخصصی شبکه‌های اجتماعی (اینستاگرام، تیک‌تاک، فیسبوک و یوتیوب) برای افزایش تعامل و رشد برندتان داخل فروشگاه فعال است.',
   chips:['خدمات یوتیوب','تبلیغات تلگرام','همه سرویس‌ها'],
   actionLink:{label:'باز کردن خدمات سوشال',svc:'social'}
  },
  youtube:{
   title:'خدمات یوتیوب',
   text:'خدمات شفاف و مجاز یوتیوب شامل ویو، سابسکرایب، لایک، کامنت، شورتس و پروموشن برای رشد حرفه‌ای کانال و ویدئوهای شما ارائه می‌شود.',
   chips:['خدمات سوشال','تبلیغات تلگرام','پشتیبانی'],
   actionLink:{label:'باز کردن خدمات یوتیوب',svc:'youtube'}
  },
  ai_subscriptions:{
   title:'اشتراک‌های هوش مصنوعی',
   text:'دسترسی به قدرتمندترین هوش مصنوعی‌های جهان در بسته‌های 1، 4 و 8 نفره:\n• ChatGPT (OpenAI)\n• Gemini (Google)\n• Claude (Anthropic)\n• Grok (xAI)',
   chips:['خرید کانفیگ VPN','کیف پول من','ضمانت تحویل'],
   actionLink:{label:'مشاهده اشتراک‌های AI',svc:'ai_subscriptions'}
  },
  wallet:{
   title:'کیف پول نکست‌فای',
   text:'با کیف پول داخلی نکست‌فای می‌توانید موجودی خود را شارژ کنید، خریدهای بعدی را آنی و بدون معطلی پرداخت کنید، انتقال موجودی انجام دهید و تاریخچه کامل تراکنش‌ها را ببینید.',
   chips:['شارژ کیف پول','پیگیری سفارش','دعوت و کسب درآمد'],
   actionLink:{label:'باز کردن کیف پول',page:'wallet'}
  },
  earnings:{
   title:'دعوت از دوستان و کسب درآمد',
   text:'لینک اختصاصی دعوتتان را با دوستان یا در کانال خود به اشتراک بگذارید و از خریدهای انجام‌شده از طریق لینک شما، کمیسیون و درآمد واقعی دریافت کنید.',
   chips:['مأموریت‌ها و جوایز','کیف پول من','همه سرویس‌ها'],
   actionLink:{label:'رفتن به بخش دعوت',page:'earnings'}
  },
  missions:{
   title:'مأموریت‌ها و باشگاه مشتریان',
   text:'با تکمیل مأموریت‌های ساده داخل مینی‌اپ و ثبت سفارش‌ها، امتیاز، پاداش و مزایای ویژه باشگاه مشتریان نکست‌فای را دریافت می‌کنید.',
   chips:['دعوت و کسب درآمد','کیف پول من','همه سرویس‌ها'],
   actionLink:{label:'مشاهده مأموریت‌ها',page:'missions'}
  }
 };

 const CoreIntelligenceEngine={
  respond(rawText,mem){
   const p=IntentUnderstanding.parse(rawText);
   if(p.budget) mem.budget=p.budget;
   if(p.service) mem.preferredService=p.service;

   if(p.wantsAllServices){
    return {
     text:'تمام سرویس‌های فعال NEXFAI در یک نگاه:\n• تلگرام: پرمیوم (3، 6، 12 ماهه)، استارز، 11 گیفت رسمی + خرید و اجاره NFT، بوست (تضمینی و اقتصادی)، ممبر، ری‌اکشن، ویو و تبلیغات\n• ویژه: رمز ارز (TON)، شماره مجازی، کانفیگ/VPN، خدمات یوتیوب و سوشال، اشتراک‌های هوش مصنوعی (ChatGPT، Gemini، Claude، Grok)\n• امکانات حساب: کیف پول، دعوت و کسب درآمد، مأموریت‌ها و ضمانت قطعی تحویل 24 ساعته',
     chips:['تبلیغات تلگرام','قیمت پرمیوم 6 ماهه','500 استارز می‌خوام','بوست تضمینی کانال'],
     actionLink:{label:'رفتن به فروشگاه',page:'store'},
     products:[]
    };
   }

   /* === V3 SMART OFFLINE CONVERSATIONAL AI BRAIN (ZERO API) === */
   const _pick=(arr,key)=>{
    const idxKey='_nxf_pick_'+key;
    const prev=Number(mem[idxKey]??-1);
    const next=(prev+1)%arr.length;
    mem[idxKey]=next;
    return arr[next];
   };
   const _hasProductIntent=!!(p.service||p.wantsAllServices||p.wantsHowTo||p.wantsCompare||p.wantsGuaranteeInfo||p.wantsPaymentInfo||p.wantsOrders||p.wantsCart||p.wantsFavorites||p.wantsSettings||p.wantsNotifications||p.wantsChannelAdvice||/قیمت|چند|چقدر|تومان|استارز|پرمیوم|گیفت|بوست|ممبر|ویو|تبلیغات|nft|شماره مجازی|کانفیگ|کیف پول/i.test(p.raw||''));

   // General freeform calculator disabled: assistant stays strictly within NEXFAI bot scope.

   // Frustrated / playful correction — respond warmly, own the mistake, stay chill!
   if(p.wantsRudeOrFrust&&!p.service){
    return {
     text:'متأسفم اگر پاسخ قبلی کمکی نکرد. من فقط در محدوده خدمات ربات NEXFAI (قیمت‌ها، سفارش‌ها، کیف پول و پشتیبانی) پاسخگو هستم؛ نام سرویس مورد نظرتان را بنویسید یا به پشتیبانی پیام دهید.',
     chips:['همه سرویس‌ها','پیگیری سفارش','پشتیبانی'],
     actionLink:{label:'باز کردن پشتیبانی',page:'support'},
     products:[]
    };
   }

   // Pure "How are you?" (NEVER triggers purchase tutorial!)
   if(p.wantsHowAreYou&&!_hasProductIntent){
    mem.lastTopic='greeting';
    return {
     text:'ممنون، آماده کمک درباره خدمات ربات NEXFAI هستم. برای استعلام قیمت، خرید، پیگیری سفارش یا پشتیبانی، نام بخش مورد نظرتان را بنویسید.',
     chips:['همه سرویس‌ها','قیمت پرمیوم 6 ماهه','500 استارز چنده؟','پیگیری سفارش'],
     products:[]
    };
   }

   // Pure Greeting (short, warm, human)
   if(p.wantsGreetingOnly&&!_hasProductIntent){
    mem.lastTopic='greeting';
    const hr=new Date().getHours();
    const tod=hr<12?'صبح بخیر!':(hr<17?'روزت بخیر!':'وقتت بخیر!');
    return {
     text:_pick([
      `سلام! ${tod} خوش اومدی 😊 چطور می‌تونم کمکت کنم؟`,
      'سلام و درود! خیلی خوشحالم اینجایی. دنبال چیز خاصی هستی یا می‌خوای از قیمت‌ها باخبر بشی؟',
      'سلام رفیق! آماده‌ام — چه کاری می‌تونم برات انجام بدم؟'
     ],'hello'),
     chips:['همه سرویس‌ها','قیمت پرمیوم 6 ماهه','گیفت تلگرام','بوست تضمینی'],
     products:[]
    };
   }

   // Identity & capabilities
   if(p.wantsIdentity&&!p.service){
    return {
     text:'من دستیار اختصاصی ربات NEXFAI هستم و فقط در محدوده همین ربات پاسخگو هستم:\n• قیمت لحظه‌ای پرمیوم، استارز، گیفت، NFT و بوست\n• راهنمای خرید، پیگیری سفارش‌ها، کیف پول و امنیت\n• اتصال سریع به بخش پشتیبانی\nبه سوالات آزاد یا خارج از خدمات ربات پاسخ نمی‌دهم.',
     chips:['همه سرویس‌ها','قیمت 500 استارز','بوست تضمینی','پشتیبانی'],
     products:[]
    };
   }

   // Bored / laughing / casual mood
   if(p.wantsBoredOrLaugh&&!_hasProductIntent){
    return {
     text:'من فقط درباره خدمات و امکانات ربات NEXFAI پاسخگو هستم. اگر درباره قیمت‌ها، سفارش‌ها یا سرویس خاصی سوالی دارید بفرمایید.',
     chips:['همه سرویس‌ها','گیفت تدی چنده؟','پشتیبانی'],
     products:[]
    };
   }

   // Short Yes / No context-aware follow-ups
   if(p.wantsYes&&!_hasProductIntent){
    if(mem.lastTopic==='greeting'||mem.lastTopic==='smalltalk'){
     return {text:'عالی! بگو از کدوم سرویس شروع کنیم: پرمیوم، استارز، گیفت و NFT یا بوست تلگرام؟',chips:['پرمیوم تلگرام','استارز تلگرام','گیفت تلگرام','بوست تلگرام'],products:[]};
    }
    return {text:'حله! بفرما ادامه بدیم — چه عددی یا چه سرویسی مدنظرته؟',chips:['همه سرویس‌ها','قیمت پرمیوم 6 ماهه'],products:[]};
   }
   if(p.wantsNo&&!_hasProductIntent){
    return {text:'هیچ مشکلی نیست! هر وقت لازم شد همین‌جا هستم.',chips:['همه سرویس‌ها'],products:[]};
   }

   // Goodbye
   if(p.wantsBye&&!_hasProductIntent){
    return {
     text:_pick([
      'خداحافظ! روز خوبی داشته باشی، هر وقت برگشتی همین‌جا هستم 😊',
      'به امید دیدار! مراقب خودت باش.',
      'فعلاً خداحافظ رفیق، موفق باشی!'
     ],'bye'),
     chips:[],
     products:[]
    };
   }

   // Direct "1 star price" quick lookup
   if(/هر\s*استارز|یک\s*استارز|1\s*استارز/.test(toEnDigits(p.raw||''))&&/چند|قیمت|چقدر/.test(p.raw||'')){
    const u=(typeof r100StarsUnitPrice==='function'?r100StarsUnitPrice(window.state?.bootstrap?.products||[]):0)||1850;
    return {
     text:toEnDigits(`قیمت هر 1 استارز تلگرام در حال حاضر ${fmtNum(u)} تومان است (حداقل سفارش 50 استارز = ${fmtNum(u*50)} تومان).`),
     chips:['50 استارز','500 استارز','1000 استارز'],
     actionLink:{label:'باز کردن استارز تلگرام',svc:'stars'},
     products:[]
    };
   }
   
   if(p.wantsGuaranteeInfo){
    return {
     text:'امنیت و ضمانت در NEXFAI:\n• هیچ نیازی به پسورد یا کد ورود تلگرام شما نیست (فقط @username یا لینک).\n• کلیه سفارش‌ها مشمول ضمانت قطعی تحویل هستند؛ در صورت عدم انجام تعهد و تحویل سفارش، کل مبلغ پرداختی حداکثر ظرف 24 ساعت به‌صورت کامل و بدون کسر هزینه مسترد خواهد شد.',
     chips:['روش‌های پرداخت','قیمت پرمیوم 6 ماهه','پشتیبانی'],
     actionLink:{label:'مشاهده بخش امنیت',page:'security'},
     products:[]
    };
   }

   if(p.wantsPaymentInfo){
    return {
     text:'روش‌های پرداخت فعال در NEXFAI:\n• کیف پول نکست‌فای (تسویه آنی و سریع)\n• کارت به کارت بانکی (ریالی)\n• رمزارز TON (مناسب خریدهای بین‌المللی و NFT)\n• درگاه پرداخت آنلاین (به‌زودی)',
     chips:['کیف پول من','ضمانت تحویل','همه سرویس‌ها'],
     actionLink:{label:'باز کردن کیف پول',page:'wallet'},
     products:[]
    };
   }

   if(p.wantsHowTo){
    return {
     text:'خرید از NEXFAI در 3 قدم ساده انجام می‌شود:\n1) سرویس مورد نظرتان را انتخاب کنید (یا همین‌جا اسمش را بنویسید)\n2) تعداد، مدت و آیدی/لینک مقصد را وارد کنید\n3) با کیف پول، کارت به کارت یا TON پرداخت کنید تا سفارش با ضمانت تحویل 24 ساعته اجرا شود.',
     chips:['همه سرویس‌ها','قیمت پرمیوم 6 ماهه','500 استارز می‌خوام'],
     actionLink:{label:'شروع از فروشگاه',page:'store'},
     products:[]
    };
   }

   if(p.wantsCart){
    return {
     text:'تمام مواردی که با دکمه «افزودن به سبد خرید» انتخاب کرده‌اید در سبد خرید نگه‌داری می‌شوند تا یکجا تسویه کنید.',
     chips:['همه سرویس‌ها','روش‌های پرداخت'],
     actionLink:{label:'باز کردن سبد خرید',page:'cart'},
     products:[]
    };
   }
   if(p.wantsFavorites){
    return {
     text:'محصولاتی که نشان کرده‌اید در بخش علاقه‌مندی‌ها ذخیره هستند تا هر زمان خواستید سریع‌تر سفارش دهید.',
     chips:['همه سرویس‌ها','سبد خرید'],
     actionLink:{label:'باز کردن علاقه‌مندی‌ها',page:'favorites'},
     products:[]
    };
   }
   if(p.wantsNotifications){
    return {
     text:'آخرین وضعیت سفارش‌ها، پیام‌های پشتیبانی و اطلاعیه‌های مهم در بخش اعلان‌ها نمایش داده می‌شوند.',
     chips:['پیگیری سفارش','پشتیبانی'],
     actionLink:{label:'باز کردن اعلان‌ها',page:'notifications'},
     products:[]
    };
   }
   if(p.wantsSettings){
    return {
     text:'از بخش تنظیمات حساب می‌توانید اطلاعات پروفایل، تنظیمات امنیتی و ترجیحات کاربری خود را مدیریت کنید.',
     chips:['امنیت و ضمانت','کیف پول من'],
     actionLink:{label:'باز کردن تنظیمات',page:'settings'},
     products:[]
    };
   }

   if(p.wantsChannelAdvice && !p.wantsCheap && !p.wantsGuaranteed && p.service!=='boost'){
    mem.pendingQuestion='channel_goal';
    return {
     text:'برای رشد سریع و هوشمند کانال، بهترین ترکیب بستگی به هدفتان دارد. الان کدام برایتان اولویت دارد؟',
     chips:['بوست تضمینی کانال','تبلیغات تلگرام','ممبر و ویو و ری‌اکشن'],
     products:[]
    };
   }

   if(p.wantsCompare){
    const cmp=SalesConversionEngine.compareTopic(p.text);
    if(cmp) return cmp;
   }

   if(/پکیج|بسته ترکیبی|باندل|پیشنهاد کامل|بسته کامل/.test(p.text)){
    const goal=/کانال|بوست|رشد/.test(p.text)?'channel_growth':'personal_premium';
    const bdl=SmartBundleEngine.buildForGoal(goal);
    if(bdl){
     return {
      text:toEnDigits(bdl.title+': '+bdl.reason+'.\nمجموع واقعی اقلام: '+fmtNum(bdl.totalPrice)+' تومان.'),
      products:bdl.items.slice(0,3),
      chips:['مقایسه پلن‌های پرمیوم','ارتباط با پشتیبانی']
     };
    }
   }

   if(p.wantsRenewal){
    return RenewalEngine.check();
   }
   if(p.wantsOrders){
    const res=SupportEngine.checkOrders();
    return {text:toEnDigits(res.text),chips:res.chips,actionLink:{label:'مشاهده سفارش‌ها',page:'orders'},products:[]};
   }
   if(p.wantsPersonalOrOffTopic){
    return {
     text:'این موضوع خارج از محدوده ربات NEXFAI است. من فقط درباره خدمات، قیمت‌ها، سفارش‌ها، کیف پول و پشتیبانی همین ربات پاسخ می‌دهم.',
     chips:['همه سرویس‌ها','پرمیوم تلگرام','استارز و گیفت','پیگیری سفارش'],
     actionLink:{label:'مشاهده همه سرویس‌ها',page:'store'},
     products:[]
    };
   }
   if(p.wantsSupport){
    return {
     text:'برای بررسی دقیق‌تر مشکل، تأخیر تحویل یا ارسال تیکت مستقیم به پشتیبان انسانی، همین الان وارد بخش پشتیبانی شوید.',
     chips:['پیگیری سفارش','ضمانت تحویل'],
     actionLink:{label:'باز کردن پشتیبانی',page:'support'},
     products:[]
    };
   }

   if(p.service==='gifts_nft_rent'){
    return {
     text:'در بخش «اجاره NFT» می‌توانید گیفت‌های کمیاب Fragment را برای 1، 3، 7، 14 یا 30 روز روی پروفایل خود اجاره کنید بدون اینکه نیاز به خرید کامل باشد. مالکیت اصلی روی قرارداد امن حفظ می‌شود.',
     chips:['خرید NFT','گیفت استارزی','ضمانت تحویل'],
     actionLink:{label:'باز کردن اجاره NFT',svc:'gifts',tab:'rent'},
     products:[]
    };
   }
   if(p.service==='gifts_nft'){
    return {
     text:'در بخش «گیفت‌های NFT» هم خرید مستقیم با لینک Fragment/Getgems/Tonnel و هم اجاره موقت 1 تا 30 روزه فعال است. کلکسیون‌های محبوب مثل Plush Pepes، Durov\'s Caps، Heart Lockets و Scared Cats با نرخ لحظه‌ای بازار TON پشتیبانی می‌شوند.',
     chips:['اجاره NFT','گیفت استارزی','خرید رمز ارز TON'],
     actionLink:{label:'باز کردن خرید NFT',svc:'gifts',tab:'nft'},
     products:[]
    };
   }

   // Direct Rich Knowledge Base for ALL other services & pages (zero dead-ends!)
   if(p.service && NXF_AI_KB[p.service]){
    const kb=NXF_AI_KB[p.service];
    return {
     text:kb.text,
     chips:kb.chips,
     actionLink:kb.actionLink,
     products:[]
    };
   }

   // Core catalog-backed services (premium, stars, gifts, boost)
   if(p.service){
    const prods=RecommendationEngine.search(p);
    if(prods.length){
     const target=p.username||(p.hasSelf?StoreKnowledgeEngine.getSelfUsername():null);
     const svcLabel={premium:'تلگرام پرمیوم',stars:'استارز تلگرام',gifts:'گیفت تلگرام',boost:'بوست تلگرام'}[p.service]||'محصول';
     let reply='مناسب‌ترین گزینه‌های '+svcLabel+' بر اساس اطلاعات فعلی فروشگاه:';
     if(p.service==='stars'&&prods.length===1){
      reply=fmtNum(prods[0].qty)+' استارز تلگرام با نرخ لحظه‌ای '+fmtNum(StoreKnowledgeEngine.getStarUnitPrice())+' تومان محاسبه شد'+(target?' (گیرنده: '+target+')':'')+':';
     }else if(p.service==='boost'){
      reply='پیشنهادهای بوست تلگرام'+(p.wantsGuaranteed?' (طرح تضمینی با جبران ریزش: 1 تا 90 روز)':p.wantsCheap?' (طرح اقتصادی بدون جبران ریزش: 1، 7 و 30 روز)':' (تضمینی و اقتصادی · تعداد 1 تا 20,000)')+':';
     }else if(p.service==='gifts'){
      reply='هر 11 گیفت استارزی رسمی تلگرام (از 15 تا 100 استارز) به‌همراه خرید و اجاره NFT آماده سفارش هستند:';
     }
     const nextChips=[];
     if(p.service==='premium') nextChips.push('مقایسه 3 و 6 ماهه','ضمانت تحویل');
     if(p.service==='stars') nextChips.push('گیفت تدی','بوست تضمینی کانال');
     if(p.service==='gifts') nextChips.push('خرید NFT','اجاره NFT');
     if(p.service==='boost') nextChips.push(p.wantsCheap?'طرح تضمینی را نشان بده':'طرح اقتصادی را نشان بده','تبلیغات تلگرام');
     nextChips.push('پیگیری سفارش');
     AnalyticsEngine.track('suggestion_shown',{service:p.service,count:prods.length});
     return {
      text:toEnDigits(reply),
      products:prods.slice(0,3),
      chips:nextChips.slice(0,3),
      actionLink:{label:'ورود به صفحه '+svcLabel,svc:p.service},
      target
     };
    }
    return {
     text:'همین الان وارد صفحه مربوط به این سرویس شوید تا همه گزینه‌ها و نرخ‌های لحظه‌ای را ببینید و سریع سفارش دهید.',
     chips:['همه سرویس‌ها','پشتیبانی'],
     actionLink:{label:'باز کردن بخش مربوطه',svc:p.service},
     products:[]
    };
   }

   if(p.wantsThanks){
    return {
     text:'خوشحالم کمک کردم! هر زمان برای خرید، استعلام قیمت یا پیگیری سفارش سوالی داشتید، همین‌جا هستم.',
     chips:['همه سرویس‌ها','پیگیری سفارش','پشتیبانی'],
     products:[]
    };
   }

   if(p.wantsHello){
    return {
     text:'سلام! خوش اومدی 😊 چطور می‌تونم کمکت کنم؟',
     chips:['همه سرویس‌ها','قیمت پرمیوم 6 ماهه','500 استارز می‌خوام','تبلیغات تلگرام'],
     products:[]
    };
   }

   // Strictly scoped NEXFAI bot concierge fallback
   return {
    text:'من فقط در محدوده خدمات و بخش‌های ربات NEXFAI پاسخ می‌دهم و به سوالات آزاد یا نامرتبط پاسخ نمی‌دهم. لطفاً نام سرویس یا بخش مورد نظرتان را انتخاب کنید یا بنویسید (مثل «پرمیوم 6 ماهه»، «گیفت تدی»، «بوست تضمینی»، «کیف پول» یا «پیگیری سفارش»):',
    chips:['همه سرویس‌ها','قیمت پرمیوم 6 ماهه','بوست تضمینی کانال','خرید NFT','پیگیری سفارش','پشتیبانی'],
    actionLink:{label:'مشاهده همه سرویس‌ها',page:'store'},
    products:[]
   };
  }
 };

 // 8. UI Presentation Engine (Minimal luxury ivory/white + royal purple + champagne gold)
 const UI={
  root:null,
  backdrop:null,
  isOpen:false,
  mem:null,
  pendingOrder:null,

  ensureDom(){
   if(this.root) return;
   const bd=document.createElement('div');
   bd.id='nxf-ai-bd';
   bd.className='nxf-ai-bd';
   bd.addEventListener('click',()=>this.close());

   const sh=document.createElement('section');
   sh.id='nxf-ai-sheet';
   sh.className='nxf-ai-sheet';
   sh.setAttribute('role','dialog');
   sh.setAttribute('aria-modal','true');
   sh.setAttribute('aria-label','دستیار هوشمند NEXFAI');
   sh.setAttribute('dir','rtl');

   sh.innerHTML=`
    <header class="nxf-ai-head">
     <div class="nxf-ai-brand">
      <span class="nxf-ai-logo" aria-hidden="true">✦</span>
      <div>
       <h2>دستیار هوشمند NEXFAI</h2>
       <small><i class="nxf-ai-dot"></i> آماده پاسخ‌گویی</small>
      </div>
     </div>
     <div class="nxf-ai-head-acts">
      <button type="button" class="nxf-ai-icon-btn" data-ai-act="go-orders" title="سفارش‌ها" aria-label="سفارش‌ها">
       <svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/></svg>
      </button>
      <button type="button" class="nxf-ai-icon-btn" data-ai-act="go-support" title="پشتیبانی" aria-label="پشتیبانی">
       <svg viewBox="0 0 24 24"><path d="M4 13a8 8 0 0 1 16 0v3a2 2 0 0 1-2 2h-1a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3M4 13v3a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H4"/></svg>
      </button>
      <button type="button" class="nxf-ai-icon-btn is-close" data-ai-act="close" title="بستن" aria-label="بستن">×</button>
     </div>
    </header>
    <div class="nxf-ai-body" id="nxf-ai-body"></div>
    <footer class="nxf-ai-foot">
     <form class="nxf-ai-form" id="nxf-ai-form">
      <input id="nxf-ai-input" type="text" placeholder="پیام خود را بنویسید..." autocomplete="off" enterkeyhint="send">
      <button type="submit" class="nxf-ai-send" aria-label="ارسال">
       <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      </button>
     </form>
    </footer>
   `;

   document.body.appendChild(bd);
   document.body.appendChild(sh);
   this.backdrop=bd;
   this.root=sh;

   sh.addEventListener('click',(e)=>this.onClick(e));
   sh.querySelector('#nxf-ai-form').addEventListener('submit',(e)=>{
    e.preventDefault();
    const inp=sh.querySelector('#nxf-ai-input');
    const txt=String(inp.value||'').trim();
    if(!txt) return;
    inp.value='';
    this.sendUserMessage(txt);
   });
  },

  open(){
   this.ensureDom();
   this.mem=CustomerMemoryEngine.load();
   this.render();
   this.backdrop.classList.add('is-open');
   this.root.classList.add('is-open');
   this.isOpen=true;
   AnalyticsEngine.track('conversation_started',{returning:this.mem.messages.length>0});
   setTimeout(()=>{
    const b=this.root.querySelector('#nxf-ai-body');
    if(b) b.scrollTop=b.scrollHeight;
   },60);
  },

  close(){
   if(!this.root) return;
   this.backdrop.classList.remove('is-open');
   this.root.classList.remove('is-open');
   this.isOpen=false;
  },

  sendUserMessage(text){
   if(!this.mem) this.mem=CustomerMemoryEngine.load();
   this.mem.messages.push({role:'user',text:toEnDigits(text)});
   CustomerMemoryEngine.save(this.mem);
   this.render(true);

   setTimeout(()=>{
    const res=CoreIntelligenceEngine.respond(text,this.mem);
    this.mem.messages.push({
     role:'bot',
     text:res.text,
     products:res.products||[],
     chips:res.chips||[],
     actionLink:res.actionLink||null,
     target:res.target||null
    });
    CustomerMemoryEngine.save(this.mem);
    this.render(false);
   },260);
  },

  navigateToPage(page,svc,tab){
   this.close();
   try{
    if(svc&&window.state){
     window.state.page='store';
     window.state.selectedService=svc;
     if(tab) window.state.giftsTab=tab;
     if(typeof renderStore==='function') renderStore();
     return;
    }
    if(page&&window.state){
     window.state.page=page;
     if(typeof render==='function') render();
    }
   }catch(_){}
  },

  onClick(e){
   const btn=e.target.closest('[data-ai-act]');
   if(!btn) return;
   const act=btn.dataset.aiAct;
   if(act==='close'){ this.close(); return; }
   if(act==='go-orders'){ this.navigateToPage('orders'); return; }
   if(act==='go-support'){ this.navigateToPage('support'); return; }
   if(act==='chip'){ this.sendUserMessage(btn.dataset.text||''); return; }
   if(act==='open-link'){
    this.navigateToPage(btn.dataset.page||'',btn.dataset.svc||'',btn.dataset.tab||'');
    return;
   }
   if(act==='view-prod'){
    AnalyticsEngine.track('product_clicked',{id:btn.dataset.id,svc:btn.dataset.svc});
    this.navigateToPage('',btn.dataset.svc||'store','');
    return;
   }
   if(act==='buy-prod'){
    const pid=btn.dataset.id;
    const name=btn.dataset.name;
    const price=Number(btn.dataset.price||0);
    const svc=btn.dataset.svc;
    const tgt=btn.dataset.target||StoreKnowledgeEngine.getSelfUsername()||'حساب متصل به ربات';
    this.pendingOrder={id:pid,name,price,svc,target:tgt};
    this.render(false);
    return;
   }
   if(act==='cancel-order'){
    this.pendingOrder=null;
    this.render(false);
    return;
   }
   if(act==='confirm-order'){
    const po=this.pendingOrder;
    if(!po) return;
    AnalyticsEngine.track('order_confirmed',{id:po.id,price:po.price});
    this.pendingOrder=null;
    // Safely hand off to cart / checkout without any silent unverified charge
    try{
     if(typeof addCartItem==='function'){
      addCartItem({product_id:po.id,title:po.name,price:po.price,quantity:1,meta:{source:'ai_assistant',target:po.target}});
     }
    }catch(_){}
    this.mem.messages.push({
     role:'bot',
     text:'سفارش «'+po.name+'» به مبلغ '+fmtNum(po.price)+' تومان با گیرنده '+po.target+' برای تأیید و پرداخت به سبد خرید منتقل شد.',
     chips:['پیگیری سفارش']
    });
    CustomerMemoryEngine.save(this.mem);
    if(typeof showToast==='function') showToast('سفارش به سبد خرید اضافه شد');
    this.navigateToPage('cart');
   }
  },

  render(showTyping){
   const body=this.root.querySelector('#nxf-ai-body');
   if(!body) return;
   const msgs=(this.mem&&this.mem.messages)||[];

   if(!msgs.length){
    const starters=['برای کانالم چی پیشنهاد می‌دی؟','500 استارز می‌خوام','قیمت پرمیوم 6 ماهه','پیگیری سفارش'];
    body.innerHTML=`
     <div class="nxf-ai-welcome">
      <div class="nxf-ai-welcome-mark" aria-hidden="true">✦</div>
      <h3>چطور می‌توانم کمکتان کنم؟</h3>
      <p>مشاوره هوشمند خرید، استعلام قیمت لحظه‌ای و پیگیری سفارش‌های شما در یک گفت‌وگوی ساده.</p>
      <div class="nxf-ai-starters">
       ${starters.map(s=>`<button type="button" class="nxf-ai-chip" data-ai-act="chip" data-text="${esc(s)}">${esc(s)}</button>`).join('')}
      </div>
     </div>
    `;
    return;
   }

   let html=msgs.map(m=>{
    if(m.role==='user'){
     return `<div class="nxf-ai-row is-user"><div class="nxf-ai-bubble is-user">${esc(m.text)}</div></div>`;
    }
    const prodsHtml=(m.products&&m.products.length)?`
     <div class="nxf-ai-prods">
      ${m.products.map(pr=>`
       <article class="nxf-ai-prod">
        <img src="${assetUrl(pr.icon)}" alt="${esc(pr.name)}" loading="lazy">
        <div class="nxf-ai-prod-info">
         <strong>${esc(pr.name)}</strong>
         <small>${esc(pr.sub)}</small>
         <div class="nxf-ai-prod-meta">
          <b>${fmtNum(pr.price)} تومان</b>
          <span class="nxf-ai-stock">${esc(pr.stock||'موجود')}</span>
         </div>
        </div>
        <div class="nxf-ai-prod-btns">
         <button type="button" class="nxf-ai-pbtn" data-ai-act="view-prod" data-id="${esc(pr.id)}" data-svc="${esc(pr.svc)}">مشاهده</button>
         <button type="button" class="nxf-ai-pbtn is-buy" data-ai-act="buy-prod" data-id="${esc(pr.id)}" data-svc="${esc(pr.svc)}" data-name="${esc(pr.name)}" data-price="${pr.price}" data-target="${esc(m.target||'')}">خرید</button>
        </div>
       </article>
      `).join('')}
     </div>
    `:'';
    const actLinkHtml=m.actionLink?`<button type="button" class="nxf-ai-link-btn" data-ai-act="open-link" data-page="${esc(m.actionLink.page||'')}" data-svc="${esc(m.actionLink.svc||'')}" data-tab="${esc(m.actionLink.tab||'')}">${esc(m.actionLink.label)} ←</button>`:'';
    const chipsHtml=(m.chips&&m.chips.length)?`<div class="nxf-ai-chips">${m.chips.map(c=>`<button type="button" class="nxf-ai-chip" data-ai-act="chip" data-text="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:'';
    return `<div class="nxf-ai-row is-bot">
     <div class="nxf-ai-bubble is-bot">${esc(m.text).replace(/\n/g,'<br>')}</div>
     ${prodsHtml}
     ${actLinkHtml}
     ${chipsHtml}
    </div>`;
   }).join('');

   if(this.pendingOrder){
    const po=this.pendingOrder;
    html+=`
     <div class="nxf-ai-confirm">
      <div class="nxf-ai-confirm-head">خلاصه و تأیید سفارش</div>
      <div class="nxf-ai-confirm-row"><span>محصول</span><strong>${esc(po.name)}</strong></div>
      <div class="nxf-ai-confirm-row"><span>گیرنده</span><strong dir="ltr">${esc(po.target)}</strong></div>
      <div class="nxf-ai-confirm-row is-tot"><span>مبلغ قابل پرداخت</span><strong>${fmtNum(po.price)} تومان</strong></div>
      <div class="nxf-ai-confirm-btns">
       <button type="button" class="nxf-ai-cbtn is-ok" data-ai-act="confirm-order">تأیید و انتقال به پرداخت</button>
       <button type="button" class="nxf-ai-cbtn" data-ai-act="cancel-order">انصراف</button>
      </div>
     </div>
    `;
   }

   if(showTyping){
    html+=`<div class="nxf-ai-row is-bot"><div class="nxf-ai-typing"><i></i><i></i><i></i></div></div>`;
   }

   body.innerHTML=html;
   body.scrollTop=body.scrollHeight;
  }
 };

 window.NXFAI_AI={
  open:()=>UI.open(),
  close:()=>UI.close(),
  analytics:AnalyticsEngine,
  memory:CustomerMemoryEngine,
  knowledge:StoreKnowledgeEngine,
  intent:IntentUnderstanding,
  recommend:RecommendationEngine,
  support:SupportEngine,
  bundle:SmartBundleEngine,
  conversion:SalesConversionEngine,
  orders:OrderExecutionEngine,
  renewal:RenewalEngine,
  lifecycle:CustomerLifecycleEngine,
  version:'2.0'
 };

 // Cleanly intercept clicks on existing floating assistant button (#nxf-mascot-fab)
 document.addEventListener('click',function(e){
  const fab=e.target&&e.target.closest&&e.target.closest('#nxf-mascot-fab');
  if(!fab) return;
  if(fab.classList.contains('is-dragging')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  UI.open();
 },true);
})();
/* === NEXFAI INTELLIGENT SALES ASSISTANT V2 END === */


/* === NXF ZERO-DELAY ACCOUNT & EARNINGS CACHE SAVER (V39 DEBOUNCED) === */
(function(){
  try {
    let saveTimer = null;
    let lastHash = 0;
    const quickHash = (s) => {
      let h = 2166136261;
      for (let i = 0; i < s.length; i += 3) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return (h >>> 0) + ':' + s.length;
    };
    const saveSnapshot = () => {
      saveTimer = null;
      if (document.hidden) return;
      try {
        const v = document.getElementById('view');
        if (!v) return;
        if (!v.querySelector('.nxf-ref-page, .nxf-ref-friend, .nxf-ref-hero')) return;
        const html = v.innerHTML || '';
        if (!html || html.includes('در حال دریافت')) return;
        const h = quickHash(html);
        if (h === lastHash) return;
        lastHash = h;
        localStorage.setItem('nxf_swr_v1_earnings_html', html);
      } catch(_e){}
    };
    const obs = new MutationObserver(() => {
      if (saveTimer) return;
      saveTimer = setTimeout(saveSnapshot, 350);
    });
    const startObs = (tries) => {
      const v = document.getElementById('view');
      if (v) obs.observe(v, { childList: true });
      else if ((tries || 0) < 25) setTimeout(() => startObs((tries || 0) + 1), 200);
    };
    startObs(0);
  } catch(_e){}
})();
