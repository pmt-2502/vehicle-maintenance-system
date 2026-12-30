/** Gọi API của máy chủ. Đây là nơi duy nhất dùng fetch. */
const API = {
    async request(method, url, { body, headers = {} } = {}) {
        let response;
        try {
            response = await fetch(url, {
                method,
                body,
                headers: { 'X-Requested-With': 'PVMIS', ...headers },
                cache: 'no-store',
                credentials: 'same-origin'
            });
        } catch (error) {
            throw new Error('Không kết nối được máy chủ. Vui lòng thử lại.');
        }
        const payload = await response.json().catch(() => null);
        if (!response.ok || payload === null) {
            const failure = new Error((payload && payload.error) || 'Máy chủ gặp lỗi. Vui lòng thử lại.');
            failure.status = response.status;
            throw failure;
        }
        return payload;
    },
    json(method, url, data) {
        return this.request(method, url, {
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' }
        });
    },
    get(url) { return this.request('GET', url); },
    post(url, data) { return this.json('POST', url, data); },
    put(url, data) { return this.json('PUT', url, data); },
    patch(url, data) { return this.json('PATCH', url, data); },
    delete(url) { return this.request('DELETE', url); },
    upload(method, url, formData) { return this.request(method, url, { body: formData }); }
};
