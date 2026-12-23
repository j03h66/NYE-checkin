// State management
let guests = [];
let currentFilter = 'all';
let searchQuery = '';

// Load initial state from localStorage
function initApp() {
  const storedGuests = localStorage.getItem('nye_guests');
  if (storedGuests) {
    guests = JSON.parse(storedGuests);
  } else {
    // Fallback default sample list if empty
    guests = getSampleGuests();
    saveToStorage();
  }
  
  lucide.createIcons();
  setupEventListeners();
  renderApp();
}

function saveToStorage() {
  localStorage.setItem('nye_guests', JSON.stringify(guests));
}

function getSampleGuests() {
  return [
    { id: "1", firstName: "Alex", lastName: "Morgan", vip: true, plusOnes: 1, checkedIn: false, checkInTime: null, walkIn: false },
    { id: "2", firstName: "Elena", lastName: "Rostova", vip: true, plusOnes: 0, checkedIn: false, checkInTime: null, walkIn: false },
    { id: "3", firstName: "Marcus", lastName: "Chen", vip: false, plusOnes: 2, checkedIn: false, checkInTime: null, walkIn: false },
    { id: "4", firstName: "Jordan", lastName: "Taylor", vip: false, plusOnes: 0, checkedIn: false, checkInTime: null, walkIn: false },
    { id: "5", firstName: "Sarah", lastName: "Jenkins", vip: true, plusOnes: 1, checkedIn: false, checkInTime: null, walkIn: false },
    { id: "6", firstName: "David", lastName: "Kim", vip: false, plusOnes: 0, checkedIn: false, checkInTime: null, walkIn: false },
  ];
}

// Render Stats, Guest List, etc.
function renderApp() {
  renderStats();
  renderGuestList();
}

function renderStats() {
  const total = guests.length;
  const checkedIn = guests.filter(g => g.checkedIn).length;
  const remaining = total - checkedIn;
  const vipCheckedIn = guests.filter(g => g.vip && g.checkedIn).length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-checked-in').textContent = checkedIn;
  document.getElementById('stat-remaining').textContent = remaining;
  document.getElementById('stat-vip').textContent = vipCheckedIn;
}

