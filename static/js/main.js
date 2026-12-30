/** Khởi động ứng dụng. */
async function startPVMIS() {
    const root = document.getElementById('app-root');
    setHTML(root, '<div class="min-h-screen flex items-center justify-center text-slate-400"><i class="fa-solid fa-spinner fa-spin mr-3 text-violet-400"></i>Đang tải dữ liệu an toàn…</div>');
    try {
        await DB.load();
        removeLegacyBrowserData();
        currentTab = homeTab();
        renderApp();
    } catch (error) {
        setHTML(root, `
            <div class="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
                <h1 class="text-lg font-extrabold text-slate-800">Không tải được dữ liệu</h1>
                <p class="text-sm text-slate-500">${escapeHTML(error.message)}</p>
                <button type="button" onclick="startPVMIS()" class="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700">Thử lại</button>
            </div>`);
    }
}

startPVMIS();
