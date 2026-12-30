/** Quản trị thông tin khách hàng, chỉ hiển thị với admin. */
const DEFAULT_CUSTOMER_FILTERS = Object.freeze({ q: '', status: '', phone: '', sort: 'newest', page: 1 });
let customerFilters = { ...DEFAULT_CUSTOMER_FILTERS };
let customerRequest = 0;
let customerSearchTimer = null;

function customerQuery(extra = {}) {
    return new URLSearchParams({ ...customerFilters, ...extra }).toString();
}

function customerSelect(key, label, options) {
    return `<select aria-label="${label}" onchange="setCustomerFilter('${key}', this.value)" class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">
        ${options.map(([value, text]) => `<option value="${value}" ${customerFilters[key] === value ? 'selected' : ''}>${text}</option>`).join('')}
    </select>`;
}

function renderCustomersTab(el) {
    el.innerHTML = `
        <div class="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
                <h2 class="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Quản lý khách hàng</h2>
                <p class="text-sm text-slate-500">Tra cứu, cập nhật và chăm sóc khách hàng sử dụng PVMIS.</p>
            </div>
            <div class="flex gap-2">
                <button type="button" onclick="exportCustomers()" class="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"><i class="fa-solid fa-file-csv mr-2"></i>Xuất CSV</button>
                <button type="button" onclick="openCustomerForm()" class="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700"><i class="fa-solid fa-user-plus mr-2"></i>Thêm khách hàng</button>
            </div>
        </div>
        <div id="customer-summary" class="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4"></div>
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_auto_auto_auto]">
                <input type="search" value="${escapeHTML(customerFilters.q)}" oninput="searchCustomers(this.value)" aria-label="Tìm theo tên, SĐT, email, địa chỉ, biển số" placeholder="Tìm theo tên, SĐT, email, địa chỉ, biển số" class="rounded-xl border border-slate-200 px-4 py-2.5 text-sm">
                ${customerSelect('status', 'Trạng thái', [['', 'Mọi trạng thái'], ['active', 'Đang hoạt động'], ['locked', 'Đã khóa']])}
                ${customerSelect('phone', 'Số điện thoại', [['', 'Có và chưa có SĐT'], ['present', 'Đã có SĐT'], ['missing', 'Chưa có SĐT']])}
                ${customerSelect('sort', 'Sắp xếp', [['newest', 'Mới nhất'], ['name', 'Tên A-Z'], ['spent', 'Chi phí cao nhất'], ['vehicles', 'Nhiều xe nhất'], ['last_service', 'Bảo dưỡng gần nhất']])}
            </div>
            <div id="customer-results" aria-live="polite"><p class="p-8 text-center text-sm text-slate-400">Đang tải khách hàng…</p></div>
        </div>`;
    loadCustomers();
}

function searchCustomers(value) {
    clearTimeout(customerSearchTimer);
    customerSearchTimer = setTimeout(() => setCustomerFilter('q', value.trim()), 300);
}

function setCustomerFilter(key, value) {
    customerFilters = { ...customerFilters, page: 1, [key]: value };
    loadCustomers();
}

function loadCustomers() {
    const request = ++customerRequest;
    return runAction(null, async () => {
        let result;
        try {
            result = await API.get(`/api/customers?${customerQuery()}`);
        } catch (error) {
            const box = document.getElementById('customer-results');
            if (box && request === customerRequest && error.status !== 401) {
                setHTML(box, `<div class="p-8 text-center"><p class="mb-3 text-sm text-slate-500">Không tải được dữ liệu</p><button type="button" onclick="loadCustomers()" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">Thử lại</button></div>`);
            }
            throw error;
        }
        const results = document.getElementById('customer-results');
        if (!results || request !== customerRequest) return;
        customerFilters.page = result.page;
        setHTML(document.getElementById('customer-summary'), customerSummaryMarkup(result.summary));
        setHTML(results, customerListMarkup(result));
    });
}

function customerSummaryMarkup(summary) {
    return [
        ['Tổng khách hàng', summary.total, 'fa-users text-violet-500'],
        ['Đang hoạt động', summary.active, 'fa-circle-check text-emerald-500'],
        ['Đã khóa', summary.locked, 'fa-lock text-rose-500'],
        ['Thiếu số điện thoại', summary.missingPhone, 'fa-phone-slash text-amber-500']
    ].map(([label, value, icon]) => `
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
            <p class="text-xs font-semibold text-slate-500"><i class="fa-solid ${icon} mr-2"></i>${label}</p>
            <p class="mt-2 text-2xl font-black text-slate-900">${value}</p>
        </div>`).join('');
}

