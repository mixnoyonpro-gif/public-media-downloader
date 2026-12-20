const $ = selector => document.querySelector(selector);
let selectedPlatform = "facebook";
let availableOptions = [];
function clearResult(){ $("#message").hidden=true; $("#qualityPanel").hidden=true; $("#loadingState").hidden=true; availableOptions=[]; }
document.querySelectorAll(".platform").forEach(button=>button.addEventListener("click",()=>{
 selectedPlatform=button.dataset.platform;
 document.querySelectorAll(".platform").forEach(item=>item.classList.toggle("active",item===button));
 $("#videoUrl").placeholder=`Paste your ${selectedPlatform} link here…`; clearResult();
}));
document.querySelectorAll('input[name="kind"]').forEach(input=>input.addEventListener("change",()=>{
 document.querySelectorAll(".format-option").forEach(label=>label.classList.toggle("selected",label.contains(input))); clearResult();
}));
$("#pasteButton").addEventListener("click",async()=>{
 try{$("#videoUrl").value=await navigator.clipboard.readText();$("#videoUrl").focus();}
 catch{$("#message").textContent="Clipboard access is unavailable. Paste the link manually.";$("#message").hidden=false;}
});
$("#downloadForm").addEventListener("submit",async event=>{
 event.preventDefault(); clearResult();
 const url=$("#videoUrl").value.trim(),kind=document.querySelector('input[name="kind"]:checked').value;
 $("#loadingState").hidden=false;$("#resolveButton").disabled=true;
 try{
  const response=await fetch("/api/resolve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({platform:selectedPlatform,url,kind})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||data.message||"Unable to process this link.");
  availableOptions=data.options||[];showOptions(availableOptions);
 }catch(error){$("#message").textContent=error.message;$("#message").className="message";$("#message").hidden=false;}
 finally{$("#loadingState").hidden=true;$("#resolveButton").disabled=false;}
});
function showOptions(options){
 const container=$("#qualityOptions");container.replaceChildren();
 options.forEach((option,index)=>{
  const label=document.createElement("label");label.className="quality-choice";
  const radio=document.createElement("input");radio.type="radio";radio.name="quality";radio.value=String(index);
  label.append(radio,document.createTextNode(`${option.label} · ${option.format}`));container.append(label);
 });
 $("#qualityPanel").hidden=options.length===0;
}
$("#downloadButton").addEventListener("click",()=>{
 const selected=document.querySelector('input[name="quality"]:checked');if(!selected)return;
 const option=availableOptions[Number(selected.value)];if(option?.url)window.location.assign(option.url);
});
fetch("/api/config").then(r=>r.json()).then(config=>{
 $("#siteName").textContent=config.siteName;$("#footerName").textContent=config.siteName;
 for(const [slot,settings] of Object.entries(config.ads||{})){const el=document.querySelector(`#ad-${slot}`);if(el&&settings.enabled)el.hidden=false;}
}).catch(()=>{});
$("#year").textContent=new Date().getFullYear();