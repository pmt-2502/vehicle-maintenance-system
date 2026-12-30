/** Lịch sử bảo dưỡng. */
function renderHistoryTab(el) {
    const myVehicles = DB.get('vehicles').filter(v => v.userId === currentUser.id);
    const vehicleIds = myVehicles.map(v => v.id);
    const allHistory = DB.get('history').filter(h => vehicleIds.includes(h.vehicleId)).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const history = allHistory.filter(h => {
        const vehicleMatches = historyFilters.vehicleId === 'all' || String(h.vehicleId) === String(historyFilters.vehicleId);
        const dateMatches = (!historyFilters.dateFrom || String(h.date || '') >= historyFilters.dateFrom) && (!historyFilters.dateTo || String(h.date || '') <= historyFilters.dateTo);
        return vehicleMatches && dateMatches;
    });

    el.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
                <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Nhật ký bảo dưỡng (${history.length}${history.length !== allHistory.length ? ` / ${allHistory.length}` : ''} bản ghi)</h2>
                <p class="text-slate-500 text-sm">Theo dõi các lần bảo dưỡng đã hoàn thành và chi phí thực tế</p>
            </div>
            <button type="button" onclick="openAddHistoryModal()" class="inline-flex items-center space-x-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition">
                <i class="fa-solid fa-pen-to-square"></i>
                <span>Ghi chép thủ công</span>
            </button>
        </div>

        <div class="mb-4 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
            <div><label for="history-filter-vehicle" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">Phương tiện</label><select id="history-filter-vehicle" onchange="updateHistoryFilter('vehicleId', this.value)" class="w-full rounded-xl border px-3 py-2.5 text-sm"><option value="all">Tất cả phương tiện</option>${myVehicles.map(v => `<option data-pvmis-no-translate="true" value="${v.id}" ${String(historyFilters.vehicleId) === String(v.id) ? 'selected' : ''}>${escapeHTML(v.name)} (${escapeHTML(v.plate)})</option>`).join('')}</select></div>
            <div><label for="history-filter-from" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">Từ ngày</label><input id="history-filter-from" type="date" value="${escapeHTML(historyFilters.dateFrom)}" onchange="updateHistoryFilter('dateFrom', this.value)" class="w-full rounded-xl border px-3 py-2.5 text-sm"></div>
            <div><label for="history-filter-to" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">Đến ngày</label><input id="history-filter-to" type="date" value="${escapeHTML(historyFilters.dateTo)}" onchange="updateHistoryFilter('dateTo', this.value)" class="w-full rounded-xl border px-3 py-2.5 text-sm"></div>
            ${historyFilters.dateFrom && historyFilters.dateTo && historyFilters.dateFrom > historyFilters.dateTo ? '<p class="sm:col-span-3 text-xs font-semibold text-rose-600">Khoảng ngày không hợp lệ: ngày bắt đầu sau ngày kết thúc.</p>' : ''}
            ${historyFilters.vehicleId !== 'all' || historyFilters.dateFrom || historyFilters.dateTo ? '<button type="button" onclick="clearHistoryFilters()" class="justify-self-start text-xs font-bold text-violet-600 hover:text-violet-800">Xóa bộ lọc</button>' : ''}
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px] tracking-wider font-bold">
                        <tr>
                            <th class="p-4">Ngày thực hiện</th>
                            <th class="p-4">Phương tiện</th>
                            <th class="p-4">Công việc / Hạng mục</th>
                            <th class="p-4">Đơn vị sửa chữa</th>
                            <th class="p-4">Ghi chú</th>
                            <th class="p-4">ODO</th>
                            <th class="p-4 text-right">Chi phí</th>
                            <th class="p-4 text-right">Chi tiết</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${history.length === 0 ? `
                            <tr>
                                <td colspan="8" class="p-8 text-center text-slate-400 font-medium">${allHistory.length ? 'Không có bản ghi phù hợp với bộ lọc.' : 'Chưa có lịch sử bảo dưỡng nào được ghi nhận.'}</td>
                            </tr>
                        ` : history.map(h => {
                            const v = myVehicles.find(x => x.id === h.vehicleId);
                            return `
                                <tr class="hover:bg-slate-50/80 transition">
                                    <td class="p-4 font-semibold text-slate-700 whitespace-nowrap">
                                        <i class="fa-regular fa-clock mr-1 text-slate-400"></i> ${escapeHTML(h.date || '—')}
                                    </td>
                                    <td class="p-4">
                                        <div class="font-bold text-slate-900">${v ? preserveUserText(v.name) : 'Không xác định'}</div>
                                        <div class="text-xs text-slate-400">${v ? preserveUserText(v.plate) : ''}</div>
                                    </td>
                                    <td class="p-4 font-medium text-slate-800">${h.serviceName ? displayStoredText(h.serviceName) : (currentLanguage === 'en' ? 'Maintenance' : 'Bảo dưỡng')}</td>
                                    <td class="p-4 text-xs font-semibold text-slate-600">${h.provider ? displayStoredText(h.provider) : (currentLanguage === 'en' ? 'Garage' : 'Gara')}</td>
                                    <td class="p-4 text-xs text-slate-500 max-w-xs truncate">${h.notes ? displayStoredText(h.notes) : '-'}</td>
                                    <td class="p-4 text-xs text-slate-500 whitespace-nowrap">${h.odo !== undefined && h.odo !== null && h.odo !== '' ? `${Number(h.odo).toLocaleString(currentLocale())} km` : '—'}</td>
                                    <td class="p-4 text-right font-black text-rose-600 whitespace-nowrap">${formatVND(h.cost)}</td>
                                    <td class="p-4 text-right"><button type="button" onclick="viewHistoryDetails(${h.id})" aria-label="Xem chi tiết lịch sử" class="rounded-lg border border-slate-700 px-2.5 py-1.5 text-slate-300 hover:bg-white/5"><i class="fa-regular fa-eye"></i></button></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function updateHistoryFilter(key, value) {
    if (!['vehicleId', 'dateFrom', 'dateTo'].includes(key)) return;
    historyFilters[key] = value;
    renderCurrentTabContent();
}

function clearHistoryFilters() {
    historyFilters = { vehicleId: 'all', dateFrom: '', dateTo: '' };
    renderCurrentTabContent();
}

function viewHistoryDetails(id) {
    if (!currentUser) return;
    const history = DB.get('history').find(item => item.id === id);
    const vehicle = history && DB.get('vehicles').find(item => item.id === history.vehicleId && item.userId === currentUser.id);
    if (!history || !vehicle) return;
    openModal(`
        <div class="p-5 sm:p-6">
            <div class="flex items-center justify-between border-b border-slate-700 pb-4"><div><p class="text-xs font-bold uppercase tracking-wider text-violet-300">Lịch sử bảo dưỡng</p><h3 class="mt-1 text-lg font-black text-slate-100">${history.serviceName ? displayStoredText(history.serviceName) : (currentLanguage === 'en' ? 'Maintenance Record Details' : 'Chi tiết lần bảo dưỡng')}</h3></div><button type="button" onclick="closeModal()" aria-label="${currentLanguage === 'en' ? 'Close' : 'Đóng'}" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button></div>
            <dl class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div class="rounded-xl bg-slate-800 p-3"><dt class="text-xs text-slate-400">Phương tiện</dt><dd class="mt-1 font-bold text-slate-100">${preserveUserText(vehicle.name)} · ${preserveUserText(vehicle.plate)}</dd></div>
                <div class="rounded-xl bg-slate-800 p-3"><dt class="text-xs text-slate-400">Ngày thực hiện</dt><dd class="mt-1 font-bold text-slate-100">${escapeHTML(history.date || '—')}</dd></div>
                <div class="rounded-xl bg-slate-800 p-3"><dt class="text-xs text-slate-400">Đơn vị sửa chữa</dt><dd class="mt-1 font-bold text-slate-100">${history.provider ? displayStoredText(history.provider) : (currentLanguage === 'en' ? 'Garage' : 'Gara')}</dd></div>
                <div class="rounded-xl bg-slate-800 p-3"><dt class="text-xs text-slate-400">Chi phí</dt><dd class="mt-1 font-bold text-rose-300">${formatVND(history.cost)}</dd></div>
                <div class="rounded-xl bg-slate-800 p-3 sm:col-span-2"><dt class="text-xs text-slate-400">ODO lúc bảo dưỡng</dt><dd class="mt-1 font-bold text-slate-100">${history.odo !== undefined && history.odo !== null && history.odo !== '' ? `${Number(history.odo).toLocaleString(currentLocale())} km` : 'Chưa được ghi nhận'}</dd></div>
                <div class="rounded-xl bg-slate-800 p-3 sm:col-span-2"><dt class="text-xs text-slate-400">Ghi chú</dt><dd class="mt-1 whitespace-pre-wrap text-sm text-slate-200">${history.notes ? displayStoredText(history.notes) : (currentLanguage === 'en' ? 'No notes' : 'Không có ghi chú')}</dd></div>
            </dl>
            <div class="mt-5 flex justify-end"><button type="button" onclick="closeModal()" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Đóng</button></div>
        </div>
    `);
}

function openAddHistoryModal() {
    const myVehicles = DB.get('vehicles').filter(v => v.userId === currentUser.id);
    if (myVehicles.length === 0) {
        showToast("Bạn cần thêm xe trước khi ghi chép!", "error");
        return;
    }

    openModal(`
        <div class="p-6">
            <div class="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 class="font-black text-lg text-slate-900">Ghi Nhật Ký Bảo Dưỡng Nhanh</h3>
                <button onclick="closeModal()" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleCreateHistory(event)" class="space-y-4 mt-4">
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Phương tiện thực hiện *</label>
                    <select id="hist-vehicle" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white">
                        ${myVehicles.map(v => `<option data-pvmis-no-translate="true" value="${v.id}">${escapeHTML(v.name)} (${escapeHTML(v.plate)})</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Nội dung thực hiện *</label>
                    <input type="text" id="hist-service" required placeholder="vd: Thay lốp Michelin, thay dầu Motul..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Ngày làm</label>
                        <input type="date" id="hist-date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Chi phí hoá đơn (VNĐ)</label>
                        <input type="number" id="hist-cost" min="0" value="200000" step="10000" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">ODO lúc bảo dưỡng (km, tùy chọn)</label>
                    <input type="number" id="hist-odo" min="0" placeholder="Chưa ghi nhận" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Đơn vị thi công</label>
                    <input type="text" id="hist-provider" placeholder="vd: Head Honda, Michelin Center..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Ghi chú hoá đơn / Bảo hành</label>
                    <textarea id="hist-note" rows="2" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"></textarea>
                </div>
                <div class="pt-4 flex justify-end space-x-3">
                    <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Đóng</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-sm font-bold shadow-md">Lưu hồ sơ</button>
                </div>
            </form>
        </div>
    `);
}

function handleCreateHistory(e) {
    return runAction(e, async () => {
        await API.post('/api/history', {
            vehicleId: fieldValue('hist-vehicle'),
            serviceName: fieldValue('hist-service'),
            date: fieldValue('hist-date'),
            cost: fieldValue('hist-cost'),
            provider: fieldValue('hist-provider'),
            notes: fieldValue('hist-note'),
            odo: fieldValue('hist-odo')
        });
        await DB.load();
        closeModal();
        showToast('Đã thêm bản ghi lịch sử thành công!', 'success');
        renderCurrentTabContent();
    });
}
