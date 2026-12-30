/** Đăng nhập, đăng ký và tài khoản cá nhân. */
function renderAuthScreen() {
    return `
        <div class="pvmis-auth min-h-screen bg-slate-900 flex flex-col items-stretch p-4 sm:p-6 lg:px-8 relative">
            <!-- Background ambient glow -->
            <div class="mx-auto flex w-full max-w-5xl justify-end gap-2 py-2">${languageToggleMarkup()}<div class="rounded-xl">${themeToggleMarkup('border-slate-500/40 text-slate-200 hover:bg-white/10')}</div></div>
            <div class="pvmis-auth-panel mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100/10 relative z-10">

                <!-- LEFT HERO SECTION (LOGO, SLOGAN & ILLUSTRATION) -->
                <div class="pvmis-auth-brand lg:col-span-6 bg-[#10131D] p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
                    <!-- Background Car Graphic -->
                    <div class="absolute -right-12 -bottom-12 opacity-5 pointer-events-none text-[220px]">
                        <i class="fa-solid fa-car-side"></i>
                    </div>

                    <div class="relative z-10">
                        <!-- Logo -->
                        <div class="flex items-center space-x-3 mb-6">
                            <div class="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner">
                                <i class="fa-solid fa-shield-halved text-2xl text-indigo-300"></i>
                            </div>
                            <div>
                                <h2 class="text-xl font-black tracking-tight text-white leading-none">PVMIS SYSTEM</h2>
                                <span class="text-[11px] font-bold text-indigo-200 tracking-widest uppercase">Smart Vehicle Care</span>
                            </div>
                        </div>

                        <!-- Slogan -->
                        <h3 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight mt-4">
                            Chăm sóc thông minh,<br>
                            <span class="text-indigo-300">Vận hành bền bỉ.</span>
                        </h3>
                        <p class="text-indigo-100 text-sm mt-3 leading-relaxed font-normal">
                            Nền tảng quản lý thông tin bảo dưỡng phương tiện cá nhân, tự động theo dõi lịch trình, tối ưu hoá phụ tùng và kiểm soát chi phí sửa chữa chính xác.
                        </p>

                        <!-- Minh hoạ ảnh xe chuyên nghiệp -->
                        <div class="mt-6 rounded-2xl overflow-hidden border border-white/20 shadow-lg relative group">
                            <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80"
                                 class="w-full h-40 object-cover transform group-hover:scale-105 transition duration-500"
                                 alt="Xe minh họa">
                            <div class="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent flex items-end p-4">
                                <div class="flex items-center justify-between w-full text-xs">
                                    <span class="font-bold flex items-center text-emerald-400">
                                        <i class="fa-solid fa-check-circle mr-1.5"></i> Chuẩn mốc bảo trì định kỳ
                                    </span>
                                    <span class="text-white/80 bg-white/20 px-2 py-0.5 rounded backdrop-blur-sm">Odo Tracker</span>
                                </div>
                            </div>
                        </div>

                        <!-- Feature Pills -->
                        <div class="grid grid-cols-2 gap-2 mt-4 text-xs">
                            <div class="flex items-center space-x-2 bg-white/10 px-3 py-2 rounded-xl backdrop-blur-sm">
                                <i class="fa-solid fa-bell text-amber-300"></i>
                                <span>Nhắc hẹn bảo dưỡng</span>
                            </div>
                            <div class="flex items-center space-x-2 bg-white/10 px-3 py-2 rounded-xl backdrop-blur-sm">
                                <i class="fa-solid fa-file-invoice-dollar text-emerald-300"></i>
                                <span>Kiểm soát chi phí</span>
                            </div>
                        </div>
                    </div>

                    <div class="relative z-10 pt-6 mt-6 border-t border-white/10">
                        <p class="text-xs text-slate-400"><i class="fa-solid fa-hard-drive mr-2 text-violet-300"></i>Dữ liệu được lưu tập trung và bảo vệ theo tài khoản.</p>
                    </div>
                </div>

                <!-- RIGHT FORM SECTION (LOGIN / REGISTER CHUẨN BẢO MẬT) -->
                <div class="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-white">
                    <div class="mb-8">
                        <h3 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            ${isRegisterMode ? 'Tạo tài khoản mới' : 'Đăng nhập hệ thống'}
                        </h3>
                        <p class="text-slate-500 text-sm mt-1.5">
                            ${isRegisterMode
                                ? 'Đăng ký tài khoản để quản lý các phương tiện cá nhân của bạn'
                                : 'Vui lòng xác thực tài khoản để truy cập vào trung tâm điều khiển'}
                        </p>
                    </div>

                    ${!isRegisterMode ? `
                        <!-- LOGIN FORM -->
                        <form onsubmit="handleAuthSubmit(event)" class="space-y-4">
                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Địa chỉ Email</label>
                                <div class="relative">
                                    <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 text-sm"><i class="fa-regular fa-envelope"></i></span>
                                    <input type="email" id="auth-email" required placeholder="nhap.email@domain.com" class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition">
                                </div>
                            </div>

                            <div>
                                <div class="flex justify-between items-center mb-1.5">
                                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-700">Mật khẩu</label>
                                </div>
                                <div class="relative">
                                    <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 text-sm"><i class="fa-solid fa-lock"></i></span>
                                    <input type="password" id="auth-pass" required placeholder="••••••••" class="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition">
                                    <button type="button" onclick="togglePasswordVisibility('auth-pass', this)" class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
                                        <i class="fa-regular fa-eye"></i>
                                    </button>
                                </div>
                            </div>

                            <div class="flex items-center justify-between text-xs pt-1">
                                <label class="flex items-center space-x-2 text-slate-600 cursor-pointer">
                                    <input type="checkbox" id="auth-remember" checked class="rounded border-slate-300 text-brand-600 focus:ring-brand-500">
                                    <span>Ghi nhớ phiên đăng nhập</span>
                                </label>
                            </div>

                            <button type="submit" class="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-lg shadow-brand-500/25 flex items-center justify-center space-x-2">
                                <i class="fa-solid fa-arrow-right-to-bracket"></i>
                                <span>Đăng nhập hệ thống</span>
                            </button>
                        </form>

                        <div class="mt-8 text-center text-xs text-slate-500">
                            Chưa có tài khoản sở hữu xe?
                            <button onclick="toggleAuthMode(true)" class="font-bold text-brand-600 hover:text-brand-800 hover:underline ml-1">Đăng ký ngay</button>
                        </div>
                    ` : `
                        <!-- REGISTER FORM -->
                        <form onsubmit="handleRegisterSubmit(event)" class="space-y-4">
                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Họ và tên của bạn</label>
                                <div class="relative">
                                    <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 text-sm"><i class="fa-regular fa-user"></i></span>
                                    <input type="text" id="reg-name" required placeholder="vd: Nguyễn Văn An" class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition">
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Địa chỉ Email</label>
                                <div class="relative">
                                    <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 text-sm"><i class="fa-regular fa-envelope"></i></span>
                                    <input type="email" id="reg-email" required placeholder="nhap.email@domain.com" class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition">
                                </div>
                            </div>

                            <div>
                                <label for="reg-phone" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Số điện thoại</label>
                                <div class="relative">
                                    <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 text-sm"><i class="fa-solid fa-phone"></i></span>
                                    <input type="tel" id="reg-phone" required maxlength="20" autocomplete="tel" placeholder="vd: 0912 345 678" class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition">
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Mật khẩu</label>
                                <div class="relative">
                                    <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 text-sm"><i class="fa-solid fa-lock"></i></span>
                                    <input type="password" id="reg-pass" required minlength="8" autocomplete="new-password" placeholder="Tối thiểu 8 ký tự" class="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition">
                                    <button type="button" onclick="togglePasswordVisibility('reg-pass', this)" class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
                                        <i class="fa-regular fa-eye"></i>
                                    </button>
                                </div>
                            </div>

                            <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2">
                                <i class="fa-solid fa-user-plus"></i>
                                <span>Đăng ký tài khoản</span>
                            </button>
                        </form>

                        <div class="mt-8 text-center text-xs text-slate-500">
                            Đã có tài khoản?
                            <button onclick="toggleAuthMode(false)" class="font-bold text-brand-600 hover:text-brand-800 hover:underline ml-1">Quay lại Đăng nhập</button>
                        </div>
                    `}
                </div>
            </div>

            <section id="platform-intro" class="mx-auto mt-10 w-full max-w-5xl rounded-3xl border border-slate-700 bg-white p-6 sm:p-9 shadow-xl">
                <div class="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
                    <div><p class="text-xs font-black uppercase tracking-[.22em] text-violet-400">PVMIS · Chăm sóc xe chủ động</p><h2 class="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Một nơi để nắm rõ tình trạng và chi phí phương tiện.</h2><p class="mt-3 max-w-2xl text-sm leading-6 text-slate-500">PVMIS giúp bạn lưu hồ sơ xe, theo dõi ODO, lập lịch bảo dưỡng và xem lại chi phí đã phát sinh. Dữ liệu được lưu an toàn trên máy chủ.</p><a href="#platform-features" class="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700">Khám phá tính năng <i class="fa-solid fa-arrow-down"></i></a></div>
                    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <article class="rounded-2xl border border-slate-200 bg-slate-50 p-4"><i class="fa-solid fa-car-side text-violet-500"></i><h3 class="mt-3 font-extrabold text-slate-900">Hồ sơ phương tiện</h3><p class="mt-1 text-xs leading-5 text-slate-500">Theo dõi thông tin xe và chỉ số ODO.</p></article>
                        <article class="rounded-2xl border border-slate-200 bg-slate-50 p-4"><i class="fa-regular fa-calendar-check text-violet-500"></i><h3 class="mt-3 font-extrabold text-slate-900">Lịch bảo dưỡng</h3><p class="mt-1 text-xs leading-5 text-slate-500">Nhìn rõ lịch sắp tới và lịch đã quá hạn.</p></article>
                        <article class="rounded-2xl border border-slate-200 bg-slate-50 p-4"><i class="fa-solid fa-receipt text-violet-500"></i><h3 class="mt-3 font-extrabold text-slate-900">Lịch sử và chi phí</h3><p class="mt-1 text-xs leading-5 text-slate-500">Ghi nhận dịch vụ, ngày thực hiện, chi phí và ODO nếu có.</p></article>
                        <article class="rounded-2xl border border-slate-200 bg-slate-50 p-4"><i class="fa-solid fa-chart-pie text-violet-500"></i><h3 class="mt-3 font-extrabold text-slate-900">Báo cáo thực tế</h3><p class="mt-1 text-xs leading-5 text-slate-500">Tổng hợp từ dữ liệu đã lưu trong tài khoản.</p></article>
                    </div>
                </div>
            </section>

            <section id="platform-features" class="mx-auto mt-6 w-full max-w-5xl rounded-3xl border border-slate-700 bg-white p-6 sm:p-9 shadow-xl">
                <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p class="text-xs font-black uppercase tracking-[.22em] text-violet-400">Tính năng</p><h2 class="mt-2 text-2xl font-black text-slate-900">Quản lý đơn giản, thông tin rõ ràng</h2></div><p class="max-w-xl text-sm leading-6 text-slate-500">Tập trung vào những việc chủ xe cần theo dõi thường xuyên, không tạo số liệu giả hoặc lịch nhắc không gắn với dữ liệu.</p></div>
                <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3"><article class="rounded-2xl bg-slate-50 p-5"><span class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><i class="fa-solid fa-gauge-high"></i></span><h3 class="mt-4 font-extrabold text-slate-900">Theo dõi ODO</h3><p class="mt-2 text-sm leading-6 text-slate-500">Ghi nhận số km mới nhất và xem lại mức ODO trong hồ sơ xe.</p></article><article class="rounded-2xl bg-slate-50 p-5"><span class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><i class="fa-solid fa-list-check"></i></span><h3 class="mt-4 font-extrabold text-slate-900">Lập kế hoạch</h3><p class="mt-2 text-sm leading-6 text-slate-500">Tạo, cập nhật và hoàn tất lịch bảo dưỡng cho từng phương tiện.</p></article><article class="rounded-2xl bg-slate-50 p-5"><span class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><i class="fa-solid fa-file-lines"></i></span><h3 class="mt-4 font-extrabold text-slate-900">Lưu hồ sơ chi phí</h3><p class="mt-2 text-sm leading-6 text-slate-500">Xem lịch sử, lọc theo xe và thời gian, hoặc xuất báo cáo CSV.</p></article></div>
            </section>

            <section id="how-it-works" class="mx-auto mt-6 w-full max-w-5xl rounded-3xl border border-slate-700 bg-white p-6 sm:p-9 shadow-xl">
                <p class="text-xs font-black uppercase tracking-[.22em] text-violet-400">Bắt đầu sử dụng</p><h2 class="mt-2 text-2xl font-black text-slate-900">Quy trình quản lý phương tiện</h2>
                <ol class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">${[['01','Tạo tài khoản','Đăng ký Owner để bắt đầu.'],['02','Thêm phương tiện','Nhập thông tin xe và ODO hiện tại.'],['03','Lên lịch','Chọn hạng mục, ngày dự kiến và chi phí.'],['04','Ghi nhận hoàn tất','Cập nhật chi phí thực tế để lưu lịch sử.'],['05','Theo dõi báo cáo','Lọc lịch sử, xem chi phí và xuất CSV.']].map(([n,title,desc]) => `<li class="rounded-2xl border border-slate-200 p-4"><span class="text-xs font-black text-violet-500">${n}</span><h3 class="mt-2 text-sm font-extrabold text-slate-900">${title}</h3><p class="mt-1 text-xs leading-5 text-slate-500">${desc}</p></li>`).join('')}</ol>
            </section>

            <footer class="mx-auto mt-8 w-full max-w-5xl rounded-3xl border border-slate-700 bg-[#10131D] p-6 text-slate-200 sm:p-8">
                <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    <div><div class="flex items-center gap-2"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white"><i class="fa-solid fa-car-side"></i></span><strong class="text-lg font-black text-white">PVMIS</strong></div><p class="mt-3 text-xs leading-5 text-slate-400">Hệ thống thông tin quản lý phương tiện cá nhân và theo dõi bảo dưỡng.</p></div>
                    <div><h3 class="text-sm font-extrabold text-white">Khám phá</h3><div class="mt-3 grid gap-2 text-xs text-slate-400"><a class="hover:text-white" href="#platform-intro">Giới thiệu</a><a class="hover:text-white" href="#platform-features">Tính năng</a><a class="hover:text-white" href="#how-it-works">Cách hoạt động</a></div></div>
                    <div><h3 class="text-sm font-extrabold text-white">Trợ giúp</h3><div class="mt-3 grid gap-2 text-xs"><button onclick="openInfoModal('help')" class="text-left text-slate-400 hover:text-white">Hướng dẫn sử dụng</button><button onclick="openInfoModal('faq')" class="text-left text-slate-400 hover:text-white">Câu hỏi thường gặp</button><button onclick="openInfoModal('privacy')" class="text-left text-slate-400 hover:text-white">Quyền riêng tư</button></div></div>
                    <div><h3 class="text-sm font-extrabold text-white">Lưu trữ & quyền truy cập</h3><p class="mt-3 text-xs leading-5 text-slate-400">Dữ liệu được lưu trên máy chủ. Quản trị viên đăng nhập qua tài khoản được cấp; người dùng có thể tự đăng ký Owner.</p></div>
                </div>
                <div class="mt-7 flex flex-col gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between"><span>© 2026 PVMIS · Personal Vehicle Maintenance Information System</span><span>Quản lý phương tiện cá nhân</span></div>
            </footer>
        </div>
    `;
}

