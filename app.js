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
      document.querySelectorAll('.pill').forEach