function renderGuestList() {
  const listEl = document.getElementById('guest-list');
  const noResultsEl = document.getElementById('no-results');
  const countEl = document.getElementById('results-count');
  
  listEl.innerHTML = '';

  // Filter guests
  const filtered = guests.filter(guest => {
    const fullName = `${guest.firstName} ${guest.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (currentFilter === 'checked') return guest.checkedIn;
    if (currentFilter === 'not-checked') return !guest.checkedIn;
    if (currentFilter === 'vip') return guest.vip;
    
    return true;
  });

  // Sort: Checked in status (unchecked first or alpha)
  // Here sorting unchecked first, then alphabetically by last name
  filtered.sort((a, b) => {
    if (a.checkedIn !== b.checkedIn) {
      return a.checkedIn ? 1 : -1; // Unchecked first
    }
    return `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`);
  });

  countEl.textContent = `Showing ${filtered.length} of ${guests.length} guest${guests.length === 1 ? '' : 's'}`;

  if (filtered.length === 0) {
    noResultsEl.classList.remove('hidden');
    listEl.classList.add('hidden');
  } else {
    noResultsEl.classList.add('hidden');
    listEl.classList.remove('hidden');

    filtered.forEach(guest => {
      const li = document.createElement('li');
      li.className = `guest-row ${guest.checkedIn ? 'checked-in' : ''}`;
      li.dataset.id = guest.id;

      const vipBadge = guest.vip ? `<span class="badge badge-vip"><i data-lucide="crown"></i> VIP</span>` : '';
      const walkInBadge = guest.walkIn ? `<span class="badge badge-walkin">Walk-in</span>` : '';
      const plusOnesText = guest.plusOnes > 0 ? `• +${guest.plusOnes} guest${guest.plusOnes > 1 ? 's' : ''}` : '';
      const timeText = guest.checkedIn && guest.checkInTime ? `• In at ${new Date(guest.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : '';

      li.innerHTML = `
        <div class="guest-info">
          <div class="guest-details">
            <span class="guest-name">${guest.firstName} ${guest.lastName}</span>
            <div class="guest-meta">
              ${vipBadge}
              ${walkInBadge}
              <span>${plusOnesText} ${timeText}</span>
            </div>
          </div>
        </div>
        <div class="check-in-toggle-container">
          <label class="check-in-switch ${guest.checkedIn ? 'is-checked' : ''}">
            <input type="checkbox" class="checkin-checkbox" ${guest.checkedIn ? 'checked' : ''}>
            <span class="switch-indicator"></span>
            <span class="switch-text">${guest.checkedIn ? 'Checked In' : 'Sign In'}</span>
          </label>
        </div>
      `;

      // Event listener for checking in/out
      const checkbox = li.querySelector('.checkin-checkbox');
      checkbox.addEventListener('change', (e) => {
        toggleCheckIn(guest.id, e.target.checked);
      });

      listEl.appendChild(li);
    });
    
    lucide.createIcons();
  }
}

function toggleCheckIn(id, isChecked) {
  const guest = guests.find(g => g.id === id);
  if (guest) {
    guest.checkedIn = isChecked;
    guest.checkInTime = isChecked ? new Date().toISOString() : null;
    saveToStorage();
    renderApp();
  }
}

// Event Setup
function setupEventListeners() {
  const searchInput = document.getElementById('guest-search');
  const clearBtn = document.getElementById('clear-search');
  const toggleAdminBtn = document.getElementById('toggle-admin-btn');
  const closeAdminBtn = document.getElementById('close-admin-btn');
  const adminSection = document.getElementById('admin-section');
  
  // Search
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderGuestList();
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    searchInput.focus();
    renderGuestList();
  });

  // Filter Pills
  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', (e) => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentFilter = pill.dataset.filter;
      renderGuestList();
    });
  });

  // Toggle Admin Panel
  const toggleAdmin = () => adminSection.classList.toggle('hidden');
  toggleAdminBtn.addEventListener('click', toggleAdmin);
  closeAdminBtn.addEventListener('click', toggleAdmin);

  // Walk-in Modal
  const walkinModal = document.getElementById('walkin-modal');
  const addWalkinBtn = document.getElementById('add-walkin-btn');
  const addMatchingWalkinBtn = document.getElementById('add-matching-walkin');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const cancelWalkinBtn = document.getElementById('cancel-walkin-btn');
  const walkinForm = document.getElementById('walkin-form');

  const openModal = () => {
    walkinModal.classList.remove('hidden');
    // Pre-fill search text if any
    if (searchQuery) {
      const parts = searchQuery.trim().split(/\s+/);
      document.getElementById('walkin-first').value = parts[0] || '';
      document.getElementById('walkin-last').value = parts.slice(1).join(' ') || '';
    }
    document.getElementById('walkin-first').focus();
  };

  const closeModal = () => {
    walkinModal.classList.add('hidden');
    walkinForm.reset();
  };

  addWalkinBtn.addEventListener('click', openModal);
  addMatchingWalkinBtn.addEventListener('click', openModal);
  closeModalBtn.addEventListener('click', closeModal);
  cancelWalkinBtn.addEventListener('click', closeModal);

  walkinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = document.getElementById('walkin-first').value.trim();
    const last = document.getElementById('walkin-last').value.trim();
    const isVip = document.getElementById('walkin-vip').checked;
    const immediateCheckin = document.getElementById('walkin-checkin').checked;
    const plusOnes = parseInt(document.getElementById('walkin-plus-ones').value, 10) || 0;

    if (first && last) {
      const newGuest = {
        id: Date.now().toString(),
        firstName: first,
        lastName: last,
        vip: isVip,
        plusOnes: plusOnes,
        checkedIn: immediateCheckin,
        checkInTime: immediateCheckin ? new Date().toISOString() : null,
        walkIn: true
      };
      
      guests.push(newGuest);
      saveToStorage();
      closeModal();
      renderApp();
    }
  });

  // CSV Import Drag and Drop
  const dropArea = document.getElementById('drop-area');
  const fileInput = document.getElementById('csv-file-input');

  dropArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropArea.classList.add('dragover');
  });

  dropArea.addEventListener('dragleave', () => {
    dropArea.classList.remove('dragover');
  });

  dropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    dropArea.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      handleCsvFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleCsvFile(e.target.files[0]);
    }
  });

  // Sample CSV Demo button
  document.getElementById('load-sample-btn').addEventListener('click', () => {
    if (confirm('Load sample guests? This will add demonstration names.')) {
      guests = getSampleGuests();
      saveToStorage();
      renderApp();
    }
  });

  // Export CSV
  document.getElementById('export-csv-btn').addEventListener('click', exportToCsv);

  // Reset Checkins
  document.getElementById('reset-attendance-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to un-check everyone?')) {
      guests.forEach(g => {
        g.checkedIn = false;
        g.checkInTime = null;
      });
      saveToStorage();
      renderApp();
    }
  });

  // Wipe All Data
  document.getElementById('clear-all-data-btn').addEventListener('click', () => {
    if (confirm('Danger: This deletes ALL guests. Are you sure?')) {
      guests = [];
      saveToStorage();
      renderApp();
    }
  });
}

// Parse CSV logic
function handleCsvFile(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const text = e.target.result;
    parseCsv(text);
  };
  reader.readAsText(file);
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/);
  if (lines.length < 2) return;

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const newGuests = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const values = lines[i].split(',').map(v => v.trim());
    
    // Attempt standard indices or header mapping
    let first = values[0] || '';
    let last = values[1] || '';
    let vip = false;
    let plusOnes = 0;

    // Smart header check
    const vipIdx = headers.indexOf('vip');
    if (vipIdx !== -1 && values[vipIdx]) {
      vip = ['yes', 'true', '1', 'y', 'vip'].includes(values[vipIdx].toLowerCase());
    }
    
    const plusIdx = headers.findIndex(h => h.includes('plus') || h.includes('guest'));
    if (plusIdx !== -1 && values[plusIdx]) {
      plusOnes = parseInt(values[plusIdx], 10) || 0;
    }

    if (first) {
      newGuests.push({
        id: `csv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        firstName: first,
        lastName: last,
        vip: vip,
        plusOnes: plusOnes,
        checkedIn: false,
        checkInTime: null,
        walkIn: false
      });
    }
  }

  if (newGuests.length > 0) {
    if (confirm(`Imported ${newGuests.length} guests. Append to current list? (Cancel to replace entire list)`)) {
      guests = [...guests, ...newGuests];
    } else {
      guests = newGuests;
    }
    saveToStorage();
    renderApp();
    alert(`Successfully loaded ${newGuests.length} guests!`);
  }
}

// Export CSV
function exportToCsv() {
  const headers = ['First Name', 'Last Name', 'VIP', 'Plus Ones', 'Checked In', 'Check In Time', 'Walk In'];
  const rows = guests.map(g => [
    g.firstName,
    g.lastName,
    g.vip ? 'Yes' : 'No',
    g.plusOnes,
    g.checkedIn ? 'Yes' : 'No',
    g.checkInTime ? new Date(g.checkInTime).toLocaleString() : '',
    g.walkIn ? 'Yes' : 'No'
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.map(val => `"${val}"`).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `nye-attendance-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', initApp);