function openInfoModal(topic) {
    const info = {
        help: ['Hướng dẫn sử dụng', 'Đăng ký hoặc đăng nhập, thêm phương tiện, cập nhật ODO, sau đó tạo lịch bảo dưỡng. Khi hoàn tất lịch, nhập chi phí thực tế để lưu vào lịch sử. Báo cáo được tổng hợp từ dữ liệu hiện có.'],
        faq: ['Câu hỏi thường gặp', 'Dữ liệu PVMIS được lưu trên máy chủ, mỗi tài khoản chỉ xem được dữ liệu của mình. Vai trò Admin quản lý khách hàng, tài khoản và danh mục dịch vụ.'],
        privacy: ['Quyền riêng tư và dữ liệu', 'Dữ liệu được lưu trên máy chủ và chỉ bạn cùng quản trị viên xem được. Mật khẩu được băm bằng PBKDF2, không lưu dạng đọc được. Số điện thoại chỉ dùng để liên hệ về việc bảo dưỡng xe.']
    };
    const [title, description] = info[topic] || info.help;
    openModal(`<div class="p-6"><div class="flex items-center justify-between border-b border-slate-700 pb-4"><h3 class="text-lg font-black text-slate-100">${title}</h3><button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button></div><p class="mt-4 text-sm leading-6 text-slate-300">${description}</p><div class="mt-6 flex justify-end"><button type="button" onclick="closeModal()" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Đóng</button></div></div>`);
}