function customerStatusBadge(customer) {
    return customer.status === 'locked'
        ? '<span class="whitespace-nowrap rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-500">Đã khóa</span>'
        : '<span class="whitespace-nowrap rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-500">Đang hoạt động</span>';
}

function customerIdentity(customer) {
    return `<div class="flex min-w-0 items-center gap-3">
        <img src="${escapeHTML(customer.avatar)}" alt="" class="h-10 w-10 shrink-0 rounded-full border border-slate-200 bg-slate-100">
        <div class="min-w-0"><p class="truncate font-bold text-slate-900">${preserveUserText(customer.name)}</p><p class="truncate text-xs text-slate-500">${preserveUserText(customer.email)}</p></div>
    </div>`;
}

function customerActions(customer) {
    const button = (icon, label, action, tone = 'border-slate-200 text-slate-600 hover:bg-slate-50') =>
        `<button type="button" onclick="${action}" title="${label}" aria-label="${label}" class="h-9 w-9 rounded-lg border ${tone}"><i class="fa-solid ${icon}"></i></button>`;
    return `<div class="flex gap-1.5">
        ${button('fa-eye', 'Xem chi tiết', `viewCustomer(${customer.id})`)}
        ${button('fa-pen', 'Chỉnh sửa khách hàng', `openCustomerForm(${customer.id})`)}
        ${customer.status === 'locked'
            ? button('fa-lock-open', 'Mở khóa', `setCustomerStatus(${customer.id}, 'active')`)
            : button('fa-lock', 'Khóa tài khoản', `setCustomerStatus(${customer.id}, 'locked')`)}
    </div>`;
}

function customerListMarkup({ items, total, page, pages }) {
    if (!items.length) {
        return `<div class="p-10 text-center"><p class="font-bold text-slate-700">Không có khách hàng phù hợp</p><p class="mt-1 text-sm text-slate-400">Thử đổi từ khóa hoặc bộ lọc.</p></div>`;
    }
    const lastService = c => c.lastService ? preserveUserText(c.lastService) : 'Chưa bảo dưỡng';
    const pageButton = (target, icon, label) => `<button type="button" onclick="setCustomerFilter('page', ${target})" aria-label="${label}" ${target < 1 || target > pages ? 'disabled' : ''} class="h-9 w-9 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><i class="fa-solid ${icon}"></i></button>`;
    return `
        <div class="hidden overflow-x-auto md:block">
            <table class="w-full text-left text-sm">
                <thead class="border-b border-slate-200 text-xs font-bold text-slate-500"><tr>
                    <th class="p-3">Khách hàng</th><th class="p-3">Số điện thoại</th><th class="p-3 text-right">Số xe</th>
                    <th class="p-3 text-right">Tổng chi phí</th><th class="p-3">Bảo dưỡng gần nhất</th><th class="p-3">Trạng thái</th><th class="p-3"><span class="sr-only">Thao tác</span></th>
                </tr></thead>
                <tbody class="divide-y divide-slate-100">${items.map(c => `<tr>
                    <td class="max-w-[260px] p-3">${customerIdentity(c)}</td>
                    <td class="p-3">${phoneMarkup(c.phone)}</td>
                    <td class="p-3 text-right font-bold text-slate-800">${c.vehicleCount}</td>
                    <td class="whitespace-nowrap p-3 text-right font-bold text-slate-800">${formatVND(c.totalSpent)}</td>
                    <td class="whitespace-nowrap p-3 text-slate-500">${lastService(c)}</td>
                    <td class="p-3">${customerStatusBadge(c)}</td>
                    <td class="p-3">${customerActions(c)}</td>
                </tr>`).join('')}</tbody>
            </table>
        </div>
        <div class="space-y-3 md:hidden">${items.map(c => `<article class="rounded-xl border border-slate-200 p-4">
            ${customerIdentity(c)}
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">${phoneMarkup(c.phone)}${customerStatusBadge(c)}</div>
            <div class="mt-3 flex items-center justify-between gap-3"><p class="text-xs text-slate-500">${localizedCount(c.vehicleCount, 'xe', 'vehicle')} · ${formatVND(c.totalSpent)}</p>${customerActions(c)}</div>
        </article>`).join('')}</div>
        <div class="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-slate-500">
            <span>${localizedCount(total, 'khách hàng', 'customer')}</span>
            <div class="flex items-center gap-3">${pageButton(page - 1, 'fa-chevron-left', 'Trang trước')}<span>${page} / ${pages}</span>${pageButton(page + 1, 'fa-chevron-right', 'Trang sau')}</div>
        </div>`;
}

function exportCustomers() {
    window.location.href = `/api/customers/export.csv?${customerQuery()}`;
}

