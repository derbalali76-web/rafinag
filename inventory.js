/* ═══════════ INVENTORY ═══════════ */
function addBar(type,w,k,desc,src){
    const bar={id:uid(),w,k:k||(type==='24'?1000:730),desc:desc||(type==='24'?'سبيكة':'قطعة'),dt:new Date().toLocaleDateString('fr-FR'),src:src||'يدوي',_ts:Date.now()};
    if(type==='24')g24.push(bar);else g730.push(bar);
    /* لا تستدع syncBal() هنا — تُستدعى هذه الدالة من _applyEvt أثناء _reproject،
       وsyncBal() تُنفَّذ مرة واحدة في نهاية _reproject بعد اكتمال كل الأحداث */
}
function removeFromInventory(type,weight){
    const bars=type==='24'?g24:g730;
    let rem=weight;
    for(let i=bars.length-1;i>=0&&rem>0.001;i--){
        if(bars[i].w<=rem+0.001){rem-=bars[i].w;bars.splice(i,1)}
        else{bars[i].w-=rem;rem=0}
    }
    /* لا تستدع syncBal() هنا — راجع التعليق في addBar */
}
window.openInventory=(type)=>{
    window._invSearchW='';
    if(window._invSel)window._invSel.clear();
    invType=type;
    document.getElementById('invModalTitle').textContent=type==='24'?'💎 مخزون سبائك الذهب (24)':'👑 مخزون ذهب 730';
    document.getElementById('invModal').classList.add('active');
    renderInvModal();
};
function renderInvModal(){
    let bars=invType==='24'?g24:g730;
    const tw=bars.reduce((s,b)=>s+(b.w||0),0);
    /* إعادة بناء شريط المعلومات صراحةً حسب النوع — يُصلح التلوث بين 24 و730 */
    try{
        const _box=document.querySelector('#invModal .infobox')||document.getElementById('invCount')?.closest('.infobox');
        if(_box){
            if(invType==='24'){
                _box.innerHTML='الرصيد الإجمالي: <strong id="invTotalW">0 g</strong>';
            }else{
                _box.innerHTML='عدد القطع: <strong id="invCount">'+bars.length+'</strong> | الوزن: <strong id="invTotalW">0 g</strong>';
            }
        }
    }catch(e){}
    { const _c=document.getElementById('invCount'); if(_c)_c.textContent=bars.length; }
    /* مخزون 730: الوزن المعروض = مكافئ 730 (Σ وزن×عيار÷730) لا الخام */
    if(invType==='730'){
        const eq730=bars.reduce((s,b)=>s+(b.w||0)*((b.k||730)/730),0);
        document.getElementById('invTotalW').textContent=fmt(eq730,2)+' غ (مكافئ 730)';
    }else{
        document.getElementById('invTotalW').textContent=fmt(tw,2)+' g';
    }
    const c=document.getElementById('invBarsList');
    if(!bars.length){c.innerHTML='<div style="text-align:center;padding:2rem;color:var(--t3)"><i class="fas fa-inbox" style="font-size:2rem;display:block;margin-bottom:.5rem"></i>المخزون فارغ</div>';return}
    /* بحث بالوزن (730) */
    const q=(window._invSearchW||'').trim();
    if(invType==='730'&&q){
        const qn=parseFloat(q.replace(',','.'));
        bars=bars.filter(b=>{
            const ws=String(b.w), wf=fmt(b.w,2);
            if(ws.includes(q)||wf.includes(q))return true;
            return !isNaN(qn)&&Math.abs(b.w-qn)<0.01;
        });
    }
    /* مخزون 24: رقم واحد فقط (المجموع في الأعلى) + زر التصحيح — بلا تفاصيل سبائك */
    if(invType==='24'){
        c.innerHTML=`
        <div style="display:flex;justify-content:center;margin:.3rem 0 .2rem">
            <button onclick="invFixAdd()" title="إدخال تصحيحي: سبيكة تدخل المخزون دون المساس بأي زبون أو دين"
                style="border:1.5px dashed #d97706;border-radius:8px;background:rgba(217,119,6,.07);color:#d97706;padding:.5rem 1rem;font-size:.78rem;font-weight:800;font-family:Tajawal,sans-serif;cursor:pointer">🩹 تصحيح المخزون</button>
        </div>
        <div style="text-align:center;padding:1rem;color:var(--t3);font-size:.72rem;font-weight:700">💎 الرصيد الإجمالي معروض في الأعلى</div>`;
        return;
    }
    const _rows=_invRowsHtml(bars);
    /* البحث: حدّث الصفوف فقط — خانة البحث تبقى كما هي */
    if(window._invOnlyRows){ const r=document.getElementById('invBarsRows'); if(r){ r.innerHTML=_rows; return; } }
    c.innerHTML=''
      +(invType==='730'?`
        <input type="text" id="invSearchW" inputmode="decimal" placeholder="🔍 بحث بوزن السبيكة…" value="${(window._invSearchW||'').replace(/"/g,'')}"
            oninput="_invSearchInput(this.value)"
            style="width:100%;box-sizing:border-box;margin-bottom:.45rem;padding:.5rem .7rem;border-radius:9px;border:1.5px solid var(--border);background:var(--card2);color:var(--t);font-family:Tajawal,monospace;font-weight:800;font-size:.85rem;text-align:center">`:'')
      +(invType==='730'?`
        <div id="wsBulkBar" style="display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;padding:.45rem .6rem;border:1.5px dashed #0ea5e9;border-radius:10px;margin-bottom:.5rem;background:rgba(14,165,233,.05)">
            <label style="display:flex;align-items:center;gap:.35rem;font-size:.74rem;font-weight:800;color:#0ea5e9;cursor:pointer">
                <input type="checkbox" id="wsSelAll" onchange="wsToggleAll(this.checked)" style="width:16px;height:16px;accent-color:#0ea5e9"> تحديد الكل
            </label>
            <span id="wsSelCount" style="font-size:.7rem;color:var(--t3);font-weight:700;flex:1;text-align:center"></span>
            <button onclick="wsBulkXfer()" style="border:none;border-radius:8px;background:#0ea5e9;color:#fff;padding:.4rem .7rem;font-size:.72rem;font-weight:800;font-family:Tajawal,sans-serif;cursor:pointer">🔨 تحويل المحدد لورشة</button>
            <button onclick="sellBarsToInvoice([...(window._invSel||[])])" style="border:none;border-radius:8px;background:#16a34a;color:#fff;padding:.4rem .7rem;font-size:.72rem;font-weight:800;font-family:Tajawal,sans-serif;cursor:pointer">🛒 بيع المحدد</button>
            <button onclick="meltBars()" style="border:none;border-radius:8px;background:#b45309;color:#fff;padding:.4rem .7rem;font-size:.72rem;font-weight:800;font-family:Tajawal,sans-serif;cursor:pointer">🫗 تذويب المحدد</button>
            <button onclick="bulkToRaf()" style="border:none;border-radius:8px;background:#dc2626;color:#fff;padding:.4rem .7rem;font-size:.72rem;font-weight:800;font-family:Tajawal,sans-serif;cursor:pointer">🔥 رافيناج المحدد</button>
            <button onclick="lendBars()" style="border:none;border-radius:8px;background:#7c3aed;color:#fff;padding:.4rem .7rem;font-size:.72rem;font-weight:800;font-family:Tajawal,sans-serif;cursor:pointer">🤝 تسليف المحدد</button>
        </div>`:'')
      +'<div id="invBarsRows">'+_rows+'</div>';
}
/* صفوف السبائك فقط — البحث يُحدّثها دون إعادة بناء خانة البحث (فلا تُغلق لوحة المفاتيح) */
function _invRowsHtml(bars){
    if(!bars.length)return '<div style="text-align:center;padding:1.2rem;color:var(--t3);font-size:.8rem">لا سبيكة بهذا الوزن</div>';
    return [...bars].reverse().map(b=>`
        <div class="bar-item">
            ${invType==='730'?`<input type="checkbox" class="wsSel" data-bid="${b.id}" ${window._invSel&&window._invSel.has(b.id)?'checked':''} onchange="wsUpdSel(this)" style="width:17px;height:17px;accent-color:#0ea5e9;flex:0 0 auto;margin-left:.4rem">`:''}
            <div class="bar-info">
                <strong>${fmt(b.w,2)} غ</strong>
                <span style="font-size:.66rem;color:var(--g600);font-weight:700"> — عيار ${fmt(b.k||0,1)}</span>
                <small>${String(b.desc||'').replace(/كسر/g,'سبيكة')} | ${b.dt||''}</small>
            </div>
            <div class="bar-actions">
                ${invType==='730'
                    ?`<button class="bsm sell${window._invSel&&window._invSel.has(b.id)?' on':''}" onclick="toggleBarSell('${b.id}')" title="أضِفها للتحديد ثم اضغط «بيع المحدد»">${window._invSel&&window._invSel.has(b.id)?'✓ محددة':'بيع'}</button>`
                    :`<button class="bsm sell" onclick="startSell('${invType}','${b.id}')">بيع</button>`}
                <button class="bsm loan" onclick="startLoan('${invType}','${b.id}')">سلف</button>
                ${invType==='730'?(_rafSentIds.has(b.id)?`<button class="bsm" disabled style="border-color:#6b7280;color:#6b7280;background:rgba(107,114,128,.08);opacity:.5;cursor:not-allowed" title="أُضيفت للرافيناج">✅ أُضيفت</button>`:`<button class="bsm" onclick="sendBarToRaf('730','${b.id}')" style="border-color:#ea580c;color:#ea580c;background:rgba(234,88,12,.08)" title="تحويل للرافيناج">🔥 رافيناج</button>`):''}
                ${invType==='730'?`<button class="bsm" onclick="wsPickWorkshop('${b.id}')" style="border-color:#0ea5e9;color:#0ea5e9;background:rgba(14,165,233,.08)" title="تحويل للورشة">🔨 ورشة</button>`:''}
            </div>
        </div>`).join('');
}
let _invSearchT=null;
window._invSearchInput=function(v){
    window._invSearchW=v;
    clearTimeout(_invSearchT);
    _invSearchT=setTimeout(()=>{
        const rows=document.getElementById('invBarsRows');
        if(!rows||invType!=='730'){ renderInvModal(); return; }
        window._invOnlyRows=true;
        try{ renderInvModal(); }finally{ window._invOnlyRows=false; }
        if(window.wsUpdSel)try{wsUpdSel();}catch(e){}
    },120);
};

