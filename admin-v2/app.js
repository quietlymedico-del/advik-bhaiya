\
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, query, orderBy, limit, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(s){$("toast").textContent=s;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",3200)}
function money(n){return "₹"+(Number(n)||0).toLocaleString("en-IN")}
let me=null, isAdmin=false;
async function log(action, detail=""){try{await addDoc(collection(db,"adminLogs"),{uid:me.uid,email:me.email,action,detail,at:serverTimestamp()})}catch(e){console.warn("Audit log write blocked",e)}}
function showTab(name){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.id==="tab-"+name));document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("active",x.dataset.tab===name))}
$("tabs").addEventListener("click",e=>{const b=e.target.closest("button[data-tab]");if(b)showTab(b.dataset.tab)});
$("loginBtn").onclick=async()=>{try{await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);$("loginMsg").textContent=""}catch(e){$("loginMsg").textContent=e.message}};
$("logout").onclick=()=>signOut(auth);
onAuthStateChanged(auth,async user=>{
 me=user; if(!user){$("login").hidden=false;$("app").hidden=true;$("logout").hidden=true;return}
 try{
  const a=await getDoc(doc(db,"admins",user.uid));
  if(!a.exists()){await signOut(auth);$("loginMsg").textContent="Is account ko admin permission nahi hai.";return}
  isAdmin=true;$("login").hidden=true;$("app").hidden=false;$("logout").hidden=false;
  $("who").textContent=user.displayName||user.email;$("role").textContent=a.data().role||"Admin";
  await refreshAll();
 }catch(e){toast("Admin verification failed: "+e.message);await signOut(auth)}
});
async function getAll(c){const s=await getDocs(collection(db,c));return s.docs.map(d=>({id:d.id,...d.data()}))}
async function refreshAll(){await Promise.all([overview(),courses(),students(),payments(),notices(),questions(),logs()])}
async function overview(){
 const [ss,ii,oo]=await Promise.all([getAll("students"),getAll("items"),getAll("orders")]);
 $("sStudents").textContent=ss.length;$("sCourses").textContent=ii.length;
 $("sPending").textContent=oo.filter(x=>x.status==="pending").length;
 $("sSales").textContent=money(oo.filter(x=>x.status==="approved"&&x.utr!=="ADMIN").reduce((a,x)=>a+(+x.price||0),0));
}
function renderRows(target,items,make){$(target).innerHTML=items.length?items.map(make).join(""):'<p class="muted">Koi record nahi mila.</p>'}
async function courses(){
 const rows=await getAll("items");
 renderRows("courseList",rows,x=>`<div class="item"><strong>${esc(x.title||"Untitled")}</strong><small>${money(x.price)} · ${esc(x.cls||"")}</small><div><button class="secondary" data-edit-course="${esc(x.id)}">Edit</button><button class="danger" data-del-course="${esc(x.id)}">Delete</button></div></div>`);
}
$("addCourse").onclick=async()=>{
 const title=$("courseTitle").value.trim();if(!title)return toast("Course title bharein");
 try{const ref=await addDoc(collection(db,"items"),{title,desc:$("courseDesc").value.trim(),price:+$("coursePrice").value||0,mrp:+$("courseMrp").value||0,cls:$("courseCls").value.trim(),at:Date.now()});await log("course.create",ref.id);toast("Course added");$("courseTitle").value="";await overview();await courses()}catch(e){toast(e.message)}
};
$("courseList").onclick=async e=>{
 const del=e.target.closest("[data-del-course]"),edit=e.target.closest("[data-edit-course]");
 try{if(del&&confirm("Course delete karein? Existing lessons bhi separately delete karne honge.")){await deleteDoc(doc(db,"items",del.dataset.delCourse));await log("course.delete",del.dataset.delCourse);await courses();await overview()}
 if(edit){const id=edit.dataset.editCourse,old=(await getDoc(doc(db,"items",id))).data();const title=prompt("Course title",old.title||"");if(title===null)return;const price=prompt("Selling price",old.price??0);if(price===null)return;await updateDoc(doc(db,"items",id),{title:title.trim(),price:Number(price)});await log("course.update",id);await courses();await overview()}}catch(err){toast(err.message)}
};
let studentCache=[];
async function students(){studentCache=await getAll("students");drawStudents()}
function drawStudents(){const q=$("studentSearch").value.toLowerCase();const rows=studentCache.filter(s=>`${s.name||""} ${s.email||""} ${s.phone||""}`.toLowerCase().includes(q)).slice(0,200);renderRows("studentList",rows,s=>`<div class="item"><strong>${esc(s.name||s.email||s.id)}</strong><small>${esc(s.email||"")} · ${esc(s.phone||"")}</small></div>`)}
$("studentSearch").oninput=drawStudents;
async function payments(){const rows=(await getAll("orders")).sort((a,b)=>(b.at||0)-(a.at||0));renderRows("paymentList",rows,o=>`<div class="item"><strong>${esc(o.title||o.itemId||"Order")} · ${money(o.price)}</strong><small>${esc(o.email||o.uid||"")} · Status: ${esc(o.status||"unknown")} · UTR: ${esc(o.utr||"not supplied")}</small>${o.status==="pending"?`<div><button data-approve="${esc(o.id)}">Approve after verification</button><button class="danger" data-reject="${esc(o.id)}">Reject</button></div>`:""}</div>`)}
$("paymentList").onclick=async e=>{
 const a=e.target.closest("[data-approve]"),r=e.target.closest("[data-reject]");
 try{if(a){if(!confirm("Bank/merchant statement me UTR, amount aur payer verify kiya? Verify kiye bina approve na karein."))return;await updateDoc(doc(db,"orders",a.dataset.approve),{status:"approved",reviewedAt:Date.now(),reviewedBy:me.uid});await log("payment.approve",a.dataset.approve)}
 if(r){if(!confirm("Order reject karein?"))return;await updateDoc(doc(db,"orders",r.dataset.reject),{status:"rejected",reviewedAt:Date.now(),reviewedBy:me.uid});await log("payment.reject",r.dataset.reject)}
 await payments();await overview()}catch(err){toast(err.message)}
};
async function notices(){const rows=await getAll("notices");renderRows("noticeList",rows,n=>`<div class="item"><strong>${esc(n.text||"Notice")}</strong><button class="danger" data-del-notice="${esc(n.id)}">Delete</button></div>`)}
$("addNotice").onclick=async()=>{const text=$("noticeText").value.trim();if(!text)return toast("Notice likhein");try{await addDoc(collection(db,"notices"),{text,at:Date.now()});await log("notice.create");$("noticeText").value="";await notices();toast("Notice published")}catch(e){toast(e.message)}};
$("noticeList").onclick=async e=>{const b=e.target.closest("[data-del-notice]");if(!b||!confirm("Notice delete karein?"))return;try{await deleteDoc(doc(db,"notices",b.dataset.delNotice));await log("notice.delete",b.dataset.delNotice);await notices()}catch(err){toast(err.message)}};
async function questions(){const rows=await getAll("questions");renderRows("questionList",rows,q=>`<div class="item"><strong>${esc(q.q||"Question")}</strong><small>${esc((q.options||[]).join(" | "))}</small><button class="danger" data-del-question="${esc(q.id)}">Delete</button></div>`)}
$("addQuestion").onclick=async()=>{const q=$("qText").value.trim(),options=[$("qA").value.trim(),$("qB").value.trim(),$("qC").value.trim(),$("qD").value.trim()];if(!q||options.some(x=>!x))return toast("Question aur chaar options bharein");try{await addDoc(collection(db,"questions"),{q,options,correct:+$("qCorrect").value,at:Date.now()});await log("question.create");await questions();toast("Question saved")}catch(e){toast(e.message)}};
$("questionList").onclick=async e=>{const b=e.target.closest("[data-del-question]");if(!b||!confirm("Question delete karein?"))return;try{await deleteDoc(doc(db,"questions",b.dataset.delQuestion));await log("question.delete",b.dataset.delQuestion);await questions()}catch(err){toast(err.message)}};
async function logs(){try{const s=await getDocs(query(collection(db,"adminLogs"),orderBy("at","desc"),limit(100)));const rows=s.docs.map(d=>d.data());renderRows("logList",rows,x=>`<div class="item"><strong>${esc(x.action)}</strong><small>${esc(x.email)} · ${esc(x.detail||"")}</small></div>`)}catch(e){$("logList").innerHTML='<p class="muted">Logs unavailable: '+esc(e.message)+'</p>'}}
