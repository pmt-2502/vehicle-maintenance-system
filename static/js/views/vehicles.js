/** Quản lý phương tiện cá nhân. */
function renderVehiclesTab(el) {
    const allMyVehicles = DB.get('vehicles').filter(v => v.userId === currentUser.id);
    const searchTerm = appSearchQuery.toLocaleLowerCase('vi');
    const myVehicles = allMyVehicles.filter(v => !searchTerm || [v.name, v.plate, v.type, v.year, v.color]
        .some(value => String(value || '').toLocaleLowerCase('vi').includes(searchTerm)));

    el.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
                <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Danh sách phương tiện (${myVehicles.length})</h2>
            <p class="text-slate-500 text-sm">${appSearchQuery ? `Kết quả tìm kiếm: “${preserveUserText(appSearchQuery)}”` : 'Quản lý định danh, chỉ số công tơ mét ODO và thông số xe của bạn'}</p>
            </div>
            <button onclick="openAddVehicleModal()" class="inline-flex items-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-brand-500/20 transition">
                <i class="fa-solid fa-plus"></i>
                <span>Thêm xe mới</span>
            </button>
        </div>

        ${myVehicles.length === 0 ? `
            <div class="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300">
                <i class="fa-solid ${allMyVehicles.length ? 'fa-magnifying-glass' : 'fa-motorcycle'} text-4xl text-slate-300 mb-3"></i>
                <h3 class="font-bold text-slate-700">${allMyVehicles.length ? 'Không tìm thấy phương tiện phù hợp' : 'Chưa có phương tiện nào'}</h3>
                <p class="text-slate-400 text-sm mt-1">${allMyVehicles.length ? 'Thử tìm bằng tên xe, biển số hoặc loại phương tiện.' : 'Bấm nút “Thêm xe mới” ở trên để đưa xe vào quản lý.'}</p>
                ${appSearchQuery ? `<button type="button" onclick="clearGlobalSearch()" class="mt-4 px-4 py-2 rounded-xl border border-slate-700 text-sm font-semibold text-slate-300 hover:bg-white/5">Xóa tìm kiếm</button>` : ''}
            </div>
        ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${myVehicles.map(v => {
                    const vSchedules = DB.get('schedules').filter(s => s.vehicleId === v.id && s.status === 'pending');
                    const vHistory = DB.get('history').filter(h => h.vehicleId === v.id);
                    const spent = vHistory.reduce((sum, i) => sum + i.cost, 0);
                    const todayForStatus = new Date();
                    todayForStatus.setHours(0, 0, 0, 0);
                    const overdueCount = vSchedules.filter(s => {
                        const scheduleDate = new Date(`${s.date}T00:00:00`);
                        return !isNaN(scheduleDate) && scheduleDate < todayForStatus;
                    }).length;

                    return `
                        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition duration-200 flex flex-col">
                            <div class="relative h-48 w-full bg-slate-100 overflow-hidden">
                                ${vehicleImageTag(v, 'w-full h-full object-cover')}
                                <div class="absolute top-3 left-3">
                                                <span class="pvmis-image-badge px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-white/90 backdrop-blur-md text-slate-800 shadow-sm">${escapeHTML(v.type)}</span>
                                </div>
                                <div class="absolute bottom-3 right-3">
                                    <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-900/80 backdrop-blur-md text-white shadow-sm">Năm: ${v.year || 2022}</span>
                                </div>
                            </div>

                            <div class="p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    <div class="flex justify-between items-start">
                                        <h3 class="font-black text-lg text-slate-900 leading-tight">${preserveUserText(v.name)}</h3>
                                    </div>
                                    <div class="mt-2 inline-block px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 font-extrabold text-xs tracking-wider">
                                        <i class="fa-solid fa-rectangle-list mr-1"></i> ${preserveUserText(v.plate)}
                                    </div>

                                    <div class="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
                                        <div class="bg-slate-50 p-2.5 rounded-xl">
                                            <span class="text-slate-400 block font-medium">Chỉ số ODO</span>
                                            <span class="font-bold text-slate-800 text-sm mt-0.5 block">${v.odo.toLocaleString(currentLocale())} km</span>
                                        </div>
                                        <div class="bg-slate-50 p-2.5 rounded-xl">
                                            <span class="text-slate-400 block font-medium">Tổng chi phí</span>
                                            <span class="font-bold text-rose-600 text-sm mt-0.5 block">${formatVND(spent)}</span>
                                        </div>
                                    </div>

                                    <div class="mt-3 flex items-center text-xs text-slate-500">
                                        <i class="fa-solid ${overdueCount ? 'fa-triangle-exclamation text-rose-500' : 'fa-bell text-brand-500'} mr-1.5"></i>
                                        <span>${overdueCount ? `<b class="text-rose-600">${localizedCount(overdueCount, 'lịch quá hạn', 'overdue schedule', 'overdue schedules')}</b>` : `${currentLanguage === 'en' ? 'Pending schedules:' : 'Lịch đang chờ:'} <b>${vSchedules.length}</b>`}</span>
                                    </div>
                                </div>

                                <div class="mt-5 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                                    <button onclick="viewVehicleDetails(${v.id})" class="rounded-lg border border-slate-200 px-2.5 py-2 text-slate-600 hover:bg-slate-50 font-bold text-xs inline-flex items-center justify-center gap-1.5">
                                        <i class="fa-regular fa-eye"></i><span>Chi tiết</span>
                                    </button>
                                    <button onclick="openEditVehicleModal(${v.id})" class="rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-2 text-brand-700 hover:bg-indigo-100 font-bold text-xs inline-flex items-center justify-center gap-1.5">
                                        <i class="fa-solid fa-pen"></i><span>Chỉnh sửa</span>
                                    </button>
                                    <button onclick="updateVehicleOdo(${v.id}, ${v.odo})" class="rounded-lg border border-slate-200 px-2.5 py-2 text-slate-600 hover:bg-slate-50 font-bold text-xs inline-flex items-center justify-center gap-1.5">
                                        <i class="fa-solid fa-gauge-high"></i><span>Cập nhật ODO</span>
                                    </button>
                                    <button onclick="deleteVehicle(${v.id})" class="rounded-lg border border-rose-100 bg-rose-50 px-2.5 py-2 text-rose-600 hover:bg-rose-100 font-bold text-xs inline-flex items-center justify-center gap-1.5">
                                        <i class="fa-regular fa-trash-can"></i><span>Xoá xe</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `}
    `;
}

function openEditVehicleModal(id) {
    resetVehicleImage();
    const vehicle = DB.get('vehicles').find(v => v.id === id && v.userId === currentUser.id);
    if (!vehicle) {
        showToast("Không tìm thấy phương tiện cần chỉnh sửa.", "error");
        return;
    }

    const vehicleTypes = ['Xe máy', 'Xe côn tay', 'Ô tô', 'Ô tô SUV', 'Ô tô điện'];
    if (!vehicleTypes.includes(vehicle.type)) vehicleTypes.push(vehicle.type);

    openModal(`
        <div class="p-6">
            <div class="flex justify-between items-center pb-4 border-b border-slate-100">
                <div>
                    <p class="text-xs font-bold uppercase tracking-wider text-brand-600">Hồ sơ phương tiện</p>
                    <h3 class="font-black text-lg text-slate-900 mt-1">Chỉnh sửa ${preserveUserText(vehicle.name)}</h3>
                </div>
                <button type="button" onclick="closeModal()" aria-label="Đóng" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleUpdateVehicle(event, ${vehicle.id})" class="space-y-4 mt-4">
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Tên xe / Model *</label>
                    <input type="text" id="veh-name" required value="${escapeHTML(vehicle.name)}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Biển kiểm soát *</label>
                        <input type="text" id="veh-plate" required value="${escapeHTML(vehicle.plate)}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Loại phương tiện</label>
                        <select id="veh-type" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white">
                            ${vehicleTypes.map(type => `<option value="${escapeHTML(type)}" ${vehicle.type === type ? 'selected' : ''}>${escapeHTML(type)}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">ODO hiện tại (km)</label>
                        <input type="number" id="veh-odo" value="${Number(vehicle.odo) || 0}" min="0" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Năm sản xuất</label>
                        <input type="number" id="veh-year" value="${vehicle.year || ''}" min="1900" max="2100" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                </div>
                ${vehicleImageField(vehicle.image)}
                <div class="pt-4 flex justify-end gap-3">
                    <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-md">Lưu thay đổi</button>
                </div>
            </form>
        </div>
    `);
}

function handleUpdateVehicle(e, id) {
    return runAction(e, async () => {
        const data = vehicleFormData();
        if (vehicleImage.removed) data.append('removeImage', '1');
        const vehicle = await API.upload('PUT', `/api/vehicles/${id}`, data);
        await DB.load();
        closeModal();
        showToast(`Đã cập nhật phương tiện ${vehicle.name}!`, 'success');
        renderCurrentTabContent();
    });
}

function viewVehicleDetails(id) {
    const vehicle = DB.get('vehicles').find(v => v.id === id && v.userId === currentUser.id);
    if (!vehicle) {
        showToast("Không tìm thấy phương tiện.", "error");
        return;
    }

    const schedules = DB.get('schedules')
        .filter(s => s.vehicleId === vehicle.id && s.status === 'pending')
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    const history = DB.get('history')
        .filter(h => h.vehicleId === vehicle.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    openModal(`
        <div>
            <div class="relative h-48 sm:h-56 bg-slate-100 overflow-hidden rounded-t-2xl">
                ${vehicleImageTag(vehicle, 'w-full h-full object-cover')}
                <button type="button" onclick="closeModal()" aria-label="Đóng" class="pvmis-image-action absolute top-3 right-3 w-9 h-9 rounded-xl bg-white/90 text-slate-600 hover:bg-white shadow"><i class="fa-solid fa-xmark"></i></button>
                <span class="pvmis-image-badge absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-white/90 text-slate-700 text-xs font-bold">${escapeHTML(vehicle.type)}</span>
            </div>
            <div class="p-6">
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                        <h3 class="text-xl font-black text-slate-900">${preserveUserText(vehicle.name)}</h3>
                        <p class="text-sm font-bold text-amber-700 mt-1">${preserveUserText(vehicle.plate)}</p>
                    </div>
                    <button type="button" onclick="openEditVehicleModal(${vehicle.id})" class="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-50 px-3.5 py-2 text-sm font-bold text-brand-700 hover:bg-indigo-100">
                        <i class="fa-solid fa-pen"></i> Chỉnh sửa
                    </button>
                </div>
                <div class="grid grid-cols-2 gap-3 mt-5">
                    <div class="rounded-xl bg-slate-50 p-3"><p class="text-xs text-slate-500">ODO hiện tại</p><p class="font-black text-slate-900 mt-1">${(Number(vehicle.odo) || 0).toLocaleString(currentLocale())} km</p></div>
                    <div class="rounded-xl bg-slate-50 p-3"><p class="text-xs text-slate-500">Năm sản xuất</p><p class="font-black text-slate-900 mt-1">${vehicle.year || '—'}</p></div>
                </div>
                <div class="mt-5">
                    <div class="flex items-center justify-between"><h4 class="font-bold text-slate-900">Lịch đang chờ</h4><span class="text-xs font-bold text-brand-700">${schedules.length}</span></div>
                    ${schedules.length ? `<div class="mt-2 space-y-2">${schedules.slice(0, 4).map(s => `<div class="flex justify-between gap-3 rounded-lg border border-slate-100 p-3 text-sm"><span class="min-w-0 truncate font-medium text-slate-700">${displayStoredText(s.serviceName)}</span><span class="shrink-0 text-xs text-slate-500">${preserveUserText(s.date)}</span></div>`).join('')}</div>` : '<p class="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">Chưa có lịch bảo dưỡng đang chờ.</p>'}
                </div>
                <div class="mt-5">
                    <div class="flex items-center justify-between"><h4 class="font-bold text-slate-900">Lịch sử gần đây</h4><span class="text-xs text-slate-500">${localizedCount(history.length, 'bản ghi', 'record', 'records')}</span></div>
                    ${history.length ? `<div class="mt-2 space-y-2">${history.slice(0, 4).map(h => `<div class="flex justify-between gap-3 rounded-lg border border-slate-100 p-3 text-sm"><span class="min-w-0"><span class="block truncate font-medium text-slate-700">${displayStoredText(h.serviceName)}</span><span class="text-xs text-slate-400">${preserveUserText(h.date)}</span></span><span class="shrink-0 font-bold text-slate-700">${formatVND(h.cost)}</span></div>`).join('')}</div>` : '<p class="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">Chưa có lịch sử bảo dưỡng.</p>'}
                </div>
            </div>
        </div>
    `);
}

function openAddVehicleModal() {
    resetVehicleImage();
    openModal(`
        <div class="p-6">
            <div class="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 class="font-black text-lg text-slate-900">Thêm Phương Tiện Mới</h3>
                <button onclick="closeModal()" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form onsubmit="handleCreateVehicle(event)" class="space-y-4 mt-4">
                <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Tên xe / Model *</label>
                    <input type="text" id="veh-name" required placeholder="vd: Honda Air Blade 160, Toyota Corolla..." class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Biển kiểm soát *</label>
                        <input type="text" id="veh-plate" required placeholder="vd: 29A1-123.45" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Loại phương tiện</label>
                        <select id="veh-type" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white">
                            <option value="Xe máy">Xe máy</option>
                            <option value="Xe côn tay">Xe côn tay</option>
                            <option value="Ô tô">Ô tô xăng / dầu</option>
                            <option value="Ô tô SUV">Ô tô SUV</option>
                            <option value="Ô tô điện">Ô tô điện</option>
                        </select>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">ODO hiện tại (km)</label>
                        <input type="number" id="veh-odo" value="5000" min="0" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Năm sản xuất</label>
                        <input type="number" id="veh-year" value="2023" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none">
                    </div>
                </div>
                ${vehicleImageField(null)}
                <div class="pt-4 flex justify-end space-x-3">
                    <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Huỷ bỏ</button>
                    <button type="submit" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-md shadow-brand-500/20">Lưu phương tiện</button>
                </div>
            </form>
        </div>
    `);
}

function handleCreateVehicle(e) {
    return runAction(e, async () => {
        const vehicle = await API.upload('POST', '/api/vehicles', vehicleFormData());
        await DB.load();
        closeModal();
        showToast(`Đã thêm thành công xe ${vehicle.name}!`, 'success');
        renderCurrentTabContent();
    });
}

function updateVehicleOdo(id, currentOdo) {
    const odo = prompt(translateText('Cập nhật số km (ODO) mới nhất của xe:'), currentOdo);
    if (odo === null) return;
    return runAction(null, async () => {
        await API.patch(`/api/vehicles/${id}/odo`, { odo });
        await DB.load();
        showToast('Đã cập nhật chỉ số ODO thành công!', 'success');
        renderCurrentTabContent();
    });
}

function deleteVehicle(id) {
    const vehicle = DB.get('vehicles').find(v => v.id === id);
    if (!vehicle) return;
    if (!confirm(translateText(`Xóa ${vehicle.name} cùng toàn bộ lịch bảo dưỡng và lịch sử liên quan? Thao tác này không thể hoàn tác.`))) return;
    return runAction(null, async () => {
        await API.delete(`/api/vehicles/${id}`);
        await DB.load();
        showToast('Đã xóa phương tiện cùng dữ liệu bảo dưỡng liên quan.', 'info');
        renderCurrentTabContent();
    });
}

/**
 * Ảnh phương tiện: chọn file, xem trước và thu nhỏ trước khi tải lên.
 */
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_MAX_SIDE = 1600;
let vehicleImage = { blob: null, removed: false, previewUrl: null, job: 0, pending: false };

function resetVehicleImage() {
    if (vehicleImage.previewUrl) URL.revokeObjectURL(vehicleImage.previewUrl);
    vehicleImage = { blob: null, removed: false, previewUrl: null, job: vehicleImage.job + 1, pending: false };
}

function vehicleImageField(currentImage) {
    return `
        <div>
            <span class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Ảnh phương tiện</span>
            <div class="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 p-3 sm:flex-row sm:items-center" ondragover="event.preventDefault()" ondrop="handleVehicleImageDrop(event)">
                <img id="veh-img-preview" src="${escapeHTML(currentImage || VEHICLE_PLACEHOLDER)}" onerror="this.onerror=null;this.src='${VEHICLE_PLACEHOLDER}'" alt="Xem trước ảnh phương tiện" class="h-28 w-full rounded-lg bg-slate-100 object-cover sm:w-40">
                <div class="min-w-0 flex-1">
                    <input type="file" id="veh-img" accept="image/jpeg,image/png,image/webp" onchange="selectVehicleImage(this.files[0])" class="sr-only" tabindex="-1">
                    <div class="flex flex-wrap gap-2">
                        <button type="button" onclick="document.getElementById('veh-img').click()" class="rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700"><i class="fa-solid fa-upload mr-1.5"></i>Tải ảnh lên</button>
                        <button type="button" id="veh-img-remove" onclick="removeVehicleImage()" class="${currentImage ? '' : 'hidden'} rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Bỏ ảnh</button>
                    </div>
                    <p id="veh-img-status" aria-live="polite" class="mt-2 truncate text-xs text-slate-500">JPG, PNG hoặc WEBP, tối đa 20 MB.</p>
                </div>
            </div>
        </div>`;
}

function handleVehicleImageDrop(event) {
    event.preventDefault();
    selectVehicleImage(event.dataTransfer.files[0]);
}

async function selectVehicleImage(file) {
    if (!file) return;
    document.getElementById('veh-img').value = '';
    const job = ++vehicleImage.job;
    vehicleImage.pending = true;
    try {
        const blob = await prepareVehicleImage(file);
        if (job !== vehicleImage.job) return;
        if (vehicleImage.previewUrl) URL.revokeObjectURL(vehicleImage.previewUrl);
        Object.assign(vehicleImage, { blob, removed: false, previewUrl: URL.createObjectURL(blob) });
        document.getElementById('veh-img-preview').src = vehicleImage.previewUrl;
        const status = document.getElementById('veh-img-status');
        status.dataset.pvmisNoTranslate = 'true';
        status.textContent = file.name;
        document.getElementById('veh-img-remove').classList.remove('hidden');
    } catch (error) {
        if (job === vehicleImage.job) showToast(error.message, 'error');
    } finally {
        if (job === vehicleImage.job) vehicleImage.pending = false;
    }
}

function removeVehicleImage() {
    resetVehicleImage();
    vehicleImage.removed = true;
    document.getElementById('veh-img-preview').src = VEHICLE_PLACEHOLDER;
    document.getElementById('veh-img-status').textContent = translateText('Chưa chọn ảnh.');
    document.getElementById('veh-img-remove').classList.add('hidden');
}

/** Ảnh chụp từ điện thoại thường rất lớn và kèm vị trí GPS; vẽ lại giúp gọn file và bỏ dữ liệu đó. */
async function prepareVehicleImage(file) {
    if (!IMAGE_TYPES.includes(file.type)) throw new Error('Chỉ nhận ảnh JPG, PNG hoặc WEBP.');
    if (file.size > 20 * 1024 * 1024) throw new Error('Ảnh tối đa 20 MB.');
    let bitmap;
    try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (error) {
        throw new Error('Không đọc được file ảnh này.');
    }
    const scale = Math.min(1, IMAGE_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob) throw new Error('Không đọc được file ảnh này.');
    return blob;
}

function vehicleFormData() {
    if (vehicleImage.pending) throw new Error('Ảnh đang được xử lý, vui lòng chờ giây lát.');
    const data = new FormData();
    for (const field of ['name', 'plate', 'type', 'odo', 'year']) data.append(field, fieldValue(`veh-${field}`));
    if (vehicleImage.blob) data.append('image', vehicleImage.blob, 'vehicle.jpg');
    return data;
}
