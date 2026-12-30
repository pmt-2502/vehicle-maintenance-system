/** Trạng thái của giao diện. Dữ liệu chỉ nằm trong bộ nhớ trang; máy chủ là nguồn duy nhất. */
const EMPTY_DATA = Object.freeze({ users: [], vehicles: [], schedules: [], history: [], services: [] });
let storeData = { ...EMPTY_DATA };

let currentUser = null;
let currentTab = 'dashboard';
let isRegisterMode = false;
let appSearchQuery = '';
let historyFilters = { vehicleId: 'all', dateFrom: '', dateTo: '' };

const DB = {
    get(key) { return storeData[key]; },
    async load() {
        const { user, ...data } = await API.get('/api/bootstrap');
        currentUser = user;
        storeData = { ...EMPTY_DATA, ...data };
    },
    clear() {
        currentUser = null;
        storeData = { ...EMPTY_DATA };
        historyFilters = { vehicleId: 'all', dateFrom: '', dateTo: '' };
    }
};

function homeTab() {
    return currentUser && currentUser.role === 'admin' ? 'customers' : 'dashboard';
}

function fieldValue(id) {
    return document.getElementById(id).value.trim();
}

/** Bản cũ giữ cả mật khẩu đã băm trong trình duyệt; dọn đi khi không còn thay đổi chờ đồng bộ. */
function removeLegacyBrowserData() {
    try {
        sessionStorage.removeItem('pvmis_currentUser_v4');
        if (JSON.parse(localStorage.getItem('pvmis_pending_sync_v1') || '[]').length) return;
        for (const key of Object.keys(EMPTY_DATA)) localStorage.removeItem(`pvmis_${key}_v4`);
        localStorage.removeItem('pvmis_pending_sync_v1');
    } catch (error) {
        console.warn('Không dọn được dữ liệu cũ trong trình duyệt.', error);
    }
}
