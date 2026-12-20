const token=()=>document.querySelector("#token").value;
const status=document.querySelector("#status"),slots=document.querySelector("#slots");
async function request(method,body){
 const response=await fetch("/api/admin/ads",{method,headers:{"Content-Type":"application/json","x-admin-token":token()},body:body?JSON.stringify(body):undefined});
 const data=await response.json();if(!response.ok)throw new Error(data.error||"Request failed");return data;
}
function render(data){
 slots.replaceChildren();
 for(const [key,value] of Object.entries(data)){
  const label=document.createElement("label");label.className="quality-choice";
  const check=document.createElement("input");check.type="checkbox";check.checked=value.enabled;check.dataset.slot=key;
  label.append(check,document.createTextNode(`${key[0].toUpperCase()+key.slice(1)} ad placement`));slots.append(label);
 }
}
document.querySelector("#load").addEventListener("click",async()=>{try{render(await request("GET"));status.textContent="Settings loaded.";}catch(e){status.textContent=e.message;}});
document.querySelector("#save").addEventListener("click",async()=>{
 try{const body={};slots.querySelectorAll("input").forEach(input=>body[input.dataset.slot]={enabled:input.checked});await request("PUT",body);status.textContent="Saved for this server session; settings reset after restart.";}
 catch(e){status.textContent=e.message;}
});