/* ═══════════ LOAN ═══════════ */
window.startLoan=(type,id)=>{
    const bars=type==='24'?g24:g730;targetBar=bars.find(b=>b.id===id);targetBarType=type;
    if(!targetBar)return;
    const _eq=invType==='24'?targetBar.w:targetBar.w*(targetBar.k||730)/730;
    document.getElementById('loanInfo').innerHTML=`📦 ${targetBar.desc||'قطعة'} | الوزن: <strong>${fmt(targetBar.w,2)} غ</strong> | العيار: <strong>${fmt(targetBar.k||0,1)}</strong>`+
        (invType==='730'?` | يُقيَّد: <strong style="color:var(--g600)">${fmt(_eq,2)} غ (مكافئ 730)</strong>`:'');
    document.getElementById('loanAmount').value=targetBar.w;
    document.getElementById('loanCustomer').value='';
    document.getElementById('loanBalBox').style.display='none';
    document.getElementById('loanModal').classList.add('active');
    closeModal('invModal');
    setTimeout(()=>document.getElementById('loanCustomer').focus(),350);
};
window.confirmLoan=()=>{
    if(!targetBar)return;
    const c=document.getElementById('loanCustomer').value.trim();
    const a=parseFloat(document.getElementById('loanAmount').value);
    if(!c)return toast('أدخل اسم الزبون','error');
    if(isNaN(a)||a<=0||a>targetBar.w+0.001)return toast('كمية غير صالحة','error');
    const realA=Math.min(a,targetBar.w);
    /* حساب حركة السبيكة */
    let barsRemove=[],barUpdates=[];
    if(realA>=targetBar.w-0.001){
        barsRemove=[targetBar.id];
    }else{
        barUpdates=[{id:targetBar.id,pool:targetBarType,newW:parseFloat((targetBar.w-realA).toFixed(4))}];
    }
    /* الدين يُقيَّد بمكافئ 730 (وزن × عيار ÷ 730) لا بالخام */
    const _k=targetBar.k||(targetBarType==='24'?1000:730);
    const eq=targetBarType==='24'?realA:parseFloat((realA*_k/730).toFixed(4));
    const loanEntry={id:uid(),c,w:realA,k:_k,eq,desc:targetBar.desc||'',bt:targetBarType,dt:new Date().toLocaleDateString('fr-FR'),ret:false};
    const nowStr=new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
    const bt=targetBarType;
    targetBar=null;targetBarType=null;
    emitEvent('LOAN',
        {c,bt,w:realA,eq,loanEntry,barsRemove,barUpdates},
        {op:{c,t:'سلف',m:bt==='24'?'ذهب 24':'ذهب 730',a:eq,_ts:Date.now(),dt:nowStr,
             ...(bt==='730'?{realW:realA,realK:_k}:{})}}
    );
    closeModal('loanModal');
    toast('🤝 تم التسليف بنجاح');
};
window.showLoanBalance=()=>{
    const c=document.getElementById('loanCustomer').value.trim(),box=document.getElementById('loanBalBox');
    if(!c){box.style.display='none';return}
    const m=targetBarType==='24'?'ذهب 24':'ذهب 730',b=getCustBal(c,m);
    box.innerHTML=`👤 رصيد ${m}: <strong>${fmt(b,2)} غ</strong>`;box.style.display='block';
};

