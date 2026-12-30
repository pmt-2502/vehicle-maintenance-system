/** Lịch bảo dưỡng và hoàn tất lịch. */
function renderSchedulesTab(el) {
    const myVehicles = DB.get('vehicles').filter(v => v.userId === currentUser.id);
    const vehicleIds = myVehicles.map(v => v.id);
    const schedules = DB.get('schedules')
        .filter(s => vehicleIds.includes(s.vehicleId))
        .sort((a, b) => {
            if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
            return new Date(a.date) - new Date(b.date);
        });
    const todayForSchedules = new Date();
    todayForSchedules.setHours(0, 0, 0, 0);
    const pendingScheduleCount = schedules.filter(s => s.status === 'pending').length;
    const completedScheduleCount = schedules.filter(s => s.status === 'completed').length;
    const overdueScheduleCount = schedules.filter(s => {
        const date = new Date(`${s.date}T00:00:00`);
        return s.status === 'pending' && !isNaN(date) && date < todayForSchedules;
    }).length;

    el.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
                <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Lịch bảo dưỡng (${schedules.length})</h2>
                <p class="text-slate-500 text-sm">Theo dõi lịch chờ, lịch quá hạn và các lần đã hoàn thành</p>
                <div class="mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
                    <span class="rounded-lg bg-violet-500/10 px-2.5 py-1 text-violet-300">${localizedCount(pendingScheduleCount, 'đang chờ', 'pending', 'pending')}</span>
                    <span class="rounded-lg bg-rose-500/10 px-2.5 py-1 text-rose-300">${localizedCount(overdueScheduleCount, 'quá hạn', 'overdue', 'overdue')}</span>
                    <span class="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-emerald-300">${localizedCount(completedScheduleCount, 'hoàn thành', 'completed', 'completed')}</span>
                </div>
            </div>
            <button onclick="openAddScheduleModal()" class="inline-flex items-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-brand-500/20 transition">
                <i class="fa-solid fa-calendar-plus"></i>
                <span>Đặt lịch bảo dưỡng</span>
            </button>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px] tracking-wider font-bold">
                        <tr>
                            <th class="p-4">Phương tiện</th>
                            <th class="p-4">Hạng mục cần làm</th>
                            <th class="p-4">Ngày dự kiến</th>
                            <th class="p-4">Trạng thái</th>
                            <th class="p-4">Dự toán chi phí</th>
                            <th class="p-4">Địa điểm / Gara</th>
                            <th class="p-4 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${schedules.length === 0 ? `
                            <tr>
                                <td colspan="7" class="p-8 text-center text-slate-400 font-medium">
                                    <i class="fa-solid fa-mug-hot text-2xl mb-2 text-slate-300 block"></i>
                                    Chưa có lịch bảo dưỡng. Tạo lịch mới để bắt đầu theo dõi.
                                </td>
                            </tr>
                        ` : schedules.map(s => {
                            const v = myVehicles.find(item => item.id === s.vehicleId);
                            const scheduleDate = new Date(`${s.date}T00:00:00`);
                            const isCompleted = s.status === 'completed';
                            const isOverdue = !isCompleted && !isNaN(scheduleDate) && scheduleDate < todayForSchedules;
                            const statusLabel = isCompleted ? 'Đã hoàn thành' : isOverdue ? 'Quá hạn' : 'Đang chờ';
                            const statusClasses = isCompleted ? 'bg-emerald-500/10 text-emerald-300' : isOverdue ? 'bg-rose-500/10 text-rose-300' : 'bg-violet-500/10 text-violet-300';
                            return `
                                <tr class="hover:bg-slate-50/80 transition ${isOverdue ? 'bg-rose-500/[0.025]' : ''}">
                                    <td class="p-4">
                                        <div class="font-bold text-slate-900">${v ? preserveUserText(v.name) : 'Xe không xác định'}</div>
                                        <div class="text-xs text-slate-400 font-semibold">${v ? preserveUserText(v.plate) : ''}</div>
                                    </td>
                                    <td class="p-4">
                                        <span class="font-semibold text-slate-800">${displayStoredText(s.serviceName)}</span>
                                        ${s.notes ? `<p class="text-xs text-slate-400 mt-0.5">${displayStoredText(s.notes)}</p>` : ''}
                                    </td>
                                    <td class="p-4">
                                        <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${isOverdue ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'}">
                                            <i class="fa-regular fa-calendar mr-1.5"></i> ${escapeHTML(s.date || 'Không có ngày')}
                                        </span>
                                    </td>
                                    <td class="p-4"><span class="inline-flex rounded-lg px-2.5 py-1 text-[11px] font-bold ${statusClasses}">${statusLabel}</span>
                                        ${isCompleted ? `<span class="block mt-1 text-[10px] text-slate-500">Lịch sử đã được lưu</span>` : ''}
                                    </td>
                                    <td class="p-4 font-bold text-slate-700">${formatVND(s.cost)}</td>
                                    <td class="p-4 text-slate-600 text-xs font-medium">
                                        <i class="fa-solid fa-location-dot text-rose-500 mr-1"></i> ${s.location ? preserveUserText(s.location) : (currentLanguage === 'en' ? 'At the service center' : 'Tại trung tâm bảo hành')}
                                    </td>
                                    <td class="p-4 text-right">
                                        <div class="flex items-center justify-end gap-1.5">
                                            ${!isCompleted ? `<button onclick="openEditScheduleModal(${s.id})" title="${currentLanguage === 'en' ? 'Edit Schedule' : 'Sửa lịch'}" aria-label="${currentLanguage === 'en' ? 'Edit Schedule' : 'Sửa lịch'}" class="rounded-lg border border-slate-700 px-2 py-1.5 text-slate-300 hover:bg-white/5"><i class="fa-solid fa-pen"></i></button>
                                            <button onclick="completeScheduleFlow(${s.id})" class="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm transition">
                                                <i class="fa-solid fa-check"></i>
                                                <span>Hoàn tất</span>
                                            </button>` : `<span class="text-xs text-slate-500">Đã lưu sổ</span>`}
                                            <button onclick="deleteSchedule(${s.id})" title="${currentLanguage === 'en' ? 'Delete Schedule' : 'Xóa lịch'}" aria-label="${currentLanguage === 'en' ? 'Delete Schedule' : 'Xóa lịch'}" class="rounded-lg border border-rose-500/20 px-2 py-1.5 text-rose-300 hover:bg-rose-500/10"><i class="fa-regular fa-trash-can"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function openAddScheduleModal() {
    const myVehicles = DB.get('vehicles').filter(v => v.userId === currentUser.id);
    if (myVehicles.length === 0) {
        showToast("Bạn cần thêm phương tiện trước khi tạo lịch bảo dưỡng!", "error");
        return;
    }

    openModal(`
        <div class="p-6">
            <div class="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 class="font-black text-lg text-slate-900">Tạo Lịch Bảo Dưỡng Dự Kiến</h3>
                <button onclick="closeModal()" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleCreateSchedule(event)" class="space-y-4 mt-4">
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Chọn Phương Tiện *</label>
                    <select id="sch-vehicle" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white">
                        ${myVehicles.map(v => `<option data-pvmis-no-translate="true" value="${v.id}">${escapeHTML(v.name)} (${escapeHTML(v.plate)})</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Hạng mục bảo dưỡng *</label>
                    <input type="text" id="sch-service" required placeholder="vd: Thay dầu động cơ, lọc gió, kiểm tra phanh..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Ngày dự kiến *</label>
                        <input type="date" id="sch-date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Dự toán kinh phí (VNĐ)</label>
                        <input type="number" id="sch-cost" value="450000" step="50000" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Gara / Địa điểm thực hiện</label>
                    <input type="text" id="sch-location" placeholder="vd: Head Honda, Mazda Service, Gara tư nhân..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Ghi chú phụ tùng</label>
                    <textarea id="sch-note" rows="2" placeholder="Ghi chú dầu nhớt loại gì, các bộ phận cần kỹ thuật viên lưu ý..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"></textarea>
                </div>
                <div class="pt-4 flex justify-end space-x-3">
                    <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Huỷ</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-md shadow-brand-500/20">Lên lịch hẹn</button>
                </div>
            </form>
        </div>
    `);
}

function openEditScheduleModal(id) {
    if (!currentUser || currentUser.role !== 'owner') return;
    const schedule = DB.get('schedules').find(item => item.id === id);
    const myVehicles = DB.get('vehicles').filter(item => item.userId === currentUser.id);
    if (!schedule || schedule.status === 'completed' || !myVehicles.some(item => item.id === schedule.vehicleId)) return;
    openModal(`
        <div class="p-5 sm:p-6">
            <div class="flex items-center justify-between border-b border-slate-700 pb-4"><div><p class="text-xs font-bold uppercase tracking-wider text-violet-300">Lịch bảo dưỡng</p><h3 class="mt-1 text-lg font-black text-slate-100">Chỉnh sửa lịch hẹn</h3></div><button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button></div>
            <form onsubmit="handleUpdateSchedule(event, ${schedule.id})" class="mt-5 space-y-4">
                <div><label for="sch-edit-vehicle" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Phương tiện</label><select id="sch-edit-vehicle" class="w-full rounded-xl border px-3.5 py-2.5 text-sm">${myVehicles.map(v => `<option data-pvmis-no-translate="true" value="${v.id}" ${v.id === schedule.vehicleId ? 'selected' : ''}>${escapeHTML(v.name)} (${escapeHTML(v.plate)})</option>`).join('')}</select></div>
                <div><label for="sch-edit-service" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Hạng mục</label><input id="sch-edit-service" required maxlength="120" value="${escapeHTML(schedule.serviceName)}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label for="sch-edit-date" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Ngày dự kiến</label><input id="sch-edit-date" type="date" required value="${escapeHTML(schedule.date)}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div><div><label for="sch-edit-cost" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Dự toán (VNĐ)</label><input id="sch-edit-cost" type="number" min="0" required value="${Number(schedule.cost) || 0}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div></div>
                <div><label for="sch-edit-location" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Địa điểm / Gara</label><input id="sch-edit-location" maxlength="120" value="${escapeHTML(schedule.location || '')}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label for="sch-edit-note" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Ghi chú</label><textarea id="sch-edit-note" data-pvmis-no-translate="true" rows="3" maxlength="500" class="w-full rounded-xl border px-3.5 py-2.5 text-sm">${escapeHTML(schedule.notes || '')}</textarea></div>
                <div class="flex justify-end gap-3 border-t border-slate-700 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Lưu lịch</button></div>
            </form>
        </div>
    `);
}

function handleUpdateSchedule(e, id) {
    return runAction(e, async () => {
        await API.put(`/api/schedules/${id}`, {
            vehicleId: fieldValue('sch-edit-vehicle'),
            serviceName: fieldValue('sch-edit-service'),
            date: fieldValue('sch-edit-date'),
            cost: fieldValue('sch-edit-cost'),
            location: fieldValue('sch-edit-location'),
            notes: fieldValue('sch-edit-note')
        });
        await DB.load();
        closeModal();
        showToast('Đã cập nhật lịch bảo dưỡng.', 'success');
        renderCurrentTabContent();
    });
}

function deleteSchedule(id) {
    if (!currentUser || currentUser.role !== 'owner') return;
    const schedules = DB.get('schedules');
    const schedule = schedules.find(item => item.id === id);
    if (!schedule) return;
    const keepsHistory = schedule.status === 'completed';
    const message = keepsHistory
        ? `Xóa lịch “${schedule.serviceName}”? Bản ghi bảo dưỡng trong lịch sử sẽ được giữ lại.`
        : `Xóa lịch “${schedule.serviceName}”? Thao tác này không thể hoàn tác.`;
    if (!confirm(translateText(message))) return;
    return runAction(null, async () => {
        await API.delete(`/api/schedules/${id}`);
        await DB.load();
        showToast('Đã xóa lịch bảo dưỡng.', 'info');
        renderCurrentTabContent();
    });
}

function handleCreateSchedule(e) {
    return runAction(e, async () => {
        await API.post('/api/schedules', {
            vehicleId: fieldValue('sch-vehicle'),
            serviceName: fieldValue('sch-service'),
            date: fieldValue('sch-date'),
            cost: fieldValue('sch-cost'),
            location: fieldValue('sch-location'),
            notes: fieldValue('sch-note')
        });
        await DB.load();
        closeModal();
        showToast('Đã lên lịch bảo dưỡng thành công!', 'success');
        renderCurrentTabContent();
    });
}

function completeScheduleFlow(id) {
    if (!currentUser || currentUser.role !== 'owner') return;
    const schedules = DB.get('schedules');
    const item = schedules.find(s => s.id === id);
    const vehicle = item && DB.get('vehicles').find(v => v.id === item.vehicleId && v.userId === currentUser.id);
    if (!item || !vehicle || currentUser.role !== 'owner') return;
    if (item.status === 'completed') {
        showToast("Lịch này đã hoàn thành và được lưu vào lịch sử.", "info");
        return;
    }

    openModal(`
        <div class="p-6">
            <div class="flex justify-between items-center pb-4 border-b border-slate-100">
                <div class="flex items-center space-x-2 text-emerald-600">
                    <i class="fa-solid fa-circle-check text-xl"></i>
                    <h3 class="font-black text-lg text-slate-900">Xác Nhận Hoàn Tất Bảo Dưỡng</h3>
                </div>
                <button onclick="closeModal()" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleFinishSchedule(event, ${id})" class="space-y-4 mt-4">
                <div class="bg-slate-50 p-3.5 rounded-xl text-xs space-y-1 text-slate-600">
                    <p>Hạng mục: <b class="text-slate-800">${displayStoredText(item.serviceName)}</b></p>
                    <p>Dự toán ban đầu: <b class="text-slate-800">${formatVND(item.cost)}</b></p>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Chi phí thực tế thanh toán (VNĐ) *</label>
                    <input type="number" id="comp-cost" required value="${item.cost}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none font-bold text-rose-600">
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Ngày hoàn thành thực tế</label>
                    <input type="date" id="comp-date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">ODO tại thời điểm bảo dưỡng (km)</label>
                    <input type="number" id="comp-odo" min="${Number(vehicle.odo) || 0}" value="${Number(vehicle.odo) || ''}" placeholder="Nhập số ODO nếu có" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    <p class="mt-1 text-[11px] text-slate-500">Không thể giảm ODO hiện tại của phương tiện.</p>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Đơn vị / Gara thực hiện</label>
                    <input type="text" id="comp-provider" value="${escapeHTML(item.location || (currentLanguage === 'en' ? 'Authorized Service Center' : 'Gara chính hãng'))}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Ghi chú & Bảo hành phụ tùng</label>
                    <textarea id="comp-note" data-pvmis-no-translate-content="true" rows="2" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none" placeholder="Đã hoàn thành phụ tùng, kiểm tra đạt chuẩn...">${escapeHTML(item.notes || '')}</textarea>
                </div>
                <div class="pt-4 flex justify-end space-x-3">
                    <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Đóng</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-500/20">Lưu vào Sổ Lịch Sử</button>
                </div>
            </form>
        </div>
    `);
}

function handleFinishSchedule(e, scheduleId) {
    return runAction(e, async () => {
        await API.post(`/api/schedules/${scheduleId}/complete`, {
            cost: fieldValue('comp-cost'),
            date: fieldValue('comp-date'),
            provider: fieldValue('comp-provider'),
            notes: fieldValue('comp-note'),
            odo: fieldValue('comp-odo')
        });
        await DB.load();
        closeModal();
        showToast('Bảo dưỡng đã hoàn tất và được ghi vào sổ theo dõi!', 'success');
        renderCurrentTabContent();
    });
}