/** Tải lại dữ liệu sau khi thay đổi, đóng hộp thoại và báo kết quả. */
async function customerChanged(message, type = 'success') {
    await DB.load();
    closeModal();
    showToast(message, type);
    await loadCustomers();
}

function modalHeader(kicker, title) {
    return `<div class="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div class="min-w-0"><p class="text-xs font-bold text-violet-400">${kicker}</p><h3 class="mt-1 text-lg font-black text-slate-900">${title}</h3></div>
        <button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark text-lg"></i></button>
    </div>`;
}

function viewCustomer(id) {
    return runAction(null, async () => {
        const { customer, vehicles, schedules, history } = await API.get(`/api/customers/${id}`);
        const vehicleName = vehicleId => vehicles.find(v => v.id === vehicleId)?.name || '';
        const pending = schedules.filter(s => s.status === 'pending').sort((a, b) => a.date.localeCompare(b.date));
        const row = (title, detail, value) => `<div class="flex justify-between gap-3 rounded-lg border border-slate-200 p-3 text-sm"><div class="min-w-0"><p class="truncate font-semibold text-slate-800">${title}</p><p class="text-xs text-slate-500">${detail}</p></div><span class="shrink-0 font-bold text-slate-700">${value}</span></div>`;
        const section = (title, items, empty) => `<section class="mt-6"><h4 class="mb-2 font-bold text-slate-900">${title}</h4>${items.length ? `<div class="space-y-2">${items.join('')}</div>` : `<p class="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">${empty}</p>`}</section>`;
        const fact = (label, value) => `<div class="rounded-xl bg-slate-50 p-3"><p class="text-xs text-slate-500">${label}</p><div class="mt-1 break-words text-sm font-bold text-slate-900">${value}</div></div>`;
        openModal(`<div class="p-5 sm:p-6">
            ${modalHeader('Hồ sơ khách hàng', preserveUserText(customer.name))}
            <div class="mt-4 flex flex-wrap items-center gap-3">${customerStatusBadge(customer)}
                <span class="text-xs text-slate-500">${customer.createdAt ? `${currentLanguage === 'en' ? 'Joined' : 'Tham gia'} ${new Date(customer.createdAt).toLocaleDateString(currentLocale())}` : ''}</span></div>
            <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                ${fact('Số điện thoại', phoneMarkup(customer.phone))}
                ${fact('Email', `<a href="mailto:${escapeHTML(customer.email)}" class="hover:underline">${preserveUserText(customer.email)}</a>`)}
                ${fact('Địa chỉ', customer.address ? preserveUserText(customer.address) : 'Chưa cập nhật địa chỉ')}
                ${fact('Tổng chi phí', formatVND(customer.totalSpent))}
            </div>
            ${customer.note ? `<div class="mt-3">${fact('Ghi chú nội bộ', `<span class="whitespace-pre-line font-medium">${preserveUserText(customer.note)}</span>`)}</div>` : ''}
            <section class="mt-6"><h4 class="mb-2 font-bold text-slate-900">Phương tiện của khách</h4>
                ${vehicles.length ? `<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">${vehicles.map(v => `<div class="flex gap-3 rounded-xl border border-slate-200 p-3">
                    ${vehicleImageTag(v, 'h-16 w-20 shrink-0 rounded-lg bg-slate-100 object-cover')}
                    <div class="min-w-0"><p class="truncate text-sm font-bold text-slate-900">${preserveUserText(v.name)}</p><p class="truncate text-xs text-slate-500">${preserveUserText(v.plate)}</p><p class="text-xs text-slate-500">${v.odo.toLocaleString(currentLocale())} km</p></div>
                </div>`).join('')}</div>` : '<p class="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">Khách hàng chưa có phương tiện.</p>'}
            </section>
            ${section('Lịch đang chờ', pending.map(s => row(displayStoredText(s.serviceName), preserveUserText(vehicleName(s.vehicleId)), preserveUserText(s.date))), 'Chưa có lịch bảo dưỡng đang chờ.')}
            ${section('Lịch sử bảo dưỡng gần đây', history.slice(0, 10).map(h => row(displayStoredText(h.serviceName), preserveUserText(`${h.date} · ${vehicleName(h.vehicleId)}`), formatVND(h.cost))), 'Chưa có lịch sử bảo dưỡng.')}
            <div class="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                <button type="button" onclick="deleteCustomer(${customer.id})" class="rounded-xl border border-rose-500/30 px-4 py-2 text-sm font-bold text-rose-500 hover:bg-rose-500/10 sm:mr-auto">Xóa khách hàng</button>
                <button type="button" onclick="openCustomerPassword(${customer.id})" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">Đặt lại mật khẩu</button>
                <button type="button" onclick="openCustomerForm(${customer.id})" class="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700">Chỉnh sửa</button>
            </div>
        </div>`, { wide: true });
    });
}

function openCustomerForm(id = null) {
    return runAction(null, async () => {
        const customer = id ? (await API.get(`/api/customers/${id}`)).customer : {};
        const field = (key, label, value, attributes) => `<div><label for="cus-${key}" class="mb-1 block text-xs font-bold text-slate-600">${label}</label><input id="cus-${key}" value="${escapeHTML(value || '')}" ${attributes} class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"></div>`;
        openModal(`<div class="p-5 sm:p-6">
            ${modalHeader('Khách hàng', id ? 'Chỉnh sửa khách hàng' : 'Thêm khách hàng')}
            <form onsubmit="saveCustomer(event, ${id})" class="mt-5 space-y-4">
                ${field('name', 'Họ và tên', customer.name, 'required maxlength="80"')}
                ${field('phone', 'Số điện thoại', formatPhone(customer.phone), 'type="tel" required maxlength="20" placeholder="vd: 0912 345 678"')}
                ${field('email', 'Email', customer.email, 'type="email" required maxlength="160"')}
                ${field('address', 'Địa chỉ', customer.address, 'maxlength="200"')}
                ${id ? '' : field('password', 'Mật khẩu tạm', '', 'type="password" required minlength="8" autocomplete="new-password" placeholder="Tối thiểu 8 ký tự"')}
                <div><label for="cus-note" class="mb-1 block text-xs font-bold text-slate-600">Ghi chú nội bộ</label><textarea id="cus-note" data-pvmis-no-translate="true" rows="3" maxlength="500" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm">${escapeHTML(customer.note || '')}</textarea><p class="mt-1 text-xs text-slate-500">Chỉ quản trị viên xem được ghi chú này.</p></div>
                <div class="flex justify-end gap-3 border-t border-slate-200 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Lưu khách hàng</button></div>
            </form>
        </div>`);
    });
}