/* ═══════════ SELL FROM INVENTORY ═══════════ */
let _sellPaid=true;
function setSellPaid(paid){
    _sellPaid=paid;
    document.getElementById('sellPaidBtn').style.background=paid?'var(--gr)':'transparent';
    document.getElementById('sellPaidBtn').style.color=paid?'#fff':'var(--t2)';
    document.getElementById('sellPaidBtn').style.borderColor=paid?'var(--gr)':'var(--border)';
    document.getElementById('sellUnpaidBtn').style.background=paid?'transparent':'var(--rd)';
    document.getElementById('sellUnpaidBtn').style.color=paid?'var(--t2)':'#fff';
    document.getElementById('sellUnpaidBtn').style.borderColor=paid?'var(--border)':'var(--rd)';
}
window.setSellPaid=setSellPaid;
window.startSell=(type,id)=>{
    const bars=type==='24'?g24:g730;targetBar=bars.find(b=>b.id===id);targetBarType=type;
    if(!targetBar)return;
    const k=targetBar.k||0;
    document.getElementById('sellInfo').innerHTML=`📦 ${targetBar.desc||'قطعة'} | الوزن: <strong>${fmt(targetBar.w,2)} غ</strong> | العيار: <strong>${fmt(k,1)}</strong>`;
    document.getElementById('sellCustomer').value='';
    document.getElementById('sellAmount').value=targetBar.w;
    document.getElementById('sellPrice').value=goldPrice;
    document.getElementById('sellTotal').textContent=fmt(targetBar.w*k/730*goldPrice,0)+' DZD';
    setSellPaid(true);
    document.getElementById('sellModal').classList.add('active');
    closeModal('invModal');
    setTimeout(()=>document.getElementById('sellCustomer').focus(),350);
};
window.confirmSell=()=>{
    if(!targetBar)return;
    const c=document.getElementById('sellCustomer').value.trim();
    if(!c)return toast('أدخل اسم الزبون','error');
    const a=parseFloat(document.getElementById('sellAmount').value);
    const p=parseFloat(document.getElementById('sellPrice').value);
    if(isNaN(a)||a<=0||a>targetBar.w+0.001)return toast('كمية غير صالحة','error');
    if(isNaN(p)||p<=0)return toast('السعر غير صالح','error');
    const k=targetBar.k||0,realA=Math.min(a,targetBar.w);
    const eq730=realA*k/730,total=Math.round(eq730*p),is1000=k>=999;
    const paid=_sellPaid;
    /* حساب حركة السبيكة */
    let barsRemove=[],barUpdates=[];
    if(realA>=targetBar.w-0.001){
        barsRemove=[targetBar.id];
    }else{
        barUpdates=[{id:targetBar.id,pool:targetBarType,newW:parseFloat((targetBar.w-realA).toFixed(4))}];
    }
    const iid='INV-'+uid();
    const dt=new Date().toLocaleDateString('fr-FR');
    const nowStr=new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
    const _inv={
        id:iid,c,t:'sell',ps:paid?'full':'credit',dt,
        items:[{id:uid(),w:realA,k,is1000,eq730,ppg:p,total,sbt:targetBarType,desc:targetBar.desc||''}],
        tp:total,akhd:paid?total:0
    };
    const _sbt=targetBarType; /* نحفظ القيمة قبل الإعادة لـ null */
    targetBar=null;targetBarType=null;
    emitEvent('SELL',
        {c,paid,total,barsRemove,barUpdates,iid},
        {invoice:_inv,op:{c,t:'بيع',m:'دينار',a:total,_ts:Date.now(),dt:nowStr,ppg:p,total,paid,eq730,iid,sbt:_sbt}}
    );
    closeModal('sellModal');
    toast(paid?'✅ تم البيع — خالص':'✅ تم البيع — غير خالص');
    setTimeout(()=>printInv(iid),400);
};

