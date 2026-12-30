/** Tiện ích dùng chung cho mọi màn hình. */
const VEHICLE_PLACEHOLDER = '/static/img/vehicle-placeholder.svg';
let modalHideTimer = null;
const PVMIS_THEME_KEY = 'pvmis_theme_v1';

function currentTheme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function themeToggleMarkup(extraClasses = '') {
    const lightMode = currentTheme() === 'light';
    const nextLabel = lightMode ? 'Bật giao diện tối' : 'Bật giao diện sáng';
    return `<button type="button" data-theme-toggle onclick="toggleTheme()" aria-label="${nextLabel}" title="${nextLabel}" class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 ${extraClasses}"><i class="fa-solid ${lightMode ? 'fa-moon' : 'fa-sun'}"></i><span class="hidden sm:inline">${lightMode ? 'Dark mode' : 'Light mode'}</span></button>`;
}

function toggleTheme() {
    const nextTheme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    try {
        localStorage.setItem(PVMIS_THEME_KEY, nextTheme);
    } catch (error) {
        showToast("Không thể lưu lựa chọn giao diện trên thiết bị này.", "error");
    }
    renderApp();
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

function preserveUserText(value) {
    return `<span data-pvmis-no-translate="true">${escapeHTML(value ?? '')}</span>`;
}

// Translate only the built-in sample copy when it is rendered. Stored records
// remain untouched, and custom names or notes continue to display as entered.
const EN_STORED_SAMPLE_TEXT = Object.freeze({
    'Thay dầu nhớt máy tổng hợp & Dầu láp': 'Synthetic Engine Oil & Gear Oil Change',
    'Yêu cầu thay nhớt Motul Scooter Expert': 'Request a Motul Scooter Expert oil change',
    'Bảo dưỡng định kỳ cấp lớn 40.000 KM': 'Major 40,000 km Scheduled Maintenance',
    'Kiểm tra má phanh, lọc gió động cơ, bugi': 'Inspect brake pads, engine air filter, and spark plugs',
    'Bảo dưỡng hệ thống làm mát Pin & Điều hòa': 'Battery Cooling and A/C System Maintenance',
    'Cập nhật phần mềm ECU phiên bản mới': 'Update to the latest ECU software',
    'Thay bộ lốp Michelin Primacy 4': 'Replace Michelin Primacy 4 Tires',
    'Cân bằng động và chỉnh chụm bánh lái': 'Wheel Balancing and Alignment',
    'Bảo dưỡng định kỳ mốc 10.000 km': '10,000 km Scheduled Maintenance',
    'Thay nhớt máy, vệ sinh nồi xe, lọc gió': 'Change engine oil, service the scooter CVT, and replace the air filter',
    'Thay cặp lốp Michelin City Grip Pro': 'Replace the Michelin City Grip Pro tire pair',
    'Đại lý Michelin': 'Michelin Dealer',
    'Bao gồm van vòi và công lắp đặt cân vành': 'Includes valves, installation, and wheel balancing',
    'Thay dầu động cơ & Lọc nhớt chính hãng': 'Genuine Engine Oil & Oil Filter Change',
    'Dầu động cơ Castrol Magnatec 5W-30': 'Castrol Magnatec 5W-30 engine oil',
    'Bảo dưỡng 15.000 KM & Vệ sinh phanh tái sinh': '15,000 km Maintenance & Regenerative Brake Cleaning',
    'Xe hoạt động ổn định, pin SOH 99%': 'Vehicle operating normally; battery SOH 99%',
    'Thay ắc quy Varta Silver Dynamic AGM': 'Replace Varta Silver Dynamic AGM Battery',
    'Ắc quy 24/7': 'Battery 24/7',
    'Bảo hành 24 tháng chính hãng': '24-month manufacturer warranty',
    'Thay dầu động cơ xe máy': 'Motorcycle Engine Oil Change',
    'Bảo dưỡng toàn bộ nồi xe tay ga': 'Full Scooter CVT Service',
    'Thay dầu máy ô tô cao cấp': 'Premium Car Engine Oil Change',
    'Bảo dưỡng hệ thống điều hòa ô tô': 'Car A/C System Maintenance',
    'Cân chỉnh góc đặt bánh xe điện tử': 'Electronic Wheel Alignment',
    'Kiểm tra tổng quát hệ thống pin xe điện': 'Electric Vehicle Battery System Inspection'
});

function displayStoredText(value) {
    const text = String(value ?? '');
    return preserveUserText(currentLanguage === 'en' ? (EN_STORED_SAMPLE_TEXT[text] || text) : text);
}

function formatVND(number) {
    return new Intl.NumberFormat(currentLocale(), { style: 'currency', currency: 'VND' }).format(number || 0);
}

function currentLocale() {
    return currentLanguage === 'en' ? 'en-US' : 'vi-VN';
}

function localizedCount(count, viUnit, enSingular, enPlural = `${enSingular}s`) {
    const value = Number(count) || 0;
    if (currentLanguage === 'en') return `${value} ${value === 1 ? enSingular : enPlural}`;
    return `${value} ${viUnit}`;
}

function setHTML(element, html) {
    delete element.dataset.pvmisLanguage;
    element.innerHTML = html;
    localizeSubtree(element);
}

function vehicleImageTag(vehicle, className) {
    return `<img src="${escapeHTML(vehicle.image || VEHICLE_PLACEHOLDER)}" onerror="this.onerror=null;this.src='${VEHICLE_PLACEHOLDER}'" alt="${escapeHTML(vehicle.name)}" data-pvmis-no-translate="true" class="${className}">`;
}

function formatPhone(phone) {
    if (!phone) return '';
    return phone.length === 10
        ? phone.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3')
        : phone.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3');
}

function phoneMarkup(phone) {
    return phone
        ? `<a href="tel:${escapeHTML(phone)}" class="font-semibold text-violet-400 hover:underline whitespace-nowrap">${escapeHTML(formatPhone(phone))}</a>`
        : '<span class="font-semibold text-amber-500 whitespace-nowrap">Chưa có SĐT</span>';
}

/** Chạy một thao tác gọi API: khóa nút khi đang gửi và báo lỗi nếu thất bại. */
async function runAction(event, action) {
    if (event) event.preventDefault();
    const form = event && event.target && event.target.tagName === 'FORM' ? event.target : null;
    const button = form && form.querySelector('[type="submit"]');
    if (button && button.disabled) return;
    if (button) button.disabled = true;
    try {
        await action();
    } catch (error) {
        if (error.status === 401 && currentUser) {
            endSession();
            showToast('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'error');
        } else {
            showToast(error.message, 'error');
        }
    } finally {
        if (button) button.disabled = false;
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const icons = {
        success: 'fa-circle-check text-emerald-500',
        error: 'fa-circle-exclamation text-rose-500',
        info: 'fa-circle-info text-blue-500'
    };
    toast.className = `flex items-center space-x-3 px-4 py-3 rounded-xl shadow-xl border border-slate-200 bg-white text-sm pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0`;
    toast.innerHTML = `
        <i class="fa-solid ${icons[type] || icons.info} text-lg"></i>
        <span class="font-semibold text-slate-700">${escapeHTML(translateText(message))}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
    }, 10);

    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

function openModal(htmlContent, { wide = false } = {}) {
    const modalContainer = document.getElementById('modal-container');
    const modalContent = document.getElementById('modal-content');
    if (modalContent.dataset) delete modalContent.dataset.pvmisLanguage;
    modalContent.classList.toggle('max-w-lg', !wide);
    modalContent.classList.toggle('max-w-3xl', wide);
    clearTimeout(modalHideTimer);
    modalContent.innerHTML = htmlContent;
    localizeSubtree(modalContent);
    modalContainer.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('scale-95', 'opacity-0');
        modalContent.classList.add('scale-100', 'opacity-100');
    }, 10);
}

function closeModal() {
    const modalContainer = document.getElementById('modal-container');
    const modalContent = document.getElementById('modal-content');
    modalContent.classList.remove('scale-100', 'opacity-100');
    modalContent.classList.add('scale-95', 'opacity-0');
    clearTimeout(modalHideTimer);
    modalHideTimer = setTimeout(() => {
        modalContainer.classList.add('hidden');
    }, 200);
}

function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function toggleAccountMenu() {
    const menu = document.getElementById('account-menu');
    if (menu) menu.classList.toggle('hidden');
}