function toggleAuthMode(isRegister) {
    isRegisterMode = isRegister;
    renderApp();
}

function handleAuthSubmit(e) {
    return runAction(e, async () => {
        const user = await API.post('/api/auth/login', {
            email: fieldValue('auth-email'),
            password: document.getElementById('auth-pass').value,
            remember: document.getElementById('auth-remember').checked
        });
        await enterApp();
        showToast(`Chào mừng bạn ${user.name} đã đăng nhập!`, 'success');
    });
}

async function enterApp() {
    await DB.load();
    currentTab = homeTab();
    appSearchQuery = '';
    customerFilters = { ...DEFAULT_CUSTOMER_FILTERS };
    renderApp();
}

/** Quay về màn hình đăng nhập và xóa dữ liệu của người dùng khỏi bộ nhớ trang. */
function endSession() {
    DB.clear();
    isRegisterMode = false;
    appSearchQuery = '';
    closeModal();
    renderApp();
}

function handleRegisterSubmit(e) {
    return runAction(e, async () => {
        await API.post('/api/auth/register', {
            name: fieldValue('reg-name'),
            email: fieldValue('reg-email'),
            phone: fieldValue('reg-phone'),
            password: document.getElementById('reg-pass').value
        });
        await enterApp();
        showToast('Đăng ký tài khoản thành công!', 'success');
    });
}