/* ═══════════ تحويل سبيكة مباشرة للرافيناج (بدون تنقل) ═══════════ */
/* يملأ صفاً في فاتورة الرافيناج بسبيكة من المخزون (يرجع رقم الصف أو 0) */
function _rafFillFromBar(type,id){
    const bars=type==='24'?g24:g730;
    const bar=bars.find(b=>b.id===id);
    if(!bar||_rafSentIds.has(id))return 0;
    let targetRow=-1;
    for(let i=1;i<=rafRows;i++){
        const wEl=document.getElementById('rafW_'+i);
        if(wEl&&wEl.value.trim()===''){targetRow=i;break;}
    }
    if(targetRow===-1){ addRafRow(true); targetRow=rafRows; }
    const wEl=document.getElementById('rafW_'+targetRow);
    const kEl=document.getElementById('rafK_'+targetRow);
    if(wEl)wEl.value=bar.w;
    if(kEl)kEl.value=bar.k||730;
    _rafSentIds.add(id);
    return targetRow;
}
/* رافيناج المحدد: كل سبيكة مختارة تصبح صفاً (وزنها وعيارها) في فاتورة رافيناج،
   وتخرج من المخزون بعينها عند حفظ الفاتورة (نفس آلية زر الرافيناج لكل سبيكة). */
window.bulkToRaf=function(){
    const ids=[...(window._invSel||[])].filter(id=>g730.some(b=>b.id===id));
    if(!ids.length)return toast('حدّد سبيكة واحدة على الأقل','error');
    let n=0, skip=0;
    ids.forEach(id=>{ if(_rafSentIds.has(id)){skip++;return;} if(_rafFillFromBar('730',id))n++; });
    if(typeof calcRaf==='function')calcRaf();
    try{window._invSel.clear();}catch(e){}
    closeModal('invModal');
    switchPage('raffinage');
    toast(`🔥 أُدرجت ${n} سبيكة في فاتورة الرافيناج${skip?` (${skip} مُدرجة سابقاً)`:''} — اختر الزبون واحفظ`,'success');
};
window.sendBarToRaf=(type,id)=>{
    const bars=type==='24'?g24:g730;
    const bar=bars.find(b=>b.id===id);
    if(!bar)return;
    /* إيجاد أول صف فارغ في جدول الرافيناج */
    let targetRow=-1;
    for(let i=1;i<=rafRows;i++){
        const wEl=document.getElementById('rafW_'+i);
        if(wEl&&wEl.value.trim()===''){targetRow=i;break;}
    }
    /* إذا لا يوجد صف فارغ، أضف صفاً جديداً */
    if(targetRow===-1){
        addRafRow();
        targetRow=rafRows;
    }
    /* تعبئة الصف */
    const wEl=document.getElementById('rafW_'+targetRow);
    const kEl=document.getElementById('rafK_'+targetRow);
    if(wEl)wEl.value=bar.w;
    if(kEl)kEl.value=bar.k||730;
    if(typeof calcRaf==='function')calcRaf();
    /* تسجيل الـ ID لمنع الإضافة مرة ثانية */
    _rafSentIds.add(id);
    renderInvModal();
    /* رسالة تأكيد — بدون إغلاق المودال أو التنقل */
    toast(`🔥 أُضيفت للرافيناج — الصف ${targetRow}`,'success');
};
document.getElementById('sellAmount').addEventListener('input',function(){
    const a=parseFloat(this.value)||0,k=targetBar?.k||0,p=parseFloat(document.getElementById('sellPrice').value)||0;
    document.getElementById('sellTotal').textContent=fmt(a*k/730*p,0)+' DZD';
});
document.getElementById('sellPrice').addEventListener('input',function(){
    const a=parseFloat(document.getElementById('sellAmount').value)||0,k=targetBar?.k||0;
    document.getElementById('sellTotal').textContent=fmt(a*k/730*(parseFloat(this.value)||0),0)+' DZD';
});


/* ═══════════ إدخال تصحيحي للمخزون (لا يمسّ الزبائن ولا الديون) ═══════════ */
window.invFixAdd=function(){
    const pool=invType==='24'?'24':'730';
    const _hint=pool==='24'?'\n(موجب = إضافة · سالب = خصم من المجموع)':'';
    const w=parseFloat(String(prompt(`🩹 إدخال تصحيحي لمخزون ${pool}\nأدخل الوزن (غ) — لن يُمسّ أي زبون أو دين:${_hint}`)||'').replace(',','.'));
    if(!w||Math.abs(w)<0.0001)return;
    /* السالب مسموح لمخزون 24 فقط (سائل: يُخصم من المجموع).
       مخزون 730 سبائك مفردة — السالب لا معنى له (لا سبيكة بوزن سالب). */
    if(w<0 && pool!=='24'){ toast('⚠️ السالب غير مسموح لمخزون 730 (سبائك مفردة). للخصم استعمل البيع أو الرافيناج.','error'); return; }
    if(w<0){
        const avail=g24.reduce((s,b)=>s+(b.w||0),0);
        if(Math.abs(w)>avail+0.001){ toast(`⚠️ الخصم (${fmt(Math.abs(w),2)}غ) أكبر من باقي لانقو المتاح (${fmt(avail,2)}غ)`,'error'); return; }
    }
    let k=pool==='24'?1000:730;
    if(pool==='730'){
        const kk=parseFloat(String(prompt('العيار؟ (افتراضي 730)')||'730').replace(',','.'));
        if(kk>0)k=kk;
    }
    const _verb=w<0?'خصم':'إدخال';
    if(!confirm(`${_verb} تصحيحي: ${fmt(Math.abs(w),2)} غ ${w<0?'من':'إلى'} مخزون ${pool}؟`))return;
    const nowStr=new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
    emitEvent('INV_FIX',{pool,w,k},
        {op:{c:'النظام',t:'تصحيح مخزون',m:pool==='24'?'ذهب 24':'ذهب 730',a:w,_ts:Date.now(),dt:nowStr,note:'تصحيح مخزون — بلا أثر على الديون'}});
    renderInvModal();
    toast(`🩹 ${_verb} تصحيحي ${fmt(Math.abs(w),2)} غ ${w<0?'من':'لـ'}مخزون ${pool}`,'success');
};

