const SERVICES = [
  { code: "REG", name: "Registrar", desc: "Transcripts & records" },
  { code: "FIN", name: "Cashier", desc: "Payments & receipts" },
  { code: "IT",  name: "IT Helpdesk", desc: "Account & Wi-Fi support" }
];
const KEY = "quickqueue_data";
let records = [];

try { records = JSON.parse(localStorage.getItem(KEY)) || []; } catch { records = []; }
const save = () => localStorage.setItem(KEY, JSON.stringify(records));

const $ = (id) => document.getElementById(id);


SERVICES.forEach(s => {
  $("srv").innerHTML += `<option value="${s.code}">${s.name}</option>`;
  $("service-list").innerHTML += `
    <div class="srv-box">
      <strong>${s.name} (${s.code})</strong><p>${s.desc}</p>
      <button type="button" class="sm" onclick="$('srv').value='${s.code}';$('name').focus()">Select</button>
    </div>`;
});


$("q-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const code = $("srv").value, name = $("name").value.trim(), uid = $("uid").value.trim();
  $("err").textContent = "";

  if (!code || name.length < 2 || !uid) {
    $("err").textContent = "Please complete all fields with valid details.";
    return;
  }
  if (records.some(r => r.uid === uid && r.code === code && ["Waiting", "Serving"].includes(r.status))) {
    $("err").textContent = "Duplicate active ticket for this ID and service.";
    return;
  }

  const num = `${code}-${String(records.filter(r => r.code === code).length + 1).padStart(3, "0")}`;
  const srvName = SERVICES.find(s => s.code === code).name;
  const ticket = { id: Date.now(), num, code, srvName, name, uid, status: "Waiting" };

  records.unshift(ticket);
  save();
  $("q-form").reset();
  $("confirm").classList.remove("hidden");
  $("confirm-text").textContent = `Ticket ${num} issued to ${name} (${uid}) for ${srvName} — Status: Waiting`;
  flash(`Created ${num}`);
  render();
});


function setStatus(id, status) {
  const item = records.find(r => r.id === id);
  if (!item) return;
  if (status === "Cancelled" && !confirm(`Cancel ticket ${item.num}?`)) return;
  item.status = status;
  save();
  flash(`${item.num} marked as ${status}`);
  render();
}

function flash(text) {
  $("msg").textContent = text;
  $("msg").classList.remove("hidden");
}


function render() {
  $("c-wait").textContent = records.filter(r => r.status === "Waiting").length;
  $("c-serv").textContent = records.filter(r => r.status === "Serving").length;
  $("c-done").textContent = records.filter(r => r.status === "Completed").length;

  const q = $("search").value.toLowerCase(), f = $("filter").value;
  const list = records.filter(r =>
    (f === "ALL" || r.status === f) &&
    (r.num.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.uid.toLowerCase().includes(q))
  );

  $("empty").classList.toggle("hidden", list.length > 0);
  $("tbody").innerHTML = list.map(r => `
    <tr>
      <td><strong>${r.num}</strong></td>
      <td>${r.srvName}</td>
      <td>${r.name} (${r.uid})</td>
      <td>${r.status}</td>
      <td>
        ${r.status === "Waiting" ? `<button class="sm" onclick="setStatus(${r.id},'Serving')">Serve</button>` : ""}
        ${r.status === "Serving" ? `<button class="sm" onclick="setStatus(${r.id},'Completed')">Complete</button>` : ""}
        ${["Waiting","Serving"].includes(r.status) ? `<button class="sm danger" onclick="setStatus(${r.id},'Cancelled')">Cancel</button>` : "-"}
      </td>
    </tr>`).join("");
}

$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);
render();