document.addEventListener('DOMContentLoaded', function() {
  const selectDriver = document.getElementById('select-driver');
  const selectResident = document.getElementById('select-resident');
  const selectDrive = document.getElementById('select-drive');
  const output = document.getElementById('output');
  const tableSchedule = document.getElementById('table-schedule');
  const tableInbox = document.getElementById('table-inbox');
  const tableAll = document.getElementById('table-all');

  function appendOutput(txt) {
    const ts = new Date().toISOString();
    output.textContent = `[${ts}] ${txt}\n` + output.textContent;
  }

  async function fetchOptions() {
    try {
      const res = await fetch('/api/transport/options');
      const data = await res.json();

      // populate drivers
      selectDriver.innerHTML = '<option value="" disabled selected>Choose driver</option>';
      data.drivers.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.text = `#${d.id} - ${d.status || ''}`;
        selectDriver.appendChild(opt);
      });

      // populate residents
      selectResident.innerHTML = '<option value="" disabled selected>Choose resident</option>';
      data.residents.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r.id;
        opt.text = `#${r.id} - ${r.name || ''}`;
        selectResident.appendChild(opt);
      });

      // populate drives
      selectDrive.innerHTML = '<option value="" disabled selected>Choose drive</option>';
      data.drives.forEach(dr => {
        const opt = document.createElement('option');
        opt.value = dr.id;
        opt.text = `#${dr.id} - ${dr.datetime || ''}`;
        selectDrive.appendChild(opt);
      });

      // re-init materialize selects
      const elems = document.querySelectorAll('select');
      M.FormSelect.init(elems);

      appendOutput('Options refreshed');
    } catch (e) {
      appendOutput('Failed to fetch options: ' + e.message);
    }
  }

  async function createResident() {
    const name = document.getElementById('new-resident-name').value || null;
    const res = await fetch('/api/transport/create-resident', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const data = await res.json();
    appendOutput('Created resident: ' + JSON.stringify(data));
    await fetchOptions();
  }

  async function createDriver() {
    const status = document.getElementById('new-driver-status').value || null;
    const res = await fetch('/api/transport/create-driver', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    appendOutput('Created driver: ' + JSON.stringify(data));
    await fetchOptions();
  }

  async function createDrive() {
    const driver_id = parseInt(selectDriver.value);
    const location = document.getElementById('new-drive-location').value || null;
    const when = null; // optional time not exposed in UI input for simplicity
    if (!driver_id) { appendOutput('Select a driver first'); return; }
    const res = await fetch('/api/transport/create-drive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ driver_id, when, location })
    });
    const data = await res.json();
    if (res.ok) {
      appendOutput('Created drive: ' + JSON.stringify(data));
      await fetchOptions();
    } else {
      appendOutput('Failed to create drive: ' + JSON.stringify(data));
    }
  }

  async function createStop() {
    const resident_id = parseInt(selectResident.value);
    const drive_id = parseInt(selectDrive.value);
    const street = document.getElementById('new-stop-street').value || null;
    if (!resident_id || !drive_id) { appendOutput('Select resident and drive first'); return; }
    const res = await fetch('/api/transport/create-stop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resident_id, drive_id, street })
    });
    const data = await res.json();
    if (res.ok) {
      appendOutput('Created stop: ' + JSON.stringify(data));
      await fetchOptions();
    } else {
      appendOutput('Failed to create stop: ' + JSON.stringify(data));
    }
  }

  async function showSchedule() {
    const driver_id = parseInt(selectDriver.value);
    if (!driver_id) { appendOutput('Select a driver first'); return; }
    const res = await fetch(`/api/transport/driver-schedule?driver_id=${driver_id}`);
    const data = await res.json();
    tableSchedule.innerHTML = '';
    data.forEach(d => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${d.id}</td><td>${d.datetime}</td><td>${(d.stops||[]).join(', ')}</td>`;
      tableSchedule.appendChild(tr);
    });
    appendOutput('Driver schedule loaded');
  }

  async function showInbox() {
    const resident_id = parseInt(selectResident.value);
    const street = document.getElementById('new-stop-street').value || '';
    if (!resident_id) { appendOutput('Select a resident first'); return; }
    const url = `/api/transport/resident-inbox?resident_id=${resident_id}` + (street ? `&street=${encodeURIComponent(street)}` : '');
    const res = await fetch(url);
    const data = await res.json();
    tableInbox.innerHTML = '';
    data.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${s.id}</td><td>${s.street_name}</td><td>${s.drive_id}</td><td>${s.created_at}</td>`;
      tableInbox.appendChild(tr);
    });
    appendOutput('Resident inbox loaded');
  }

  async function listAll() {
    const res = await fetch('/api/transport/list-all');
    const data = await res.json();
    tableAll.innerHTML = '';
    Object.entries(data).forEach(([key, arr]) => {
      const tr = document.createElement('tr');
      const tdType = document.createElement('td');
      tdType.textContent = key;
      const tdData = document.createElement('td');
      tdData.textContent = JSON.stringify(arr, null, 2);
      tr.appendChild(tdType);
      tr.appendChild(tdData);
      tableAll.appendChild(tr);
    });
    appendOutput('All data loaded');
  }

  // wire buttons
  document.getElementById('btn-create-resident').addEventListener('click', createResident);
  document.getElementById('btn-create-driver').addEventListener('click', createDriver);
  document.getElementById('btn-create-drive').addEventListener('click', createDrive);
  document.getElementById('btn-create-stop').addEventListener('click', createStop);
  document.getElementById('btn-show-schedule').addEventListener('click', showSchedule);
  document.getElementById('btn-show-inbox').addEventListener('click', showInbox);

  // initial load
  fetchOptions();
  listAll();
});