/* ═══════════ MELT (تذويب) — دمج السبائك المحددة في مخزون 730 بسبيكة واحدة ═══════════
   تخرج السبائك المحددة وتدخل سبيكة واحدة مكانها. الوزن الإجمالي محفوظ،
   والعيار = المتوسط المرجّح بالأوزان، فيبقى مكافئ 730 وقيمة الأصول كما هي.
   لا يُمسّ أي زبون أو دين (MELT → applyBars فقط). */
window.meltBars=function(){
    const ids=[...(window._invSel||[])];
    const sel=g730.filter(b=>ids.includes(b.id)&&(b.w||0)>0);
    if(sel.length<2)return toast('حدّد سبيكتين على الأقل للتذويب','error');
    const sumW=sel.reduce((s,b)=>s+(b.w||0),0);
    const sumPure=sel.reduce((s,b)=>s+(b.w||0)*(b.k||0)/1000,0);   /* الذهب الصافي المُدخَل */
    window._meltCtx={ids:sel.map(b=>b.id),count:sel.length,sumW:sumW,sumPure:sumPure};
    let m=document.getElementById('meltModal'); if(m)m.remove();
    m=document.createElement('div'); m.id='meltModal'; m.className='modal-overlay';
    m.onclick=(e)=>{ if(e.target===m)closeModal('meltModal'); };
    m.innerHTML=`<div class="modal" style="max-width:420px">
        <div class="modal-handle"></div>
        <h3 style="font-size:.95rem">🔥 تذويب سبائك</h3>
        <div style="font-size:.78rem;color:var(--t2);background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:.55rem;margin-bottom:.6rem;max-height:30vh;overflow:auto;line-height:1.9">
            عدد السبائك: <strong>${sel.length}</strong> · مجموع الوزن: <strong>${fmt(sumW,2)} غ</strong><br>
            ${sel.map(b=>`• ${fmt(b.w,2)}غ عيار ${fmt(b.k||0,1)}`).join('<br>')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem">
            <div>
                <label style="font-size:.72rem;color:var(--t2);display:block;margin-bottom:.2rem">الميزان الجديد (غ)</label>
                <input id="meltW" type="text" inputmode="decimal" value="${fmt(sumW,2).replace(/\s/g,'')}" placeholder="الوزن" oninput="window._meltDiff&&_meltDiff()"
                    style="padding:.6rem;border:1.5px solid var(--border);border-radius:8px;font-family:inherit;box-sizing:border-box;text-align:center;background:var(--card);color:var(--t);width:100%;font-weight:800">
            </div>
            <div>
                <label style="font-size:.72rem;color:var(--t2);display:block;margin-bottom:.2rem">العيار الجديد</label>
                <input id="meltK" type="text" inputmode="decimal" value="${sel[0]&&sel[0].k||730}" placeholder="العيار" oninput="window._meltDiff&&_meltDiff()"
                    style="padding:.6rem;border:1.5px solid var(--border);border-radius:8px;font-family:inherit;box-sizing:border-box;text-align:center;background:var(--card);color:var(--t);width:100%;font-weight:800">
            </div>
        </div>
        <div id="meltDiff" style="margin-top:.6rem;background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:.5rem .65rem;font-size:.74rem;line-height:1.9"></div>
        <div style="font-size:.68rem;color:var(--t3);margin:.45rem 0 .2rem">العيار ≥ 999 يدخل مخزون 24، وإلا مخزون 730.</div>
        <div class="mactions" style="margin-top:.6rem">
            <button class="bgy" onclick="closeModal('meltModal')">إلغاء</button>
            <button class="bg" onclick="confirmMelt()" style="background:#ea580c;color:#fff">🔥 تذويب</button>
        </div>
    </div>`;
    document.body.appendChild(m);
    m.classList.add('active');
    window._meltDiff=function(){
        const ctx=window._meltCtx; const box=document.getElementById('meltDiff'); if(!ctx||!box)return;
        const num=v=>parseFloat(String(v||'').replace(/\s/g,'').replace(',','.'));
        const w=num((document.getElementById('meltW')||{}).value), k=num((document.getElementById('meltK')||{}).value);
        if(!(w>0)||!(k>0)){ box.innerHTML='<span style="color:var(--t3)">أدخل الوزن والعيار لعرض الفرق</span>'; return; }
        const outPure=w*k/1000;
        const dW=w-ctx.sumW, dP=outPure-ctx.sumPure;
        const col=v=>v>0.0005?'var(--gr)':(v<-0.0005?'var(--rd)':'var(--t2)');
        const sg=v=>v>0.0005?'+':(v<-0.0005?'−':'');
        box.innerHTML=
            `قبل: <b style="color:var(--t)">${fmt(ctx.sumW,2)}غ</b> · صافٍ <b style="color:var(--t)">${fmt(ctx.sumPure,2)}غ</b><br>`+
            `بعد: <b style="color:var(--t)">${fmt(w,2)}غ</b> · صافٍ <b style="color:var(--t)">${fmt(outPure,2)}غ</b><br>`+
            `الفرق — الوزن: <b style="color:${col(dW)}">${sg(dW)}${fmt(Math.abs(dW),2)}غ</b> · الذهب الصافي: <b style="color:${col(dP)}">${sg(dP)}${fmt(Math.abs(dP),2)}غ</b>`;
    };
    _meltDiff();
    setTimeout(()=>{const e=document.getElementById('meltW');if(e){e.focus();e.select();}},300);
};