function openAccountModal() {
    if (!currentUser) return;
    const user = currentUser;
    const createdAt = user.createdAt ? new Date(user.createdAt).toLocaleDateString(currentLocale()) : 'Chưa có dữ liệu';
    openModal(`
        <div class="p-5 sm:p-6">
            <div class="flex items-center justify-between border-b border-slate-700 pb-4">
                <div><p class="text-xs font-bold uppercase tracking-wider text-violet-300">Tài khoản của tôi</p><h3 class="mt-1 text-lg font-black text-slate-100">Thông tin cá nhân</h3></div>
                <button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="my-4 flex items-center gap-3 rounded-xl bg-slate-800 p-3">
                <img src="${escapeHTML(user.avatar || '')}" alt="Avatar" class="h-12 w-12 rounded-full border border-slate-600 bg-slate-700">
                <div><p class="font-bold text-slate-100">${preserveUserText(user.name)}</p><p class="text-xs text-slate-400">${escapeHTML(user.role === 'admin' ? 'Quản trị viên' : 'Chủ phương tiện')} · Tạo tài khoản ${escapeHTML(createdAt)}</p></div>
            </div>
            <form onsubmit="handleAccountUpdate(event)" class="space-y-4">
                <div><label for="profile-name" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Họ và tên</label><input id="profile-name" required maxlength="80" value="${escapeHTML(user.name)}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label for="profile-email" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Email</label><input id="profile-email" type="email" required maxlength="160" value="${escapeHTML(user.email)}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label for="profile-phone" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Số điện thoại</label><input id="profile-phone" type="tel" ${user.role === 'owner' ? 'required' : ''} maxlength="20" autocomplete="tel" placeholder="vd: 0912 345 678" value="${escapeHTML(formatPhone(user.phone))}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label for="profile-address" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Địa chỉ</label><input id="profile-address" maxlength="200" autocomplete="street-address" value="${escapeHTML(user.address || '')}" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div class="flex justify-end gap-3 border-t border-slate-700 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Lưu thay đổi</button></div>
            </form>
        </div>
    `);
}

