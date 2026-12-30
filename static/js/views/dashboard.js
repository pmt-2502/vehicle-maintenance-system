/** Tổng quan của chủ xe. */
function renderDashboardTab(el) {
    const myVehicles = DB.get('vehicles').filter(
        v => v.userId === currentUser.id
    );

    const vehicleIds = myVehicles.map(v => v.id);

    const mySchedules = DB.get('schedules').filter(
        s => vehicleIds.includes(s.vehicleId)
    );

    const myHistory = DB.get('history').filter(
        h => vehicleIds.includes(h.vehicleId)
    );

    const pendingSchedules = mySchedules.filter(
        s => s.status === 'pending'
    );

    const completedSchedules = mySchedules.filter(
        s => s.status === 'completed'
    );

    const totalSpent = myHistory.reduce(
        (sum, item) => sum + (Number(item.cost) || 0), 0
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingSchedules = pendingSchedules.filter(s => {
        const date = new Date(`${s.date}T00:00:00`);
        return !isNaN(date) && date >= today;
    });

    const overdueSchedules = pendingSchedules.filter(s => {
        const date = new Date(`${s.date}T00:00:00`);
        return !isNaN(date) && date < today;
    });

    const recentHistory = [...myHistory]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    const upcomingList = [...pendingSchedules]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 5);

    const costsByMonth = myHistory.reduce((totals, item) => {
        const monthKey = String(item.date || '').slice(0, 7);
        if (!/^\d{4}-\d{2}$/.test(monthKey)) return totals;
        totals.set(monthKey, (totals.get(monthKey) || 0) + (Number(item.cost) || 0));
        return totals;
    }, new Map());
    const monthlyCostData = [...costsByMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-6);
    const maxMonthlyCost = Math.max(0, ...monthlyCostData.map(([, cost]) => cost));
    const vehiclesWithPendingSchedules = myVehicles.filter(v => pendingSchedules.some(s => s.vehicleId === v.id)).length;
    const vehiclesWithoutPendingSchedules = Math.max(0, myVehicles.length - vehiclesWithPendingSchedules);

    const getVehicleName = id => {
        const vehicle = myVehicles.find(v => v.id === id);
        return vehicle ? vehicle.name : 'Phương tiện không xác định';
    };

    el.innerHTML = `
        <div class="space-y-6">

            <!-- PAGE HEADER -->
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <p class="text-sm font-semibold text-brand-600 mb-1">
                        TỔNG QUAN HỆ THỐNG
                    </p>
                    <h2 class="text-2xl font-black text-slate-900">
                        Xin chào, ${preserveUserText(currentUser.name)}!
                    </h2>
                    <p class="text-sm text-slate-500 mt-1">
                        Theo dõi tình trạng phương tiện và lịch bảo dưỡng của bạn.
                    </p>
                </div>

                <button onclick="openAddVehicleModal()"
                    class="bg-brand-600 hover:bg-brand-700 text-white px-5 py-3 rounded-xl text-sm font-bold shadow-lg shadow-brand-500/20 transition">
                    <i class="fa-solid fa-plus mr-2"></i>
                    Thêm phương tiện
                </button>
            </div>

            <!-- STATISTICS -->
            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-slate-500 font-medium">Tổng phương tiện</p>
                            <h3 class="text-3xl font-black text-slate-900 mt-2">
                                ${myVehicles.length}
                            </h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <i class="fa-solid fa-car text-xl"></i>
                        </div>
                    </div>
                    <p class="text-xs text-slate-400 mt-4">Phương tiện đang quản lý</p>
                </div>

                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-slate-500 font-medium">Lịch bảo dưỡng</p>
                            <h3 class="text-3xl font-black text-slate-900 mt-2">
                                ${pendingSchedules.length}
                            </h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                            <i class="fa-solid fa-calendar-check text-xl"></i>
                        </div>
                    </div>
                    <p class="text-xs text-slate-400 mt-4">Lịch đang chờ thực hiện</p>
                </div>

                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-slate-500 font-medium">Đã hoàn thành</p>
                            <h3 class="text-3xl font-black text-slate-900 mt-2">
                                ${completedSchedules.length}
                            </h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <i class="fa-solid fa-circle-check text-xl"></i>
                        </div>
                    </div>
                    <p class="text-xs text-slate-400 mt-4">Lịch bảo dưỡng hoàn tất</p>
                </div>

                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-slate-500 font-medium">Tổng chi phí</p>
                            <h3 class="text-2xl font-black text-slate-900 mt-2">
                                ${formatVND(totalSpent)}
                            </h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                            <i class="fa-solid fa-wallet text-xl"></i>
                        </div>
                    </div>
                    <p class="text-xs text-slate-400 mt-4">Chi phí bảo dưỡng đã ghi nhận</p>
                </div>

            </div>

            <!-- DATA VISUALS -->
            <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <section class="xl:col-span-2 rounded-2xl border border-slate-700 bg-white p-5 sm:p-6">
                    <div class="flex items-start justify-between gap-3">
                        <div>
                            <h3 class="font-black text-base text-slate-100">Chi phí bảo dưỡng theo tháng</h3>
                            <p class="text-xs text-slate-400 mt-1">Từ các bản ghi lịch sử đã lưu</p>
                        </div>
                        <span class="rounded-lg bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-300">${localizedCount(monthlyCostData.length, 'tháng có dữ liệu', 'month with data', 'months with data')}</span>
                    </div>
                    ${monthlyCostData.length ? `
                        <div class="mt-6 flex h-44 items-end gap-3 border-b border-slate-700 pb-2 sm:gap-5">
                            ${monthlyCostData.map(([month, cost]) => {
                                const barHeight = maxMonthlyCost > 0 ? Math.max(8, Math.round((cost / maxMonthlyCost) * 100)) : 0;
                                const monthLabel = new Date(`${month}-01T00:00:00`).toLocaleDateString(currentLocale(), { month: 'short', year: '2-digit' });
                                return `
                                    <div class="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2" title="${monthLabel}: ${formatVND(cost)}">
                                        <span class="hidden text-[10px] text-slate-400 group-hover:block">${formatVND(cost)}</span>
                                        <div class="w-full max-w-12 rounded-t-lg bg-violet-500/80 transition-all group-hover:bg-violet-400" style="height:${barHeight}%"></div>
                                        <span class="text-[10px] text-slate-400">${monthLabel}</span>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    ` : `
                        <div class="mt-5 rounded-xl border border-dashed border-slate-700 p-8 text-center">
                            <i class="fa-solid fa-chart-column text-2xl text-slate-500"></i>
                            <p class="mt-2 text-sm font-semibold text-slate-300">Chưa có dữ liệu chi phí để vẽ biểu đồ</p>
                            <p class="mt-1 text-xs text-slate-500">Chi phí sẽ xuất hiện sau khi bạn ghi nhận lịch sử bảo dưỡng.</p>
                        </div>
                    `}
                </section>

                <section class="rounded-2xl border border-slate-700 bg-white p-5 sm:p-6">
                    <div>
                        <h3 class="font-black text-base text-slate-100">Tình trạng lịch xe</h3>
                        <p class="text-xs text-slate-400 mt-1">Phân bố theo lịch đang chờ</p>
                    </div>
                    ${myVehicles.length ? `
                        <div class="mt-6 space-y-5">
                            <div>
                                <div class="mb-2 flex justify-between text-xs"><span class="text-slate-300">Có lịch đang chờ</span><b class="text-amber-300">${vehiclesWithPendingSchedules}</b></div>
                                <div class="h-2 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-amber-400" style="width:${(vehiclesWithPendingSchedules / myVehicles.length) * 100}%"></div></div>
                            </div>
                            <div>
                                <div class="mb-2 flex justify-between text-xs"><span class="text-slate-300">Chưa có lịch chờ</span><b class="text-emerald-300">${vehiclesWithoutPendingSchedules}</b></div>
                                <div class="h-2 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-emerald-500" style="width:${(vehiclesWithoutPendingSchedules / myVehicles.length) * 100}%"></div></div>
                            </div>
                            <p class="border-t border-slate-700 pt-4 text-[11px] leading-relaxed text-slate-500">Số liệu được tính từ lịch bảo dưỡng đang chờ của từng phương tiện.</p>
                        </div>
                    ` : `<p class="mt-6 rounded-xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">Thêm phương tiện để xem phân bố lịch bảo dưỡng.</p>`}
                </section>
            </div>

            <!-- ALERTS -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div class="bg-white border border-slate-200 rounded-2xl p-5">
                    <div class="flex items-center gap-3 mb-3">
                        <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                            <i class="fa-solid fa-triangle-exclamation"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-slate-900">Lịch đã quá hạn</h3>
                            <p class="text-xs text-slate-500">Cần được kiểm tra</p>
                        </div>
                        <span class="ml-auto text-xl font-black text-rose-600">
                            ${overdueSchedules.length}
                        </span>
                    </div>
                    ${
                        overdueSchedules.length
                        ? `<p class="text-sm text-rose-600">
                            ${currentLanguage === 'en' ? `You have ${localizedCount(overdueSchedules.length, 'lịch', 'maintenance schedule', 'maintenance schedules')} past the planned date.` : `Bạn có ${overdueSchedules.length} lịch bảo dưỡng đã quá ngày dự kiến.`}
                          </p>`
                        : `<p class="text-sm text-slate-500">
                            Không có lịch bảo dưỡng nào quá hạn.
                          </p>`
                    }
                </div>

                <div class="bg-white border border-slate-200 rounded-2xl p-5">
                    <div class="flex items-center gap-3 mb-3">
                        <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <i class="fa-solid fa-calendar-day"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-slate-900">Lịch sắp tới</h3>
                            <p class="text-xs text-slate-500">Các lịch chưa thực hiện</p>
                        </div>
                        <span class="ml-auto text-xl font-black text-emerald-600">
                            ${upcomingSchedules.length}
                        </span>
                    </div>
                    <p class="text-sm text-slate-500">
                        ${
                            upcomingSchedules.length
                            ? 'Bạn có lịch bảo dưỡng sắp tới cần theo dõi.'
                            : 'Hiện chưa có lịch bảo dưỡng sắp tới.'
                        }
                    </p>
                </div>

            </div>

            <!-- MAIN CONTENT -->
            <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">

                <!-- VEHICLE LIST -->
                <div class="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5">
                    <div class="flex items-center justify-between mb-5">
                        <div>
                            <h3 class="font-black text-lg text-slate-900">
                                Phương tiện của tôi
                            </h3>
                            <p class="text-xs text-slate-500 mt-1">
                                Danh sách phương tiện đang được quản lý
                            </p>
                        </div>

                        <button onclick="switchTab('vehicles')"
                            class="text-sm font-bold text-brand-600 hover:text-brand-800">
                            Xem tất cả
                            <i class="fa-solid fa-arrow-right ml-1"></i>
                        </button>
                    </div>

                    ${
                        myVehicles.length === 0
                        ? `
                            <div class="text-center py-10">
                                <i class="fa-solid fa-car text-4xl text-slate-300 mb-3"></i>
                                <p class="font-bold text-slate-600">Chưa có phương tiện</p>
                                <p class="text-sm text-slate-400 mt-1">
                                    Hãy thêm phương tiện đầu tiên của bạn.
                                </p>
                            </div>
                        `
                        : `
                            <div class="space-y-3">
                                ${myVehicles.slice(0, 5).map(v => {

                                    const scheduleCount = pendingSchedules.filter(
                                        s => s.vehicleId === v.id
                                    ).length;

                                    return `
                                        <div class="flex items-center gap-4 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                                            ${vehicleImageTag(v, 'w-16 h-16 rounded-xl object-cover bg-slate-100')}

                                            <div class="flex-1 min-w-0">
                                                <h4 class="font-bold text-slate-900 truncate">
                                                    ${preserveUserText(v.name)}
                                                </h4>
                                                <p class="text-xs text-slate-500 mt-1">
                                                    ${preserveUserText(v.plate)}
                                                </p>
                                                <p class="text-xs text-slate-400 mt-1">
                                                    ODO: ${(Number(v.odo) || 0).toLocaleString(currentLocale())} km
                                                </p>
                                            </div>

                                            <div class="text-right">
                                                <span class="text-xs font-bold text-brand-600">
                                                    ${localizedCount(scheduleCount, 'lịch', 'schedule', 'schedules')}
                                                </span>
                                                <p class="text-xs text-slate-400 mt-1">
                                                    ${escapeHTML(v.type)}
                                                </p>
                                            </div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        `
                    }
                </div>

                <!-- UPCOMING SCHEDULES -->
                <div class="bg-white border border-slate-200 rounded-2xl p-5">
                    <div class="flex items-center justify-between mb-5">
                        <div>
                            <h3 class="font-black text-lg text-slate-900">
                                Lịch bảo dưỡng
                            </h3>
                            <p class="text-xs text-slate-500 mt-1">
                                Các lịch cần theo dõi
                            </p>
                        </div>
                        <i class="fa-solid fa-calendar-check text-brand-600 text-xl"></i>
                    </div>

                    ${
                        upcomingList.length === 0
                        ? `
                            <div class="text-center py-8">
                                <i class="fa-regular fa-calendar text-3xl text-slate-300 mb-3"></i>
                                <p class="text-sm text-slate-500">
                                    Chưa có lịch bảo dưỡng.
                                </p>
                            </div>
                        `
                        : `
                            <div class="space-y-4">
                                ${upcomingList.map(s => `
                                    <div class="border-l-4 border-brand-500 pl-3 py-1">
                                        <p class="font-bold text-sm text-slate-800">
                                            ${displayStoredText(s.serviceName)}
                                        </p>
                                        <p class="text-xs text-slate-500 mt-1">
                                            ${preserveUserText(getVehicleName(s.vehicleId))}
                                        </p>
                                        <p class="text-xs text-brand-600 font-semibold mt-1">
                                            <i class="fa-regular fa-clock mr-1"></i>
                                            ${escapeHTML(s.date || 'Chưa xác định ngày')}
                                        </p>
                                    </div>
                                `).join('')}
                            </div>
                        `
                    }

                    <button onclick="switchTab('schedules')"
                        class="w-full mt-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-sm font-bold text-slate-600 transition">
                        Xem quản lý lịch
                    </button>
                </div>

            </div>

            <!-- RECENT HISTORY -->
            <div class="bg-white border border-slate-200 rounded-2xl p-5">
                <div class="flex items-center justify-between mb-5">
                    <div>
                        <h3 class="font-black text-lg text-slate-900">
                            Hoạt động gần đây
                        </h3>
                        <p class="text-xs text-slate-500 mt-1">
                            Lịch sử bảo dưỡng phương tiện
                        </p>
                    </div>

                    <button onclick="switchTab('history')"
                        class="text-sm font-bold text-brand-600 hover:text-brand-800">
                        Xem lịch sử
                        <i class="fa-solid fa-arrow-right ml-1"></i>
                    </button>
                </div>

                ${
                    recentHistory.length === 0
                    ? `
                        <div class="text-center py-8">
                            <i class="fa-solid fa-clock-rotate-left text-3xl text-slate-300 mb-3"></i>
                            <p class="text-sm text-slate-500">
                                Chưa có hoạt động bảo dưỡng nào được ghi nhận.
                            </p>
                        </div>
                    `
                    : `
                        <div class="overflow-x-auto">
                            <table class="w-full text-sm text-left">
                                <thead>
                                    <tr class="text-xs uppercase text-slate-400 border-b border-slate-100">
                                        <th class="py-3 pr-4">Hạng mục</th>
                                        <th class="py-3 pr-4">Phương tiện</th>
                                        <th class="py-3 pr-4">Ngày</th>
                                        <th class="py-3 text-right">Chi phí</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${recentHistory.map(h => `
                                        <tr class="border-b border-slate-50">
                                            <td class="py-3 pr-4 font-semibold text-slate-800">
                                    ${h.serviceName ? displayStoredText(h.serviceName) : (currentLanguage === 'en' ? 'Maintenance' : 'Bảo dưỡng')}
                                            </td>
                                            <td class="py-3 pr-4 text-slate-500">
                                                ${escapeHTML(getVehicleName(h.vehicleId))}
                                            </td>
                                            <td class="py-3 pr-4 text-slate-500">
                                                ${escapeHTML(h.date || '—')}
                                            </td>
                                            <td class="py-3 text-right font-bold text-slate-800">
                                                ${formatVND(Number(h.cost) || 0)}
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `
                }
            </div>

        </div>
    `;
}


// ======================================================
// QUẢN LÝ PHƯƠNG TIỆN - GIỮ CHỨC NĂNG CŨ
// ======================================================