window.confirmMelt=function(){
    const ctx=window._meltCtx;
    if(!ctx||!ctx.ids||!ctx.ids.length)return toast('لا سبائك محدَّدة — أعد التحديد','error');
    const num=v=>parseFloat(String(v||'').replace(/\s/g,'').replace(',','.'));
    const w=num(document.getElementById('meltW').value), k=num(document.getElementById('meltK').value);
    if(!(w>0))return toast('أدخل وزناً صالحاً','error');
    if(!(k>0)||k>1000)return toast('أدخل عياراً صالحاً','error');
    const ids=ctx.ids, count=ctx.count||ids.length;
    const newPool=(k>=999)?'24':'730';   /* عيار صافٍ → مخزون 24، وإلا 730 */
    const newId=uid();
    const dt=new Date().toLocaleDateString('fr-FR');
    const nowStr=new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
    emitEvent('MELT',
        {barsRemove:ids, barsAdd:[{id:newId,pool:newPool,w:parseFloat(w.toFixed(4)),k:parseFloat(k.toFixed(2))}], meltCount:count},
        {bars:{[newId]:{desc:'تذويب',dt,src:'تذويب'}},
         op:{c:'النظام',t:'تذويب سبائك',m:newPool==='24'?'ذهب 24':'ذهب 730',a:w,_ts:Date.now(),dt:nowStr,note:`${count} سبائك → ${fmt(w,2)}غ عيار ${fmt(k,1)}`}}
    );
    window._meltCtx=null;
    try{window._invSel.clear();}catch(e){}
    closeModal('meltModal');
    const mm=document.getElementById('meltModal'); if(mm)mm.remove();
    renderInvModal();
    if(window.wsUpdSel)try{wsUpdSel();}catch(e){}
    toast('🔥 تم التذويب — سبيكة جديدة في المخزون','success');
};


/* ═══ تسليف المحدد: السبائك تخرج من مخزون 730 ويُسجَّل مكافئ 730 ديناً على الزبون ═══
   (حدث GT «أعطيت» بالذهب 730 مع barsRemove — نفس منطق التسليم، والتفاصيل: كل سبيكة بوزنها وعيارها) */
window.lendBars=function(){
    const bars=[...(window._invSel||[])].map(id=>g730.find(b=>b.id===id)).filter(Boolean);
    if(!bars.length)return toast('حدّد سبيكة واحدة على الأقل','error');
    const sumW=bars.reduce((t,b)=>t+(+b.w||0),0);
    const eq=bars.reduce((t,b)=>t+(+b.w||0)*(+b.k||730)/730,0);
    window._lendCtx={ids:bars.map(b=>b.id)};
    let m=document.getElementById('lendModal');
    if(!m){ m=document.createElement('div'); m.id='lendModal'; m.className='modal-overlay'; document.body.appendChild(m); }
    m.innerHTML=`<div class="modal" style="max-width:440px;direction:rtl;font-family:Tajawal,sans-serif">
        <div class="modal-handle"></div>
        <h3 style="margin:.2rem 0 .7rem;color:#7c3aed">🤝 تسليف ${bars.length} سبيكة</h3>
        <div style="max-height:30vh;overflow-y:auto;border:1px solid var(--border);border-radius:10px;margin-bottom:.6rem">
          <table style="width:100%;border-collapse:collapse;font-size:.76rem">
            <thead><tr style="background:var(--card2,#f3f4f6)"><th style="padding:.35rem">#</th><th>الوزن</th><th>العيار</th><th>مكافئ 730</th></tr></thead>
            <tbody>${bars.map((b,i)=>`<tr style="border-top:1px solid var(--border);text-align:center">
                <td style="padding:.3rem;color:var(--t3)">${i+1}</td>
                <td style="font-family:monospace;font-weight:800" dir="ltr">${fmt(b.w,2)}</td>
                <td style="font-family:monospace">${b.k||730}</td>
                <td style="font-family:monospace;color:#7c3aed;font-weight:800" dir="ltr">${fmt((+b.w||0)*(+b.k||730)/730,2)}</td></tr>`).join('')}</tbody>
            <tfoot><tr style="border-top:2px solid #7c3aed;font-weight:900;text-align:center">
                <td style="padding:.35rem">Σ</td><td dir="ltr">${fmt(sumW,2)}</td><td></td><td dir="ltr" style="color:#7c3aed">${fmt(eq,2)}</td></tr></tfoot>
          </table>
        </div>
        <input id="lendCust" list="customersDatalist" placeholder="👤 اسم الزبون" autocomplete="off" oninput="_lendPrev()"
            style="width:100%;box-sizing:border-box;padding:.55rem;border:1px solid var(--border);border-radius:10px;font-family:inherit;font-size:.9rem;margin-bottom:.45rem">
        <input id="lendNote" placeholder="ملاحظة (اختياري)" autocomplete="off"
            style="width:100%;box-sizing:border-box;padding:.5rem;border:1px solid var(--border);border-radius:10px;font-family:inherit;font-size:.82rem">
        <div id="lendPrev" style="font-size:.76rem;font-weight:800;margin:.55rem 0;padding:.5rem .6rem;border-radius:9px;background:rgba(124,58,237,.07);color:var(--t2)">
            يُسجَّل على الزبون: <b style="color:#7c3aed" dir="ltr">${fmt(eq,2)} غ</b> (ذهب 730)</div>
        <div class="mactions" style="display:flex;gap:.5rem">
            <button class="bgy" onclick="closeModal('lendModal')" style="flex:1">إلغاء</button>
            <button class="bg" onclick="confirmLend()" style="flex:1;background:#7c3aed;border-color:#7c3aed">🤝 تسليف</button>
        </div></div>`;
    m.classList.add('active');
    window._lendEq=eq;
    setTimeout(()=>{ const e=document.getElementById('lendCust'); if(e)e.focus(); },250);
};
window._lendPrev=function(){
    const c=(document.getElementById('lendCust')?.value||'').trim(), el=document.getElementById('lendPrev'); if(!el)return;
    const eq=window._lendEq||0;
    let h='يُسجَّل على الزبون: <b style="color:#7c3aed" dir="ltr">'+fmt(eq,2)+' غ</b> (ذهب 730)';
    if(c){ const cur=getCustBal(c,'ذهب 730'), after=cur+eq;
        h+='<br>رصيد '+c+' (730): <span dir="ltr">'+fmt(cur,2)+'</span> → <b dir="ltr" style="color:'+(after>0.001?'var(--rd)':'var(--gr)')+'">'+fmt(after,2)+'</b>'; }
    el.innerHTML=h;
};
window.confirmLend=function(){
    const c=(document.getElementById('lendCust')?.value||'').trim();
    if(!c)return toast('اكتب اسم الزبون','error');
    const ids=((window._lendCtx||{}).ids||[]);
    const bars=ids.map(id=>g730.find(b=>b.id===id)).filter(Boolean);
    if(bars.length!==ids.length)return toast('بعض السبائك لم تعد في المخزون — أعد التحديد','error');
    const eq=Math.round(bars.reduce((t,b)=>t+(+b.w||0)*(+b.k||730)/730,0)*1000)/1000;
    const totW=bars.reduce((t,b)=>t+(+b.w||0),0);
    const ks=[...new Set(bars.map(b=>+b.k||730))];
    const userNote=(document.getElementById('lendNote')?.value||'').trim();
    const note='تسليف '+bars.length+' سبيكة'+(userNote?' — '+userNote:'');
    const nowStr=new Date().toLocaleDateString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
    emitEvent('GT',
        {gtType:'give',c,m:'ذهب 730',finalAmount:eq,realW:totW,realK:(ks.length===1?ks[0]:730),note,
         barsAdd:[],barsRemove:bars.map(b=>b.id),barUpdates:[]},
        {op:{c,t:'أعطيت',m:'ذهب 730',a:eq,_ts:Date.now(),dt:nowStr,note,
             realW:totW,realK:(ks.length===1?ks[0]:'متعدد'),
             barsList:bars.map(b=>({w:+b.w||0,k:+b.k||730}))}}
    );
    try{window._invSel.clear();}catch(e){}
    closeModal('lendModal');
    if(typeof renderInvModal==='function')renderInvModal();
    if(typeof updAll==='function')updAll();
    if(typeof save==='function')save();
    toast(`🤝 سُلِّفت ${bars.length} سبيكة لـ ${c} — ${fmt(eq,2)} غ (730)`,'success');
};

