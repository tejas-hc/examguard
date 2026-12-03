const KEY="examguard_v2_state", SESSION="examguard_v2_session";
const defaults={university:{name:"",year:"",campus:""},students:[],exams:[],alerts:[]};
let db=loadDB(), session=JSON.parse(localStorage.getItem(SESSION)||"null"), deviceOnline=true, selectedSeat=null;
const $=id=>document.getElementById(id);
function loadDB(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return structuredClone(defaults)}}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function currentRole(){return session?.role||"admin"}
function activeExam(){return db.exams[0]||null}
function login(email,password,role){
 const valid=role==="admin"?email==="admin@examguard.demo"&&password==="admin123":email==="staff@examguard.demo"&&password==="staff123";
 if(!valid){toast("Incorrect demo credentials for the selected role.");return}
 session={role,name:role==="admin"?"University Admin":"Invigilator Staff"};localStorage.setItem(SESSION,JSON.stringify(session));showApp();
}
function showApp(){
 $("loginView").classList.add("hidden");$("appView").classList.remove("hidden");
 const admin=currentRole()==="admin";document.querySelectorAll(".admin-only").forEach(x=>x.classList.toggle("hidden",!admin));document.querySelectorAll(".staff-only").forEach(x=>x.classList.toggle("hidden",admin));
 $("profileName").textContent=session.name;$("profileRole").textContent=admin?"University administrator":"Invigilator / staff";$("profileAvatar").textContent=admin?"UA":"IS";$("topAvatar").textContent=admin?"UA":"IS";
 navigate("overview");renderAll();
}
function logout(){session=null;localStorage.removeItem(SESSION);$("appView").classList.add("hidden");$("loginView").classList.remove("hidden");$("loginPassword").value=""}
function navigate(page){
 if(currentRole()==="staff"&&["students","exams"].includes(page))page="overview";
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));$("page-"+page).classList.remove("hidden");
 document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
 const titles={overview:["University overview","Manage student records, examinations and integrity alerts."],students:["Student management","Configure your institution and maintain the student register."],exams:["Examination setup","Create examination sessions and allocate student seating."],seating:["Exam hall seating","View allocated students and generate simulated alerts."],alerts:["Alert center","Review, acknowledge and resolve simulated incidents."]};
 $("pageTitle").textContent=titles[page][0];$("pageSubtitle").textContent=titles[page][1];$("crumb").textContent="UNIVERSITY OPERATIONS / "+page.toUpperCase();
 if(page==="seating")renderSeats();
}
document.querySelectorAll(".nav-item").forEach(n=>n.addEventListener("click",()=>navigate(n.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(n=>n.addEventListener("click",()=>navigate(n.dataset.goto)));
$("loginForm").addEventListener("submit",e=>{e.preventDefault();login($("loginEmail").value.trim(),$("loginPassword").value,$("loginRole").value)});
$("logoutBtn").addEventListener("click",logout);
$("universityForm").addEventListener("submit",e=>{e.preventDefault();db.university={name:$("universityName").value.trim(),year:$("academicYear").value.trim(),campus:$("campus").value.trim()};save();renderAll();toast("University details saved.")});
$("studentForm").addEventListener("submit",e=>{
 e.preventDefault();const student={id:Date.now()+Math.random(),name:$("studentName").value.trim(),reg:$("regNo").value.trim(),dept:$("department").value.trim(),year:$("studentYear").value.trim()};
 if(db.students.some(s=>s.reg.toLowerCase()===student.reg.toLowerCase())){toast("That registration number already exists.");return}
 db.students.push(student);save();e.target.reset();renderAll();toast("Student record added.");
});
$("examForm").addEventListener("submit",e=>{
 e.preventDefault();const capacity=Number($("examCapacity").value),exam={id:Date.now(),name:$("examName").value.trim(),subject:$("examSubject").value.trim(),date:$("examDate").value,time:$("examTime").value,hall:$("examHall").value.trim(),capacity,allocations:[]};
 if($("allocationMode").value==="all"){
  const limit=Math.min(db.students.length,capacity,80);
  exam.allocations=db.students.slice(0,limit).map((s,i)=>({...s,seat:String.fromCharCode(65+Math.floor(i/10))+(i%10+1)}));
  if(db.students.length>capacity)toast(`Capacity is ${capacity}; only the first ${capacity} students were allocated.`);
 }
 db.exams.unshift(exam);save();renderAll();e.target.reset();$("examCapacity").value=80;$("examHall").value="Hall 01";toast("Examination created and seats allocated.");navigate("seating");
});
$("studentSearch").addEventListener("input",renderStudents);
function renderStudents(){
 const q=$("studentSearch").value.toLowerCase();const items=db.students.filter(s=>(s.name+" "+s.reg+" "+s.dept).toLowerCase().includes(q));
 $("studentRows").innerHTML=items.length?items.map(s=>`<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.reg)}</td><td>${esc(s.dept)}</td><td>${esc(s.year||"—")}</td><td><button class="action-btn" data-remove="${s.id}">Remove</button></td></tr>`).join(""):'<tr><td class="table-empty" colspan="5">No student records found. Add students using the form above.</td></tr>';
 $("studentRows").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{db.students=db.students.filter(s=>String(s.id)!==b.dataset.remove);db.exams.forEach(ex=>ex.allocations=ex.allocations.filter(a=>String(a.id)!==b.dataset.remove));save();renderAll();toast("Student record removed.")}));
}
function renderExams(){
 $("examRows").innerHTML=db.exams.length?db.exams.map(e=>`<tr><td><b>${esc(e.name)}</b></td><td>${esc(e.subject)}</td><td>${esc(e.date)} · ${esc(e.time)}</td><td>${esc(e.hall)}</td><td>${e.allocations.length}/${e.capacity}</td></tr>`).join(""):'<tr><td colspan="5" class="table-empty">No examinations created yet.</td></tr>';
}
function renderSeats(){
 const ex=activeExam(),map=$("seatMap");map.innerHTML="";
 $("seatHallTitle").textContent=ex?`${ex.hall} seating plan`:"Hall 01 seating plan";
 $("seatExamInfo").textContent=ex?`${ex.name} · ${ex.subject} · ${ex.date}`:"Rows A–H · Seats 1–10";
 const alloc=ex?.allocations||[];$("seatOccupancy").textContent=`${alloc.length} students allocated`;
 const letters="ABCDEFGH";
 map.appendChild(document.createElement("div"));
 for(let n=1;n<=10;n++){let l=document.createElement("div");l.className="row-label";l.textContent=n;map.appendChild(l)}
 letters.split("").forEach(row=>{let l=document.createElement("div");l.className="row-label";l.textContent=row;map.appendChild(l);
  for(let n=1;n<=10;n++){let id=row+n,btn=document.createElement("button");btn.className="seat";btn.textContent=n;
   const student=alloc.find(a=>a.seat===id),active=db.alerts.find(a=>a.seat===id&&a.status!=="Resolved"),resolved=db.alerts.some(a=>a.seat===id&&a.status==="Resolved");
   if(active)btn.classList.add("flagged");else if(resolved)btn.classList.add("resolved-seat");
   btn.title=student?`${student.name} · ${student.reg}`:`${row} ${n} · Unallocated`;
   btn.addEventListener("click",()=>{$("selectedSeat").textContent=student?`${student.name} · ${student.reg} · ${id}`:id;selectedSeat=id});map.appendChild(btn)
  }
 });
}
function simulate(){
 if(!deviceOnline){toast("Simulation engine is offline. Bring it online first.");return}
 const ex=activeExam(),alloc=ex?.allocations||[],row="ABCDEFGH"[Math.floor(Math.random()*8)],seatNo=Math.floor(Math.random()*10)+1,seat=row+seatNo;
 const student=alloc.find(a=>a.seat===seat);
 const types=["Possible unauthorized device use (sample)","Repeated desk-side movement (sample)","Unapproved communication (sample)","Suspicious activity pattern (sample)"];
 db.alerts.unshift({id:Date.now(),event:types[Math.floor(Math.random()*types.length)],seat,row,seatNo,hall:ex?.hall||"Hall 01",student:student?.name||"No student allocated",reg:student?.reg||"—",time:new Date().toLocaleString(),status:"Pending"});
 save();renderAll();toast("Possible malpractice activity detected!");
}
$("simulateBtn").addEventListener("click",simulate);
$("deviceToggle").addEventListener("click",()=>{deviceOnline=!deviceOnline;$("deviceStatus").classList.toggle("offline",!deviceOnline);$("deviceStatus").innerHTML=`<i></i> ${deviceOnline?"Online":"Offline"}`;$("deviceToggle").textContent=deviceOnline?"Set simulation device offline":"Set simulation device online";toast(`Simulation engine ${deviceOnline?"online":"offline"}.`)});
function updateAlert(id,status){const a=db.alerts.find(x=>x.id===id);if(a){a.status=status;save();renderAll();toast(`Alert ${status.toLowerCase()}.`)}}
function renderAlerts(){
 const pending=db.alerts.filter(a=>a.status!=="Resolved"),latest=pending[0]||db.alerts[0];
 $("latestBanner").innerHTML=latest?`<div class="banner-icon">!</div><div><b>Possible malpractice activity detected!</b><p>${esc(latest.event)} · ${esc(latest.hall)}, Row ${latest.row}, Seat ${latest.seatNo}</p></div><span class="banner-time">${esc(latest.time)}</span>`:'<div class="banner-icon">✓</div><div><b>No active alerts</b><p>New simulated events will appear here.</p></div><span class="banner-time">—</span>';
 $("alertRows").innerHTML=db.alerts.length?db.alerts.map(a=>`<tr><td>${esc(a.event)}</td><td>${esc(a.hall)} · ${a.seat}</td><td>${esc(a.student)}<br><small>${esc(a.reg)}</small></td><td>${esc(a.time)}</td><td><span class="status ${a.status.toLowerCase()}">${a.status}</span></td><td><div class="action-group">${a.status==="Pending"?`<button class="action-btn" data-id="${a.id}" data-status="Acknowledged">Acknowledge</button>`:""}${a.status!=="Resolved"?`<button class="action-btn resolve" data-id="${a.id}" data-status="Resolved">Mark resolved</button>`:"—"}</div></td></tr>`).join(""):'<tr><td colspan="6" class="table-empty">No alerts yet. Generate a simulated event from the seating plan.</td></tr>';
 $("alertRows").querySelectorAll("[data-id]").forEach(b=>b.addEventListener("click",()=>updateAlert(Number(b.dataset.id),b.dataset.status)));
 $("navCount").textContent=pending.length;
}
$("clearResolved").addEventListener("click",()=>{let n=db.alerts.length;db.alerts=db.alerts.filter(a=>a.status!=="Resolved");save();renderAll();toast(`${n-db.alerts.length} resolved alerts cleared.`)});
function renderAll(){
 $("universityName").value=db.university.name;$("academicYear").value=db.university.year;$("campus").value=db.university.campus;
 $("welcomeUniversity").textContent=db.university.name||"Welcome to ExamGuard";$("overviewUni").textContent=db.university.name||"Not configured";$("overviewExam").textContent=activeExam()?.name||"No exam created";$("overviewCount").textContent=db.students.length;
 $("statStudents").textContent=db.students.length;$("statExams").textContent=db.exams.length;$("statAlerts").textContent=db.alerts.length;$("statPending").textContent=db.alerts.filter(a=>a.status!=="Resolved").length;
 $("studentCountChip").textContent=`${db.students.length} students`;$("studentTotal").textContent=db.students.length;$("deptTotal").textContent=new Set(db.students.map(s=>s.dept)).size;$("studentProgress").style.width=Math.min(100,db.students.length/100*100)+"%";
 renderStudents();renderExams();renderAlerts();renderSeats();
}
if(session&&["admin","staff"].includes(session.role))showApp();else{session=null;localStorage.removeItem(SESSION)}
