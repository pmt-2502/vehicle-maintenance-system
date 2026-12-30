/** Khung ứng dụng: menu, tiêu đề, tìm kiếm, chuyển tab. */
function submitGlobalSearch(e) {
    e.preventDefault();
    const input = e.currentTarget?.querySelector('input')
        || document.getElementById('global-search')
        || document.getElementById('global-search-mobile');
    appSearchQuery = input ? input.value.trim() : '';
    if (currentTab === 'customers' && currentUser.role === 'admin') {
        customerFilters = { ...customerFilters, q: appSearchQuery, page: 1 };
        appSearchQuery = '';
    } else {
        currentTab = currentUser && currentUser.role === 'admin' ? 'admin' : 'vehicles';
    }
    renderApp();
}

function clearGlobalSearch() {
    appSearchQuery = '';
    renderApp();
}

function renderApp() {
    const root = document.getElementById('app-root');

    // Chưa đăng nhập thì hiển thị màn hình đăng nhập
    if (!currentUser) {
        if (root.dataset) delete root.dataset.pvmisLanguage;
        root.innerHTML = renderAuthScreen();
        localizeSubtree(root);
        return;
    }

    // Các mục điều hướng dành cho Owner
    const ownerMenu = [
    { id: 'dashboard', icon: 'fa-chart-line', label: 'Tổng quan', group: 'Tổng quan' },
    { id: 'vehicles', icon: 'fa-car-side', label: 'Phương tiện', group: 'Quản lý' },
    { id: 'schedules', icon: 'fa-calendar-check', label: 'Lịch bảo dưỡng', group: 'Quản lý' },
    { id: 'history', icon: 'fa-clock-rotate-left', label: 'Lịch sử bảo dưỡng', group: 'Quản lý' },
    { id: 'reports', icon: 'fa-chart-pie', label: 'Báo cáo & chi phí', group: 'Phân tích' }
    ];

    // Menu dành cho Admin
    const adminMenu = [
        { id: 'customers', icon: 'fa-users', label: 'Quản lý khách hàng', group: 'Khách hàng' },
        { id: 'admin', icon: 'fa-shield-halved', label: 'Quản trị hệ thống', group: 'Quản trị hệ thống' }
    ];

    const menuItems = currentUser.role === 'admin'
        ? adminMenu
        : ownerMenu;

    const pageInfo = menuItems.find(item => item.id === currentTab)
        || menuItems[0];

    // Nếu tab không hợp lệ với quyền hiện tại
    if (!menuItems.some(item => item.id === currentTab)) {
        currentTab = menuItems[0].id;
    }

    const activePage = menuItems.find(item => item.id === currentTab);

    const searchPlaceholder = currentUser.role !== 'admin'
        ? 'Tìm phương tiện theo tên hoặc biển số'
        : currentTab === 'customers' ? 'Tìm khách hàng theo tên, SĐT, biển số' : 'Tìm người dùng hoặc dịch vụ';

    const ownerVehicleIdsForAlerts = currentUser.role === 'admin'
        ? []
        : DB.get('vehicles').filter(v => v.userId === currentUser.id).map(v => v.id);
    const pendingScheduleNoticeCount = currentUser.role === 'admin'
        ? 0
        : DB.get('schedules').filter(s => ownerVehicleIdsForAlerts.includes(s.vehicleId) && s.status === 'pending').length;

    const renderMenuItem = (item) => `
        <button
            onclick="switchTab('${item.id}')"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-semibold transition-all
            ${currentTab === item.id
                ? 'bg-violet-500/15 text-violet-200 border border-violet-500/25'
                : 'text-slate-400 hover:text-white hover:bg-white/5'}">

            <i class="fa-solid ${item.icon} w-5 text-center"></i>
            <span class="min-w-0 flex-1 text-left leading-5">${item.label}</span>

            ${currentTab === item.id
                ? '<i class="fa-solid fa-chevron-right ml-auto text-xs"></i>'
                : ''}
        </button>
    `;

    const groupedMenuItems = menuItems.map((item, index) => `
        ${index === 0 || menuItems[index - 1].group !== item.group ? `<p class="px-4 ${index ? 'mt-7' : ''} mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-[2px]">${item.group}</p>` : ''}
        ${renderMenuItem(item)}
    `).join('');

    if (root.dataset) delete root.dataset.pvmisLanguage;
    root.innerHTML = `
        <div class="pvmis-shell min-h-screen flex bg-[#F5F6FA]">

            <!-- SIDEBAR -->
            <aside class="pvmis-sidebar hidden md:flex h-screen min-h-0 sticky top-0 w-64 shrink-0 bg-[#17172B] text-white flex-col">

                <!-- LOGO -->
                <div class="px-6 py-7 border-b border-white/10">
                    <div class="flex items-center gap-3">

                        <div class="w-11 h-11 rounded-2xl bg-violet-600 flex items-center justify-center shadow-lg shadow-black/20">
                            <i class="fa-solid fa-car-side text-xl"></i>
                        </div>

                        <div>
                            <h1 class="text-xl font-extrabold tracking-wide">
                                PVMIS
                            </h1>

                            <p class="text-[10px] text-slate-400 tracking-widest uppercase">
                                Vehicle Management
                            </p>
                        </div>

                    </div>
                </div>

                <!-- NAVIGATION -->
                <div class="pvmis-sidebar-nav flex-1 min-h-0 px-4 py-6">

                    <nav class="space-y-2">
                        ${groupedMenuItems}
                    </nav>
                </div>

                <!-- SIDEBAR FOOTER -->
                <div class="pvmis-sidebar-footer p-4 border-t border-white/10">
                    <div class="px-1 pb-3">
                        <p class="text-[10px] font-bold text-slate-500 uppercase tracking-[2px] mb-2">
                            System
                        </p>

                        <div class="flex items-center gap-3 text-slate-400 text-sm px-1 min-w-0">
                            <i class="fa-solid fa-circle-check text-emerald-400 shrink-0"></i>
                            <span class="min-w-0">${currentLanguage === 'en' ? 'System Ready' : 'Hệ thống sẵn sàng'}</span>
                        </div>
                    </div>

                    <div class="bg-white/5 rounded-xl p-3">
                        <div class="flex items-center gap-3">

                            <img
                                src="${escapeHTML(currentUser.avatar || '')}"
                                class="w-10 h-10 rounded-full border border-white/20 bg-slate-700"
                                alt="Avatar">

                            <div class="min-w-0">
                                <p class="text-sm font-bold truncate">
                                    ${preserveUserText(currentUser.name)}
                                </p>

                                <p class="text-[10px] text-indigo-300 uppercase font-bold tracking-wider">
                                    ${currentUser.role === 'admin' ? 'Administrator' : 'Vehicle Owner'}
                                </p>
                            </div>

                        </div>
                    </div>
                </div>

            </aside>


            <!-- MAIN CONTENT -->
            <div class="flex-1 min-w-0 flex flex-col">

                <!-- HEADER -->
                <header class="pvmis-header min-h-[76px] bg-white border-b border-slate-200 px-5 md:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">

                    <div>
                        <h2 class="text-lg md:text-xl font-extrabold text-slate-800">
                            ${activePage.label}
                        </h2>

                        <p class="text-[11px] text-slate-400 mt-1 hidden sm:block">
                            Workspace <span class="mx-1 text-slate-600">/</span> ${activePage.label}
                        </p>
                    </div>

                    <form onsubmit="submitGlobalSearch(event)" class="hidden lg:block flex-1 max-w-md mx-2 relative">
                        <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none"></i>
                        <input id="global-search" type="search" value="${escapeHTML(appSearchQuery)}" placeholder="${searchPlaceholder}" class="w-full pl-9 pr-16 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500">
                        ${appSearchQuery ? `<button type="button" onclick="clearGlobalSearch()" aria-label="Xóa tìm kiếm" class="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/5">Xóa</button>` : `<kbd class="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 border border-slate-700 rounded px-1.5 py-0.5">ENTER</kbd>`}
                    </form>

                    <div class="flex items-center gap-3">

                        <!-- DATABASE STATUS -->
                        <div class="hidden xl:flex items-center gap-2 px-3 py-2 rounded-full bg-emerald-50 border border-emerald-100">
                            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                            <span class="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                                Đã kết nối máy chủ
                            </span>
                        </div>

                        ${themeToggleMarkup()}

                        <!-- ACTIONABLE MAINTENANCE REMINDER -->
                        ${currentUser.role !== 'admin' ? `
                            <button
                                onclick="switchTab('schedules')"
                                title="${currentLanguage === 'en' ? localizedCount(pendingScheduleNoticeCount, 'lịch bảo dưỡng đang chờ', 'pending maintenance schedule', 'pending maintenance schedules') : `${pendingScheduleNoticeCount} lịch bảo dưỡng đang chờ`}"
                                aria-label="${currentLanguage === 'en' ? `Open Maintenance Schedules, ${localizedCount(pendingScheduleNoticeCount, 'lịch chờ', 'pending schedule', 'pending schedules')}` : `Mở lịch bảo dưỡng, ${pendingScheduleNoticeCount} lịch đang chờ`}"
                                class="relative w-10 h-10 rounded-xl border border-slate-200 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 transition">
                                <i class="fa-regular fa-bell"></i>
                                ${pendingScheduleNoticeCount ? `<span class="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] leading-4 font-bold">${pendingScheduleNoticeCount}</span>` : ''}
                            </button>
                        ` : ''}

                        ${languageToggleMarkup()}

                        <!-- PROFILE -->
                        <div class="relative pl-3 border-l border-slate-200">
                            <button type="button" onclick="toggleAccountMenu()" aria-label="Mở menu tài khoản" aria-haspopup="true" class="flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-white/5">
                            <img
                                src="${escapeHTML(currentUser.avatar || '')}"
                                class="w-9 h-9 rounded-full border border-slate-200"
                                alt="User">

                            <div class="hidden lg:block">
                                <p class="text-xs font-bold text-slate-800">
                                    ${preserveUserText(currentUser.name)}
                                </p>

                                <p class="text-[10px] text-slate-400">
                                    ${escapeHTML(currentUser.email)}
                                </p>
                            </div>
                                <i class="fa-solid fa-chevron-down text-[10px] text-slate-500 hidden sm:block"></i>
                            </button>
                            <div id="account-menu" class="hidden absolute right-0 top-full mt-2 w-60 rounded-2xl border border-slate-700 bg-slate-900 p-2 shadow-2xl z-50">
                                <div class="px-3 py-2 border-b border-slate-700">
                                    <p class="text-sm font-bold text-slate-100">${preserveUserText(currentUser.name)}</p>
                                    <p class="text-xs text-slate-400">${escapeHTML(currentUser.role === 'admin' ? 'Quản trị viên' : 'Chủ phương tiện')}</p>
                                </div>
                                <button type="button" onclick="openAccountModal()" class="w-full mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5"><i class="fa-regular fa-user w-4"></i> Thông tin cá nhân</button>
                                <button type="button" onclick="openChangePasswordModal()" class="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5"><i class="fa-solid fa-key w-4"></i> Đổi mật khẩu</button>
                                <button type="button" onclick="handleLogout()" class="w-full mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-500/10">
                                    <i class="fa-solid fa-arrow-right-from-bracket w-4"></i> Đăng xuất
                                </button>
                            </div>
                        </div>

                    </div>

                </header>


                <!-- MOBILE NAVIGATION -->
                <div class="pvmis-mobile-nav md:hidden bg-white border-b border-slate-200 px-3 py-3 overflow-x-auto sticky top-[76px] z-20">
                    <nav class="flex gap-2 min-w-max">
                        ${menuItems.map(item => `
                            <button
                                onclick="switchTab('${item.id}')"
                                class="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition
                                ${currentTab === item.id
                                    ? 'bg-violet-600 text-white shadow-sm'
                                    : 'text-slate-400 bg-slate-900 hover:bg-white/5 hover:text-white'}">

                                <i class="fa-solid ${item.icon}"></i>
                                ${item.label}

                            </button>
                        `).join('')}
                    </nav>
                </div>


                <!-- PAGE CONTENT -->
                <main class="flex-1 p-4 md:p-8">

                    <div class="max-w-[1600px] mx-auto">

                        <form onsubmit="submitGlobalSearch(event)" class="lg:hidden relative mb-5">
                            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none"></i>
                            <input id="global-search-mobile" type="search" value="${escapeHTML(appSearchQuery)}" placeholder="${searchPlaceholder}" class="w-full pl-9 pr-16 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500">
                            <button type="submit" aria-label="Tìm kiếm" class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-violet-600 text-white hover:bg-violet-700"><i class="fa-solid fa-arrow-right"></i></button>
                        </form>

                        ${currentUser.role === 'owner' && !currentUser.phone ? `
                            <div class="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                                <span class="font-semibold text-slate-700"><i class="fa-solid fa-phone mr-2 text-amber-500"></i>Tài khoản của bạn chưa có số điện thoại liên hệ.</span>
                                <button type="button" onclick="openAccountModal()" class="shrink-0 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700">Cập nhật ngay</button>
                            </div>
                        ` : ''}

                        <div id="tab-viewport"></div>

                    </div>

                </main>


                <!-- FOOTER -->
                <footer class="pvmis-footer bg-white border-t border-slate-200 px-6 py-5 text-center">

                    <p class="text-xs font-semibold text-slate-600">
                        PVMIS – Personal Vehicle Maintenance Information System
                    </p>

                    <p class="text-[11px] text-slate-400 mt-1">
                        Theo dõi phương tiện, lịch bảo dưỡng và chi phí trong một không gian quản lý.
                    </p>

                </footer>

            </div>

        </div>
    `;

    // Render lại nội dung nghiệp vụ hiện tại
    renderCurrentTabContent();
    localizeSubtree(root);
}

function switchTab(tab) {
    currentTab = tab;
    renderApp();
}

function renderCurrentTabContent() {
    const viewport = document.getElementById('tab-viewport');
    if (!viewport) return;
    if (viewport.dataset) delete viewport.dataset.pvmisLanguage;
     if (currentTab === 'dashboard') {
        renderDashboardTab(viewport);
        localizeSubtree(viewport);
        return;
    }

    if (currentTab === 'vehicles') renderVehiclesTab(viewport);
    else if (currentTab === 'schedules') renderSchedulesTab(viewport);
    else if (currentTab === 'history') renderHistoryTab(viewport);
    else if (currentTab === 'reports') renderReportsTab(viewport);
    else if (currentTab === 'customers') renderCustomersTab(viewport);
    else if (currentTab === 'admin') renderAdminTab(viewport);
    localizeSubtree(viewport);
}
