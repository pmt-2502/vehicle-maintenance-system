/** Báo cáo chi phí và xuất CSV. */
function renderReportsTab(el) {
    const myVehicles = DB.get('vehicles').filter(v => v.userId === currentUser.id);
    const vehicleIds = myVehicles.map(v => v.id);
    const history = DB.get('history').filter(h => vehicleIds.includes(h.vehicleId));
    const schedules = DB.get('schedules').filter(s => vehicleIds.includes(s.vehicleId));

    const totalCost = history.reduce((acc, cur) => acc + (Number(cur.cost) || 0), 0);
    const avgCostPerVehicle = myVehicles.length > 0 ? (totalCost / myVehicles.length) : 0;
    const completedScheduleCount = schedules.filter(s => s.status === 'completed').length;
    const pendingScheduleCount = schedules.filter(s => s.status === 'pending').length;
    const reportCostsByMonth = history.reduce((totals, item) => {
        const monthKey = String(item.date || '').slice(0, 7);
        if (!/^\d{4}-\d{2}$/.test(monthKey)) return totals;
        totals.set(monthKey, (totals.get(monthKey) || 0) + (Number(item.cost) || 0));
        return totals;
    }, new Map());
    const reportMonthlyData = [...reportCostsByMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-8);
    const reportMonthlyMax = Math.max(0, ...reportMonthlyData.map(([, cost]) => cost));

    el.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
                <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Báo cáo & Phân tích chi phí</h2>
                <p class="text-slate-500 text-sm">Tổng hợp ngân sách bảo dưỡng định kỳ và các chi phí phát sinh</p>
            </div>
            <button onclick="exportCSVData()" class="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-emerald-500/20 transition">
                <i class="fa-solid fa-file-excel"></i>
                <span>Xuất báo cáo (CSV)</span>
            </button>
        </div>

        <!-- METRICS CARDS -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div class="absolute -right-3 -bottom-3 text-slate-100 text-7xl font-black select-none pointer-events-none">
                    <i class="fa-solid fa-wallet"></i>
                </div>
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Tổng chi phí bảo dưỡng</span>
                <div class="text-2xl sm:text-3xl font-black text-rose-600 mt-2">${formatVND(totalCost)}</div>
                <p class="text-xs text-slate-400 mt-2">${currentLanguage === 'en' ? `Based on ${localizedCount(history.length, 'lần bảo trì thực tế', 'actual maintenance visit', 'actual maintenance visits')}` : `Dựa trên ${history.length} lần bảo trì thực tế`}</p>
            </div>

            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div class="absolute -right-3 -bottom-3 text-slate-100 text-7xl font-black select-none pointer-events-none">
                    <i class="fa-solid fa-car-side"></i>
                </div>
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Lần bảo dưỡng đã ghi</span>
                <div class="text-2xl sm:text-3xl font-black text-slate-800 mt-2">${history.length}</div>
                <p class="text-xs text-slate-400 mt-2">Trong sổ lịch sử bảo dưỡng</p>
            </div>

            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div class="absolute -right-3 -bottom-3 text-slate-100 text-7xl font-black select-none pointer-events-none">
                    <i class="fa-solid fa-car-side"></i>
                </div>
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Phương tiện quản lý</span>
                <div class="text-2xl sm:text-3xl font-black text-slate-800 mt-2">${myVehicles.length}</div>
                <p class="text-xs text-slate-400 mt-2">Đang được theo dõi trong tài khoản</p>
            </div>

            <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div class="absolute -right-3 -bottom-3 text-slate-100 text-7xl font-black select-none pointer-events-none">
                    <i class="fa-solid fa-chart-line"></i>
                </div>
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Trung bình / mỗi xe</span>
                <div class="text-2xl sm:text-3xl font-black text-brand-600 mt-2">${formatVND(avgCostPerVehicle)}</div>
                <p class="text-xs text-slate-400 mt-2">${localizedCount(pendingScheduleCount, 'lịch chờ', 'pending schedule', 'pending schedules')} · ${localizedCount(completedScheduleCount, 'lịch hoàn thành', 'completed schedule', 'completed schedules')}</p>
            </div>
        </div>

        <section class="mb-8 rounded-2xl border border-slate-700 bg-white p-5 sm:p-6">
            <div class="flex items-start justify-between gap-3">
                <div><h3 class="font-black text-base text-slate-100">Xu hướng chi phí theo tháng</h3><p class="mt-1 text-xs text-slate-400">Tổng hợp từ các bản ghi lịch sử hiện có</p></div>
                <span class="rounded-lg bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-300">${localizedCount(reportMonthlyData.length, 'tháng', 'month', 'months')}</span>
            </div>
            ${reportMonthlyData.length ? `<div class="mt-6 flex h-48 items-end gap-3 border-b border-slate-700 pb-2 sm:gap-5">${reportMonthlyData.map(([month, cost]) => {
                const height = reportMonthlyMax ? Math.max(8, Math.round((cost / reportMonthlyMax) * 100)) : 0;
                const label = new Date(`${month}-01T00:00:00`).toLocaleDateString(currentLocale(), { month: 'short', year: '2-digit' });
                return `<div class="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2" title="${label}: ${formatVND(cost)}"><div class="w-full max-w-12 rounded-t-lg bg-violet-500/80 transition-all group-hover:bg-violet-400" style="height:${height}%"></div><span class="text-[10px] text-slate-400">${label}</span></div>`;
            }).join('')}</div>` : `<div class="mt-5 rounded-xl border border-dashed border-slate-700 p-8 text-center"><i class="fa-solid fa-chart-column text-2xl text-slate-500"></i><p class="mt-2 text-sm font-semibold text-slate-300">Chưa có dữ liệu chi phí để vẽ biểu đồ</p><p class="mt-1 text-xs text-slate-500">Biểu đồ sẽ cập nhật khi có bản ghi bảo dưỡng.</p></div>`}
        </section>

        <!-- CHI TIẾT TỪNG XE -->
        <h3 class="font-extrabold text-lg text-slate-900 mb-4">Chi tiết chi phí theo từng xe</h3>
        ${myVehicles.length === 0 ? `
            <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <i class="fa-solid fa-chart-simple text-3xl text-slate-300"></i>
                <p class="mt-3 font-bold text-slate-700">Chưa có dữ liệu phương tiện</p>
                <p class="mt-1 text-sm text-slate-500">Thêm phương tiện và ghi nhận bảo dưỡng để bắt đầu xem báo cáo.</p>
                <button onclick="switchTab('vehicles')" class="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700">Mở danh sách phương tiện</button>
            </div>
        ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${myVehicles.map(v => {
                const vHistory = history.filter(h => h.vehicleId === v.id);
                const vCost = vHistory.reduce((s, i) => s + i.cost, 0);
                const pct = totalCost > 0 ? ((vCost / totalCost) * 100).toFixed(1) : 0;

                return `
                    <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
                        <div>
                            <div class="flex justify-between items-center pb-3 border-b border-slate-100">
                                <div>
                                    <h4 class="font-bold text-slate-900">${preserveUserText(v.name)}</h4>
                                    <span class="text-xs font-semibold text-slate-400">${preserveUserText(v.plate)} - ${escapeHTML(v.type)}</span>
                                </div>
                                <div class="text-right">
                                    <span class="font-black text-rose-600 block text-base">${formatVND(vCost)}</span>
                                    <span class="text-[11px] font-bold text-slate-400">${pct}% tổng chi tiêu</span>
                                </div>
                            </div>

                            <div class="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
                                <div class="bg-brand-600 h-2 rounded-full" style="width: ${pct}%"></div>
                            </div>

                            <div class="mt-4 space-y-2">
                                <span class="text-[11px] font-bold uppercase text-slate-400 block tracking-wider">Các khoản bảo dưỡng:</span>
                                ${vHistory.length === 0 ? `<p class="text-xs text-slate-400 italic">Chưa phát sinh chi phí.</p>` : ''}
                                ${vHistory.slice(0, 3).map(item => `
                                    <div class="flex justify-between items-center text-xs">
                                        <span class="text-slate-600 truncate max-w-[200px]">• ${displayStoredText(item.serviceName)} (${preserveUserText(item.date)})</span>
                                        <span class="font-bold text-slate-700">${formatVND(item.cost)}</span>
                                    </div>
                                `).join('')}
                                ${vHistory.length > 3 ? `<p class="text-[11px] text-slate-400 pt-1">+ ${vHistory.length - 3} khoản chi tiêu khác...</p>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
        `}
    `;
}

function exportCSVData() {
    const myVehicles = DB.get('vehicles').filter(v => v.userId === currentUser.id);
    const vehicleIds = myVehicles.map(v => v.id);
    const history = DB.get('history').filter(h => vehicleIds.includes(h.vehicleId));

    if (history.length === 0) {
        showToast("Không có dữ liệu lịch sử để xuất file!", "info");
        return;
    }

    const csvCell = value => {
        const text = String(value ?? '');
        const formulaSafe = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
        return `"${formulaSafe.replace(/"/g, '""')}"`;
    };
    let csvContent = "\uFEFF";
    csvContent += currentLanguage === 'en'
        ? "ID,Service Date,Vehicle,License Plate,Service,Cost (VND),Service Provider,Notes,Odometer (km)\n"
        : "Mã,Ngày thực hiện,Phương tiện,Biển kiểm soát,Hạng mục,Chi phí (VNĐ),Đơn vị thực hiện,Ghi chú,ODO (km)\n";

    history.forEach(h => {
        const v = myVehicles.find(x => x.id === h.vehicleId);
        const vehicleName = v ? v.name : '';
        const vehiclePlate = v ? v.plate : '';
        csvContent += [h.id, h.date, vehicleName, vehiclePlate, h.serviceName, h.cost, h.provider || '', h.notes || '', h.odo ?? ''].map(csvCell).join(',') + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const safeUserName = String(currentUser.name || 'PVMIS').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'PVMIS';
    link.setAttribute("download", `${currentLanguage === 'en' ? 'Maintenance_Report' : 'BaoCao_BaoDuong'}_${safeUserName}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Đã xuất file báo cáo CSV thành công!", "success");
}
