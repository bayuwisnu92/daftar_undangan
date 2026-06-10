// State Management
let guests = [];
let maxLimit = 500;
let activeFilter = 'all';
let searchTerm = '';
let deleteGuestIdTarget = null;

// DOM Elements
const guestForm = document.getElementById('guestForm');
const guestNameInput = document.getElementById('guestName');
const guestPhoneInput = document.getElementById('guestPhone');
const editGuestIdInput = document.getElementById('editGuestId');
const btnSubmitGuest = document.getElementById('btnSubmitGuest');
const btnCancelEdit = document.getElementById('btnCancelEdit');
const formCard = document.getElementById('formCard');
const formTitle = document.getElementById('formTitle');
const formSubtitle = document.getElementById('formSubtitle');

// Stats Elements
const currentGuestCountEl = document.getElementById('currentGuestCount');
const maxLimitTextEl = document.getElementById('maxLimitText');
const maleCountEl = document.getElementById('maleCount');
const femaleCountEl = document.getElementById('femaleCount');
const maleRatioBar = document.getElementById('maleRatioBar');
const femaleRatioBar = document.getElementById('femaleRatioBar');
const familyCountEl = document.getElementById('familyCount');
const friendCountEl = document.getElementById('friendCount');
const limitProgressCircle = document.getElementById('limitProgressCircle');
const limitLabel = document.getElementById('limitLabel');
const maleListCount = document.getElementById('maleListCount');
const femaleListCount = document.getElementById('femaleListCount');

// List Containers
const maleGuestList = document.getElementById('maleGuestList');
const femaleGuestList = document.getElementById('femaleGuestList');

// Search & Filter Elements
const searchGuestInput = document.getElementById('searchGuest');
const btnClearSearch = document.getElementById('btnClearSearch');
const filterBtns = document.querySelectorAll('.filter-btn');

// Modals & Backdrops
const limitModal = document.getElementById('limitModal');
const alertModal = document.getElementById('alertModal');
const confirmModal = document.getElementById('confirmModal');
const btnEditLimit = document.getElementById('btnEditLimit');
const btnCloseLimitModal = document.getElementById('btnCloseLimitModal');
const btnCancelLimitModal = document.getElementById('btnCancelLimitModal');
const btnSaveLimit = document.getElementById('btnSaveLimit');
const inputMaxLimit = document.getElementById('inputMaxLimit');
const btnCloseAlertModal = document.getElementById('btnCloseAlertModal');
const btnOkAlertModal = document.getElementById('btnOkAlertModal');
const alertMaxLimitText = document.getElementById('alertMaxLimitText');
const btnCloseConfirmModal = document.getElementById('btnCloseConfirmModal');
const btnCancelConfirmModal = document.getElementById('btnCancelConfirmModal');
const btnConfirmDelete = document.getElementById('btnConfirmDelete');
const deleteTargetName = document.getElementById('deleteTargetName');

// Error Elements
const nameError = document.getElementById('nameError');
const phoneError = document.getElementById('phoneError');
const limitError = document.getElementById('limitError');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  render();
  setupEventListeners();
  // Initial Lucide Icons activation
  lucide.createIcons();
});

// Load data from localStorage
function loadData() {
  const storedGuests = localStorage.getItem('wedding_guests');
  if (storedGuests) {
    guests = JSON.parse(storedGuests);
  } else {
    guests = [];
  }

  const storedLimit = localStorage.getItem('wedding_guest_limit');
  if (storedLimit) {
    maxLimit = parseInt(storedLimit, 10);
  } else {
    maxLimit = 500;
  }
}

// Save data to localStorage
function saveData() {
  localStorage.setItem('wedding_guests', JSON.stringify(guests));
  localStorage.setItem('wedding_guest_limit', maxLimit.toString());
}

// Helper: Format Phone Number to WA Standard (62...)
function formatPhoneForWA(phone) {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, '');
  
  // Convert leading '0' to '62'
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  }
  
  // If no prefix and not empty, assume Indonesian and prepended with '62'
  if (!cleaned.startsWith('62') && cleaned.length > 0) {
    cleaned = '62' + cleaned;
  }
  
  return cleaned;
}

// Helper: Build WhatsApp Invitation Link
function buildWhatsAppLink(phone, name) {
  const formattedPhone = formatPhoneForWA(phone);
  const digitalInvitationUrl = `https://bayuwisnu92.github.io/undangan_digital_bayu/?to=${encodeURIComponent(name)}`;
  
  const message = `Halo *${name}*, 

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami. 

Detail informasi acara serta undangan digital dapat diakses melalui tautan di bawah ini:
${digitalInvitationUrl}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kami.

Terima kasih.`;

  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}