function saveCustomer(e, id) {
    return runAction(e, async () => {
        const data = {};
        for (const key of ['name', 'phone', 'email', 'address', 'note']) data[key] = fieldValue(`cus-${key}`);
        if (id) {
            await API.put(`/api/customers/${id}`, data);
        } else {
            data.password = document.getElementById('cus-password').value;
            await API.post('/api/customers', data);
        }
        await customerChanged(id ? 'Đã cập nhật khách hàng.' : 'Đã thêm khách hàng.');
    });
}

function setCustomerStatus(id, status) {
    if (status === 'locked' && !confirm(translateText('Khách hàng sẽ không đăng nhập được cho đến khi mở khóa.'))) return;
    return runAction(null, async () => {
        await API.patch(`/api/customers/${id}/status`, { status });
        await customerChanged(status === 'locked' ? 'Đã khóa tài khoản khách hàng.' : 'Đã mở khóa tài khoản khách hàng.');
    });
}

function openCustomerPassword(id) {
    openModal(`<div class="p-5 sm:p-6">
        ${modalHeader('Khách hàng', 'Đặt lại mật khẩu')}
        <form onsubmit="resetCustomerPassword(event, ${id})" class="mt-5 space-y-4">
            <div><label for="cus-new-password" class="mb-1 block text-xs font-bold text-slate-600">Mật khẩu mới cho khách</label><input id="cus-new-password" type="password" required minlength="8" autocomplete="new-password" placeholder="Tối thiểu 8 ký tự" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"><p class="mt-1 text-xs text-slate-500">Khách sẽ bị đăng xuất khỏi mọi thiết bị và dùng mật khẩu này để đăng nhập lại.</p></div>
            <div class="flex justify-end gap-3 border-t border-slate-200 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Đặt lại mật khẩu</button></div>
        </form>
    </div>`);
}

function resetCustomerPassword(e, id) {
    return runAction(e, async () => {
        await API.post(`/api/customers/${id}/password`, { password: document.getElementById('cus-new-password').value });
        closeModal();
        showToast('Đã đặt lại mật khẩu cho khách hàng.', 'success');
    });
}

function deleteCustomer(id) {
    const customer = DB.get('users').find(item => item.id === id);
    if (!confirm(translateText(`Xóa tài khoản ${customer ? customer.name : ''} cùng phương tiện và dữ liệu bảo dưỡng thuộc tài khoản này? Thao tác không thể hoàn tác.`))) return;
    return runAction(null, async () => {
        await API.delete(`/api/customers/${id}`);
        await customerChanged('Đã xóa khách hàng cùng dữ liệu liên quan.', 'info');
    });
}