function handleAccountUpdate(e) {
    return runAction(e, async () => {
        await API.put('/api/auth/profile', {
            name: fieldValue('profile-name'),
            email: fieldValue('profile-email'),
            phone: fieldValue('profile-phone'),
            address: fieldValue('profile-address')
        });
        await DB.load();
        closeModal();
        showToast('Đã cập nhật thông tin cá nhân.', 'success');
        renderApp();
    });
}

function openChangePasswordModal() {
    if (!currentUser) return;
    openModal(`
        <div class="p-5 sm:p-6">
            <div class="flex items-center justify-between border-b border-slate-700 pb-4">
                <div><p class="text-xs font-bold uppercase tracking-wider text-violet-300">Bảo mật tài khoản</p><h3 class="mt-1 text-lg font-black text-slate-100">Đổi mật khẩu</h3></div>
                <button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-100"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form onsubmit="handleChangePassword(event)" class="mt-5 space-y-4">
                <div><label for="password-current" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Mật khẩu hiện tại</label><input id="password-current" type="password" required autocomplete="current-password" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div><label for="password-new" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Mật khẩu mới</label><input id="password-new" type="password" minlength="8" required autocomplete="new-password" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"><p class="mt-1 text-xs text-slate-500">Tối thiểu 8 ký tự.</p></div>
                <div><label for="password-confirm" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">Nhập lại mật khẩu mới</label><input id="password-confirm" type="password" minlength="8" required autocomplete="new-password" class="w-full rounded-xl border px-3.5 py-2.5 text-sm"></div>
                <div class="flex justify-end gap-3 border-t border-slate-700 pt-4"><button type="button" onclick="closeModal()" class="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5">Hủy</button><button type="submit" class="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700">Cập nhật mật khẩu</button></div>
            </form>
        </div>
    `);
}

function handleChangePassword(e) {
    return runAction(e, async () => {
        const currentPassword = document.getElementById('password-current').value;
        const newPassword = document.getElementById('password-new').value;
        if (newPassword !== document.getElementById('password-confirm').value) {
            throw new Error('Mật khẩu xác nhận chưa khớp.');
        }
        await API.put('/api/auth/password', { currentPassword, newPassword });
        closeModal();
        showToast('Đã đổi mật khẩu thành công.', 'success');
    });
}

function handleLogout() {
    return runAction(null, async () => {
        await API.post('/api/auth/logout', {});
        endSession();
        showToast('Đã đăng xuất an toàn khỏi hệ thống', 'info');
    });
}