// UI Render Function
function render() {
  // 1. Render Lists with Search & Filter Applied
  const filteredGuests = guests.filter(guest => {
    // Filter Category
    const categoryMatches = activeFilter === 'all' || guest.category === activeFilter;
    
    // Filter Search
    const searchMatches = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          guest.phone.includes(searchTerm);
                          
    return categoryMatches && searchMatches;
  });

  const maleGuests = filteredGuests.filter(guest => guest.side === 'laki-laki');
  const femaleGuests = filteredGuests.filter(guest => guest.side === 'perempuan');

  // Render Male List
  renderListContainer(maleGuestList, maleGuests, 'laki-laki');
  // Render Female List
  renderListContainer(femaleGuestList, femaleGuests, 'perempuan');

  // 2. Render Statistics
  const totalGuests = guests.length;
  currentGuestCountEl.textContent = totalGuests;
  maxLimitTextEl.textContent = maxLimit;
  limitLabel.textContent = `Limit: ${maxLimit}`;
  
  // Circular Progress bar (circumference is 213.63 for r=34)
  const circumference = 213.63;
  const ratio = totalGuests > 0 ? Math.min(totalGuests / maxLimit, 1) : 0;
  const strokeDashoffset = circumference - (ratio * circumference);
  limitProgressCircle.style.strokeDashoffset = strokeDashoffset;
  
  // Gender stats
  const totalMale = guests.filter(g => g.side === 'laki-laki').length;
  const totalFemale = guests.filter(g => g.side === 'perempuan').length;
  maleCountEl.innerHTML = `${totalMale} <span class="unit">tamu</span>`;
  femaleCountEl.innerHTML = `${totalFemale} <span class="unit">tamu</span>`;
  
  // Set List Header Counts
  maleListCount.textContent = maleGuests.length;
  femaleListCount.textContent = femaleGuests.length;

  const totalGender = totalMale + totalFemale;
  const malePercentage = totalGender > 0 ? (totalMale / totalGender) * 100 : 0;
  const femalePercentage = totalGender > 0 ? (totalFemale / totalGender) * 100 : 0;
  
  maleRatioBar.style.width = `${malePercentage}%`;
  femaleRatioBar.style.width = `${femalePercentage}%`;

  // Category stats
  const familyCount = guests.filter(g => g.category === 'keluarga').length;
  const friendCount = guests.filter(g => g.category === 'teman').length;
  familyCountEl.textContent = familyCount;
  friendCountEl.textContent = friendCount;

  // Re-run Lucide Icons to bind newly rendered nodes
  lucide.createIcons();
}