/* ═══ v464: أرشيف السبائك الداخلة — كل سبيكة دخلت المخزون (730 و24) مع صاحبها، من الأحداث الحيّة ═══ */
function _barArchiveList(){
    const evs=(typeof _allEvents!=='undefined'&&_allEvents)?_allEvents:[];
    const vE=evs.filter(e=>e.type==='VOID');
    const vT=new Set(vE.map(e=>e.data&&e.data.voids).filter(Boolean));
    const dead=new Set(vE.filter(e=>!vT.has(e.id)).map(e=>e.data&&e.data.voids).filter(Boolean));
    const curMap=new Map(); (g730||[]).forEach(b=>curMap.set(b.id,b)); (g24||[]).forEach(b=>curMap.set(b.id,b));
    const out=[], seen=new Set();
    evs.forEach(e=>{
        if(!e||e.type==='VOID'||dead.has(e.id))return;
        const d=e.data||{}, disp=e.display||{};
        const _arr=x=>Array.isArray(x)?x:(x&&typeof x==='object'?Object.values(x):[]);
        const list=[..._arr(d.barsAdd),..._arr(d.barsAdd730).map(b=>({...b,pool:'730'})),..._arr(d.barsAdd730New).map(b=>({...b,pool:'730'}))];
        if(!list.length)return;
        const op=disp.op||{}, inv=disp.invoice||disp.inv||{};
        list.forEach(b=>{
            if(!b||!b.id||seen.has(b.id))return; seen.add(b.id);
            const meta=(disp.bars&&disp.bars[b.id])||{};
            let desc=String(meta.desc||'').replace(/كسر/g,'سبيكة');
            let owner=d.c||op.c||inv.c||'';
            if(!owner){ const m=desc.match(/(?:من|لـ|زبون)\s+(.+?)(?:\s*\(|$)/); if(m)owner=m[1].trim(); }
            if(!owner&&d.ws!=null&&typeof WS_LIST!=='undefined')owner='ورشة '+(WS_LIST[d.ws]||d.ws);
            out.push({id:b.id,w:+b.w||0,k:+b.k||(b.pool==='24'?1000:730),pool:b.pool==='24'?'24':'730',
                owner:owner||'—',desc,src:meta.src||'',ts:e.ts||op._ts||0,
                cur:curMap.get(b.id)||null,inStock:curMap.has(b.id)});
        });
    });
    return out.sort((a,b)=>b.ts-a.ts);
}
function _barArcDate(ts){
    if(!ts)return '';
    const d=new Date(ts), M=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
    return `<span dir="ltr">${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}</span><br><span dir="ltr" style="opacity:.7">${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span>`;
}
function _barArcRows(){
    const q=(window._barArcQ||'').trim(), pf=window._barArcPool||'all';
    let L=window._barArcData||[];
    if(pf!=='all')L=L.filter(b=>b.pool===pf);
    if(q){
        const qn=parseFloat(q.replace(',','.'));
        L=L.filter(b=>{const ws=String(b.w),wf=fmt(b.w,2);return ws.includes(q)||wf.includes(q)||(!isNaN(qn)&&Math.abs(b.w-qn)<0.01);});
    }
    const tw=L.reduce((s,b)=>s+b.w,0), te=L.reduce((s,b)=>s+(b.pool==='24'?b.w*b.k/1000:b.w*b.k/730),0);
    const sum=`<div style="display:flex;justify-content:space-between;font-size:.72rem;font-weight:800;color:var(--t2);padding:.3rem .2rem .5rem">
        <span>${L.length} سبيكة</span><span>الوزن: <span dir="ltr">${fmt(tw,2)} g</span></span></div>`;
    if(!L.length)return sum+'<div style="text-align:center;padding:1.5rem;color:var(--t3);font-size:.8rem">لا توجد سبيكة</div>';
    const MAX=150, more=L.length>MAX?`<div style="text-align:center;padding:.7rem;color:var(--t3);font-size:.72rem">يظهر أحدث ${MAX} — ابحث بالوزن لإيجاد الأقدم</div>`:'';
    return sum+L.slice(0,MAX).map(b=>{
        const eq=b.pool==='24'?b.w*b.k/1000:b.w*b.k/730;
        const st=b.inStock
            ?`<span style="background:rgba(16,185,129,.15);color:#059669;border-radius:6px;padding:1px 6px;font-size:.62rem;font-weight:800">في المخزون${b.cur&&Math.abs((b.cur.w||0)-b.w)>0.001?' · '+fmt(b.cur.w,2)+'غ':''}</span>`
            :`<span style="background:rgba(148,163,184,.18);color:var(--t3);border-radius:6px;padding:1px 6px;font-size:.62rem;font-weight:800">خرجت</span>`;
        return `<div style="display:flex;gap:.5rem;align-items:center;padding:.5rem .35rem;border-bottom:1px solid var(--bd,rgba(148,163,184,.25))">
            <div style="flex:1;min-width:0">
                <div style="font-weight:800;font-size:.86rem">${String(b.owner).replace(/</g,'&lt;')}</div>
                <div style="font-size:.66rem;color:var(--t3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${b.desc.replace(/</g,'&lt;')||b.src}</div>
                <div style="margin-top:2px">${st} <span style="font-size:.6rem;color:var(--t3)">${b.pool==='24'?'مخزون 24':'مخزون 730'}</span></div>
            </div>
            <div style="text-align:left;flex:0 0 auto">
                <div style="font-weight:900;font-size:.9rem" dir="ltr">${fmt(b.w,2)} g</div>
                <div style="font-size:.64rem;color:var(--g600);font-weight:700">عيار ${fmt(b.k,0)} · <span dir="ltr">${fmt(eq,2)}</span> ${b.pool==='24'?'(24)':'(730)'}</div>
            </div>
            <div style="flex:0 0 58px;text-align:center;font-size:.62rem;color:var(--t3);line-height:1.3">${_barArcDate(b.ts)}</div>
        </div>`;
    }).join('')+more;
}
window.openBarArchive=function(){
    try{
        window._barArcData=_barArchiveList();
    }catch(e){ console.error(e); window._barArcData=[]; try{toast('تعذّر بناء الأرشيف','error');}catch(_){} }
    window._barArcQ=''; if(!window._barArcPool)window._barArcPool='all';
    let m=document.getElementById('barArcModal');
    if(!m){ m=document.createElement('div'); m.id='barArcModal'; m.className='modal-overlay'; document.body.appendChild(m); }
    const chip=(v,l)=>`<button type="button" class="bsm" data-pf="${v}" onclick="_barArcPoolSet('${v}')" style="padding:.25rem .7rem;border-radius:14px;font-weight:800;${window._barArcPool===v?'background:var(--g400);color:#111':''}">${l}</button>`;
    m.innerHTML=`<div class="modal" style="max-width:560px;direction:rtl;font-family:Tajawal,sans-serif">
        <div class="modal-handle"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem">
            <h3 style="margin:0;font-size:1rem">🗄️ أرشيف السبائك الداخلة</h3>
            <button class="bsm" onclick="closeModal('barArcModal')">✕</button>
        </div>
        <input type="text" id="barArcSearch" inputmode="decimal" autocomplete="off" placeholder="🔍 بحث بوزن السبيكة…" oninput="_barArcInput(this.value)"
            style="width:100%;padding:.55rem .7rem;border-radius:10px;border:1px solid var(--border);font-size:1rem;margin-bottom:.45rem;box-sizing:border-box">
        <div id="barArcChips" style="display:flex;gap:.35rem;margin-bottom:.3rem">${chip('all','الكل')}${chip('730','730')}${chip('24','24')}</div>
        <div id="barArcRows" style="max-height:60vh;overflow-y:auto;-webkit-overflow-scrolling:touch">${_barArcRows()}</div>
    </div>`;
    m.classList.add('active');
};
let _barArcT=null;
window._barArcInput=function(v){
    window._barArcQ=v; clearTimeout(_barArcT);
    _barArcT=setTimeout(()=>{ const r=document.getElementById('barArcRows'); if(r)r.innerHTML=_barArcRows(); },150);
};
window._barArcPoolSet=function(v){
    window._barArcPool=v;
    document.querySelectorAll('#barArcChips [data-pf]').forEach(b=>{const on=b.dataset.pf===v;b.style.background=on?'var(--g400)':'';b.style.color=on?'#111':'';});
    const r=document.getElementById('barArcRows'); if(r)r.innerHTML=_barArcRows();
};
