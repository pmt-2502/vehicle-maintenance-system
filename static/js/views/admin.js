/** Quản trị tài khoản và danh mục dịch vụ. */
function renderAdminTab(el) {
    const allUsers = DB.get('users');
    const allServices = DB.get('services');
    const adminSearchTerm = appSearchQuery.toLocaleLowerCase('vi');
    const users = allUsers.filter(u => !adminSearchTerm || [u.name, u.email, u.phone, u.role].some(value => String(value || '').toLocaleLowerCase('vi').includes(adminSearchTerm)));
    const services = allServices.filter(s => !adminSearchTerm || [s.name, s.category].some(value => String(value || '').toLocaleLowerCase('vi').includes(adminSearchTerm)));
    const adminCount = allUsers.filter(u => u.role === 'admin').length;

    el.innerHTML = `
        <div class="mb-6">
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Hệ thống Quản trị (Admin System)</h2>
            <p class="text-slate-500 text-sm">Quản lý tài khoản, vai trò và định mức dịch vụ.</p>
            ${adminSearchTerm ? `<button type="button" onclick="clearGlobalSearch()" class="mt-3 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/5">Kết quả “${preserveUserText(appSearchQuery)}” · Xóa tìm kiếm</button>` : ''}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <!-- DANH SÁCH USER -->
            <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-extrabold text-base text-slate-900">Tài khoản (${users.length}${adminSearchTerm ? ` / ${allUsers.length}` : ''})</h3>
                    <button type="button" onclick="openAddUserModal()" class="rounded-lg bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-700"><i class="fa-solid fa-user-plus mr-1"></i>Thêm</button>
                </div>
                <div class="space-y-3">
                    ${users.map(u => `
                        <div class="rounded-xl border border-slate-700 p-3 hover:bg-white/[0.025] transition">
                            <div class="flex items-center justify-between gap-3">
                                <div class="flex min-w-0 items-center gap-3">
                                    <img src="${escapeHTML(u.avatar)}" alt="${currentLanguage === 'en' ? 'User avatar' : 'Ảnh đại diện'}" class="w-10 h-10 rounded-full border border-slate-700 bg-slate-800">
                                    <div class="min-w-0">
                                        <div class="font-bold text-sm text-slate-100 truncate">${preserveUserText(u.name)}</div>
                                        <div class="text-xs text-slate-400 truncate">${preserveUserText(u.email)}</div>
                                        <div class="mt-0.5 text-xs">${u.phone || u.role === 'owner' ? phoneMarkup(u.phone) : ''}</div>
                                    </div>
                                </div>
                                <span class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider ${u.status === 'locked' ? 'bg-rose-100 text-rose-700' : u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}">${u.status === 'locked' ? 'Đã khóa' : escapeHTML(u.role)}</span>
                            </div>
                            <div class="mt-3 flex justify-end gap-2 border-t border-slate-700 pt-3">
                                <button type="button" onclick="openEditUserModal(${u.id})" class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:bg-white/5"><i class="fa-solid fa-pen mr-1"></i>Sửa</button>
                                ${u.id === currentUser.id ? `<span class="px-2 py-1.5 text-[11px] text-slate-500">Tài khoản hiện tại</span>` : `<button type="button" onclick="deleteUser(${u.id})" class="rounded-lg border border-rose-500/20 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/10" ${u.role === 'admin' && adminCount <= 1 ? 'disabled title="Không thể xóa quản trị viên cuối cùng"' : ''}><i class="fa-regular fa-trash-can mr-1"></i>Xóa</button>`}
                            </div>
                        </div>
                    `).join('')}
                    ${users.length === 0 ? `<p class="rounded-xl border border-dashed border-slate-700 p-5 text-center text-sm text-slate-400">Không có tài khoản phù hợp.</p>` : ''}
                </div>
            </div>

            <!-- DANH MỤC DỊCH VỤ CHUẨN -->
            <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-extrabold text-base text-slate-900">Dịch vụ bảo dưỡng (${services.length}${adminSearchTerm ? ` / ${allServices.length}` : ''})</h3>
                    <button onclick="openAddStandardServiceModal()" class="text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 rounded-lg">
                        + Thêm dịch vụ
                    </button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs">
                        <thead class="bg-slate-50 border-b border-slate-200 uppercase font-bold text-slate-500">
                            <tr>
                                <th class="p-3">Hạng mục</th>
                                <th class="p-3">Loại xe</th>
                                <th class="p-3">Đơn giá tham khảo</th>
                                <th class="p-3">Chu kỳ (KM)</th>
                                <th class="p-3 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${services.map(s => `
                                <tr>
                                    <td class="p-3 font-semibold text-slate-800">${displayStoredText(s.name)}</td>
                                    <td class="p-3"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">${escapeHTML(s.category)}</span></td>
                                    <td class="p-3 font-bold text-brand-600">${formatVND(s.basePrice)}</td>
                                    <td class="p-3 text-slate-500">${s.intervalKm.toLocaleString()} km</td>
                                    <td class="p-3 text-right whitespace-nowrap">
                                        <button type="button" onclick="openEditStandardServiceModal(${s.id})" aria-label="${currentLanguage === 'en' ? 'Edit service' : 'Sửa dịch vụ'}" class="rounded-lg border border-slate-700 px-2 py-1.5 text-slate-300 hover:bg-white/5"><i class="fa-solid fa-pen"></i></button>
                                        <button type="button" onclick="deleteStandardService(${s.id})" aria-label="${currentLanguage === 'en' ? 'Delete service' : 'Xóa dịch vụ'}" class="ml-1 rounded-lg border border-rose-500/20 px-2 py-1.5 text-rose-300 hover:bg-rose-500/10"><i class="fa-regular fa-trash-can"></i></button>
                                    </td>
                                </tr>
                            `).join('')}
                            ${services.length === 0 ? `<tr><td colspan="5" class="p-6 text-center text-slate-400">Không có dịch vụ phù hợp.</td></tr>` : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function openAddUserModal() {
    if (!currentUser || currentUser.role !== 'admin') return;
    openModal(`
        <div class="p-6">
            <div class="flex items-center justify-between border-b border-slate-700 pb-4">
                <div><p class="text-xs font-bold uppercase tracking-wider text-violet-300">Tài khoản</p><h3 class="mt-1 text-lg font-black text-slate-100">Thêm người dùng</h3></div>
                <button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form onsubmit="handleCreateUser(event)" class="mt-5 space-y-4">
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Họ và tên</label><input id="user-new-name" required class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Email</label><input id="user-new-email" type="email" required class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label for="user-new-phone" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Số điện thoại</label><input id="user-new-phone" type="tel" maxlength="20" placeholder="vd: 0912 345 678" value="" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"><p class="mt-1 text-xs text-slate-500">Bắt buộc với tài khoản Owner.</p></div>
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Mật khẩu tạm</label><input id="user-new-pass" type="password" minlength="8" autocomplete="new-password" required class="w-full rounded-xl border px-3.5 py-2.5 text-sm"><p class="mt-1 text-xs text-slate-500">Tối thiểu 8 ký tự.</p></div>
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Vai trò</label><select id="user-new-role" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"><option value="owner">Owner</option><option value="admin">Admin</option></select></div>
                <div class="flex justify-end gap-3 border-t border-slate-700 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Tạo tài khoản</button></div>
            </form>
        </div>
    `);
}

function handleCreateUser(e) {
    return runAction(e, async () => {
        await API.post('/api/users', {
            name: fieldValue('user-new-name'),
            email: fieldValue('user-new-email'),
            phone: fieldValue('user-new-phone'),
            password: document.getElementById('user-new-pass').value,
            role: fieldValue('user-new-role')
        });
        await DB.load();
        closeModal();
        showToast('Đã tạo tài khoản người dùng.', 'success');
        renderCurrentTabContent();
    });
}

function openEditUserModal(id) {
    if (!currentUser || currentUser.role !== 'admin') return;
    const user = DB.get('users').find(item => item.id === id);
    if (!user) return;

    openModal(`
        <div class="p-6">
            <div class="flex items-center justify-between border-b border-slate-700 pb-4">
                <div><p class="text-xs font-bold uppercase tracking-wider text-violet-300">Tài khoản</p><h3 class="mt-1 text-lg font-black text-slate-100">Chỉnh sửa người dùng</h3></div>
                <button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form onsubmit="handleUpdateUser(event, ${user.id})" class="mt-5 space-y-4">
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Họ và tên</label><input id="user-edit-name" required value="${escapeHTML(user.name)}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Email</label><input id="user-edit-email" type="email" required value="${escapeHTML(user.email)}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label for="user-edit-phone" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Số điện thoại</label><input id="user-edit-phone" type="tel" maxlength="20" placeholder="vd: 0912 345 678" value="${escapeHTML(formatPhone(user.phone))}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"><p class="mt-1 text-xs text-slate-500">Bắt buộc với tài khoản Owner.</p></div>
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Vai trò</label><select id="user-edit-role" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"><option value="owner" ${user.role === 'owner' ? 'selected' : ''}>Owner</option><option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option></select></div>
                <div class="flex justify-end gap-3 border-t border-slate-700 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Lưu thay đổi</button></div>
            </form>
        </div>
    `);
}

function handleUpdateUser(e, id) {
    return runAction(e, async () => {
        await API.put(`/api/users/${id}`, {
            name: fieldValue('user-edit-name'),
            email: fieldValue('user-edit-email'),
            phone: fieldValue('user-edit-phone'),
            role: fieldValue('user-edit-role')
        });
        await DB.load();
        closeModal();
        showToast('Đã cập nhật tài khoản người dùng.', 'success');
        renderApp();
    });
}

function deleteUser(id) {
    const user = DB.get('users').find(item => item.id === id);
    if (!user) return;
    if (!confirm(translateText(`Xóa tài khoản ${user.name} cùng phương tiện và dữ liệu bảo dưỡng thuộc tài khoản này? Thao tác không thể hoàn tác.`))) return;
    return runAction(null, async () => {
        await API.delete(`/api/users/${id}`);
        await DB.load();
        showToast('Đã xóa người dùng cùng dữ liệu phương tiện liên quan.', 'info');
        renderCurrentTabContent();
    });
}

function openAddStandardServiceModal() {
    if (!currentUser || currentUser.role !== 'admin') return;
    openModal(`
        <div class="p-6">
            <div class="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 class="font-black text-lg text-slate-900">Thêm Dịch Vụ Quy Chuẩn</h3>
                <button onclick="closeModal()" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleCreateService(event)" class="space-y-4 mt-4">
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Tên dịch vụ *</label>
                    <input type="text" id="std-name" required placeholder="vd: Thay dầu hộp số tự động..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Phân loại xe</label>
                        <select id="std-cat" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white">
                            <option value="Xe máy">Xe máy</option>
                            <option value="Ô tô">Ô tô</option>
                            <option value="Ô tô điện">Ô tô điện</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Giá tham khảo (VNĐ)</label>
                        <input type="number" id="std-price" value="500000" step="50000" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Chu kỳ khuyến nghị (km)</label>
                    <input type="number" id="std-interval" value="10000" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div class="pt-4 flex justify-end space-x-3">
                    <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Huỷ</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold">Thêm hạng mục</button>
                </div>
            </form>
        </div>
    `);
}

function serviceFormData() {
    return {
        name: fieldValue('std-name'),
        category: fieldValue('std-cat'),
        basePrice: fieldValue('std-price'),
        intervalKm: fieldValue('std-interval')
    };
}

function handleCreateService(e) {
    return runAction(e, async () => {
        await API.post('/api/services', serviceFormData());
        await DB.load();
        closeModal();
        showToast('Đã thêm quy chuẩn dịch vụ mới!', 'success');
        renderCurrentTabContent();
    });
}

function openEditStandardServiceModal(id) {
    if (!currentUser || currentUser.role !== 'admin') return;
    const service = DB.get('services').find(item => item.id === id);
    if (!service) return;

    openModal(`
        <div class="p-6">
            <div class="flex items-center justify-between border-b border-slate-700 pb-4">
                <div><p class="text-xs font-bold uppercase tracking-wider text-violet-300">Danh mục dịch vụ</p><h3 class="mt-1 text-lg font-black text-slate-100">Chỉnh sửa dịch vụ</h3></div>
                <button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form onsubmit="handleUpdateService(event, ${service.id})" class="mt-5 space-y-4">
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Tên dịch vụ</label><input id="std-name" required value="${escapeHTML(service.name)}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Loại xe</label><select id="std-cat" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"><option ${service.category === 'Xe máy' ? 'selected' : ''}>Xe máy</option><option ${service.category === 'Ô tô' ? 'selected' : ''}>Ô tô</option><option ${service.category === 'Ô tô điện' ? 'selected' : ''}>Ô tô điện</option></select></div>
                    <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Giá tham khảo (VNĐ)</label><input id="std-price" type="number" min="0" value="${Number(service.basePrice) || 0}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                </div>
                <div><label class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Chu kỳ khuyến nghị (km)</label><input id="std-interval" type="number" min="1" value="${Number(service.intervalKm) || 5000}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div class="flex justify-end gap-3 border-t border-slate-700 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Lưu dịch vụ</button></div>
            </form>
        </div>
    `);
}

function handleUpdateService(e, id) {
    return runAction(e, async () => {
        await API.put(`/api/services/${id}`, serviceFormData());
        await DB.load();
        closeModal();
        showToast('Đã cập nhật dịch vụ.', 'success');
        renderCurrentTabContent();
    });
}

function deleteStandardService(id) {
    if (!currentUser || currentUser.role !== 'admin') return;
    const services = DB.get('services');
    const service = services.find(item => item.id === id);
    if (!service) return;
    if (!confirm(translateText(`Xóa dịch vụ “${service.name}” khỏi danh mục quy chuẩn? Các lịch sử đã ghi nhận vẫn được giữ nguyên.`))) return;
    return runAction(null, async () => {
        await API.delete(`/api/services/${id}`);
        await DB.load();
        showToast('Đã xóa dịch vụ khỏi danh mục.', 'info');
        renderCurrentTabContent();
    });
}