// Render dynamic guest items to column
function renderListContainer(container, guestArray, side) {
  if (guestArray.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="mail-open" class="empty-icon"></i>
        <p>${searchTerm ? 'Tamu tidak ditemukan.' : 'Belum ada tamu di daftar ini.'}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = guestArray.map(guest => {
    const waLink = buildWhatsAppLink(guest.phone, guest.name);
    const badgeClass = guest.category === 'keluarga' ? 'badge-family' : 'badge-friend';
    
    return `
      <div class="guest-card" id="guest-${guest.id}">
        <div class="guest-details-wrapper">
          <div class="guest-main-info">
            <span class="guest-name" title="${guest.name}">${escapeHTML(guest.name)}</span>
            <span class="badge ${badgeClass}">${guest.category}</span>
          </div>
          <div class="guest-phone-wrapper">
            <i data-lucide="phone"></i>
            <span>${escapeHTML(guest.phone)}</span>
          </div>
        </div>
        <div class="guest-actions">
          <a href="${waLink}" target="_blank" class="btn-wa-share" title="Bagikan Undangan lewat WA">
            <i data-lucide="message-square"></i> WA
          </a>
          <button class="btn-action btn-edit" onclick="startEditGuest('${guest.id}')" title="Edit Tamu">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="btn-action btn-delete" onclick="promptDeleteGuest('${guest.id}')" title="Hapus Tamu">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Safe HTML Escaper
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Event Listeners setup
function setupEventListeners() {
  // Form submission
  guestForm.addEventListener('submit', handleFormSubmit);

  // Search Input
  searchGuestInput.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    btnClearSearch.style.display = searchTerm ? 'flex' : 'none';
    render();
  });

  // Clear Search button
  btnClearSearch.addEventListener('click', () => {
    searchGuestInput.value = '';
    searchTerm = '';
    btnClearSearch.style.display = 'none';
    render();
  });

  // Filter Buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter');
      render();
    });
  });

  // Cancel edit button
  btnCancelEdit.addEventListener('click', resetForm);

  // Limit Modal Triggers
  btnEditLimit.addEventListener('click', () => {
    inputMaxLimit.value = maxLimit;
    limitError.style.display = 'none';
    openModal(limitModal);
  });

  btnCloseLimitModal.addEventListener('click', () => closeModal(limitModal));
  btnCancelLimitModal.addEventListener('click', () => closeModal(limitModal));
  btnSaveLimit.addEventListener('click', saveMaxLimitSetting);

  // Alert Modal triggers
  btnCloseAlertModal.addEventListener('click', () => closeModal(alertModal));
  btnOkAlertModal.addEventListener('click', () => closeModal(alertModal));

  // Delete Confirm Modal triggers
  btnCloseConfirmModal.addEventListener('click', () => closeModal(confirmModal));
  btnCancelConfirmModal.addEventListener('click', () => closeModal(confirmModal));
  btnConfirmDelete.addEventListener('click', executeDeleteGuest);
}

// Open Modal helper
function openModal(modalEl) {
  modalEl.classList.add('active');
}

// Close Modal helper
function closeModal(modalEl) {
  modalEl.classList.remove('active');
}

// Save Max Limit Setting from Modal
function saveMaxLimitSetting() {
  const val = parseInt(inputMaxLimit.value, 10);
  
  if (isNaN(val) || val < 1) {
    limitError.textContent = "Batas kuota minimal adalah 1.";
    limitError.style.display = "block";
    return;
  }
  
  if (val < guests.length) {
    limitError.textContent = `Batas kuota tidak boleh kurang dari jumlah tamu saat ini (${guests.length} tamu).`;
    limitError.style.display = "block";
    return;
  }

  maxLimit = val;
  saveData();
  render();
  closeModal(limitModal);
}

// Form Validation and submission handler
function handleFormSubmit(e) {
  e.preventDefault();
  
  const name = guestNameInput.value.trim();
  const phone = guestPhoneInput.value.trim();
  const side = document.querySelector('input[name="guestSide"]:checked').value;
  const category = document.querySelector('input[name="guestCategory"]:checked').value;
  const editId = editGuestIdInput.value;

  let isValid = true;

  // Name validation
  if (!name) {
    nameError.style.display = 'block';
    isValid = false;
  } else {
    nameError.style.display = 'none';
  }

  // Phone validation (simple pattern checking: must be numbers, min 7 digits)
  const phoneDigitsOnly = phone.replace(/\D/g, '');
  if (!phone || phoneDigitsOnly.length < 7) {
    phoneError.style.display = 'block';
    isValid = false;
  } else {
    phoneError.style.display = 'none';
  }

  if (!isValid) return;

  // If we are ADDING a guest (not editing) and we hit the limit, block
  if (!editId && guests.length >= maxLimit) {
    alertMaxLimitText.textContent = maxLimit;
    openModal(alertModal);
    return;
  }

  if (editId) {
    // Edit mode
    const index = guests.findIndex(g => g.id === editId);
    if (index !== -1) {
      guests[index] = {
        ...guests[index],
        name,
        phone,
        side,
        category
      };
    }
  } else {
    // Add mode
    const newGuest = {
      id: Date.now().toString(),
      name,
      phone,
      side,
      category
    };
    guests.push(newGuest);
  }

  saveData();
  resetForm();
  render();
}

// Populate form with guest data for editing
window.startEditGuest = function(id) {
  const guest = guests.find(g => g.id === id);
  if (!guest) return;

  editGuestIdInput.value = guest.id;
  guestNameInput.value = guest.name;
  guestPhoneInput.value = guest.phone;

  // Set radios
  document.getElementById(`sideMale`).checked = guest.side === 'laki-laki';
  document.getElementById(`sideFemale`).checked = guest.side === 'perempuan';
  document.getElementById(`catFamily`).checked = guest.category === 'keluarga';
  document.getElementById(`catFriend`).checked = guest.category === 'teman';

  // UI state change to Edit Mode
  formCard.classList.add('edit-mode-active');
  formTitle.innerHTML = `<i data-lucide="edit" class="title-icon"></i>Edit Data Tamu`;
  formSubtitle.textContent = "Perbarui data tamu undangan terpilih.";
  btnSubmitGuest.innerHTML = `<span>Update Tamu</span> <i data-lucide="check"></i>`;
  btnCancelEdit.style.display = 'inline-flex';
  
  // Re-run Lucide on form title
  lucide.createIcons();

  // Scroll form into view (helpful on mobile)
  formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// Reset form to add mode
function resetForm() {
  guestForm.reset();
  editGuestIdInput.value = '';
  
  // Hide validation errors
  nameError.style.display = 'none';
  phoneError.style.display = 'none';

  // Restore radios to defaults
  document.getElementById(`sideMale`).checked = true;
  document.getElementById(`catFamily`).checked = true;

  // Restore UI state
  formCard.classList.remove('edit-mode-active');
  formTitle.innerHTML = `<i data-lucide="user-plus" class="title-icon"></i>Tambah Tamu Baru`;
  formSubtitle.textContent = "Masukkan informasi tamu undangan secara detail.";
  btnSubmitGuest.innerHTML = `<span>Simpan Tamu</span> <i data-lucide="save"></i>`;
  btnCancelEdit.style.display = 'none';
  
  // Re-run Lucide on form title
  lucide.createIcons();
}

// Trigger Delete Confirmation Modal
window.promptDeleteGuest = function(id) {
  const guest = guests.find(g => g.id === id);
  if (!guest) return;

  deleteGuestIdTarget = id;
  deleteTargetName.textContent = guest.name;
  openModal(confirmModal);
};

// Execute delete after confirmation
function executeDeleteGuest() {
  if (deleteGuestIdTarget) {
    guests = guests.filter(g => g.id !== deleteGuestIdTarget);
    saveData();
    render();
    
    // If deleted guest was currently being edited, reset the form
    if (editGuestIdInput.value === deleteGuestIdTarget) {
      resetForm();
    }
  }
  closeModal(confirmModal);
  deleteGuestIdTarget = null;
}
