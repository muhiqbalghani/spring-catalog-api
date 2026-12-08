const API_URL = 'http://localhost:8081/api/products';
const tableBody = document.getElementById('productTableBody');
const productForm = document.getElementById('productForm');
const formTitle = document.getElementById('formTitle');
const submitButton = document.getElementById('submitButton');
const cancelButton = document.getElementById('cancelButton');
const productIdInput = document.getElementById('productId');

let isEditMode = false;

async function requestApi(url, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = localStorage.getItem('jwtToken');
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
        localStorage.removeItem('jwtToken');
        window.location.replace('login.html');
        throw new Error('Sesi login tidak valid atau sudah berakhir.');
    }
    if (response.ok) {
        return response.status === 204 ? null : response.json();
    }

    let message = `Permintaan gagal (HTTP ${response.status}).`;
    try {
        const body = await response.json();
        if (typeof body.error === 'string') {
            message = body.error;
        } else {
            const validationMessages = Object.values(body).filter(value => typeof value === 'string');
            if (validationMessages.length > 0) message = validationMessages.join(' ');
        }
    } catch {
        // Respons non-JSON tetap menggunakan pesan status HTTP.
    }
    throw new Error(message);
}

async function loadProducts() {
    try {
        const products = await requestApi(API_URL);
        tableBody.replaceChildren();

        if (products.length === 0) {
            const row = tableBody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 4;
            cell.className = 'text-center text-muted';
            cell.textContent = 'Belum ada produk.';
            return;
        }

        products.forEach(product => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = product.id;
            row.insertCell().textContent = product.name;
            row.insertCell().textContent = `Rp ${product.price.toLocaleString('id-ID')}`;

            const actionCell = row.insertCell();

            const editButton = document.createElement('button');
            editButton.className = 'btn btn-warning btn-sm me-1';
            editButton.textContent = 'Edit';
            editButton.addEventListener('click', () => startEdit(product));

            const deleteButton = document.createElement('button');
            deleteButton.className = 'btn btn-danger btn-sm';
            deleteButton.textContent = 'Hapus';
            deleteButton.addEventListener('click', () => deleteProduct(product.id, product.name));

            actionCell.append(editButton, deleteButton);
        });
    } catch (error) {
        alert(`Gagal memuat produk: ${error.message}`);
    }
}

function startEdit(product) {
    isEditMode = true;
    productIdInput.value = product.id;
    productIdInput.disabled = true;
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;

    formTitle.textContent = 'Edit Produk';
    submitButton.textContent = 'Update Produk';
    submitButton.className = 'btn btn-warning';
    cancelButton.classList.remove('d-none');
}

function resetFormMode() {
    isEditMode = false;
    productForm.reset();
    productIdInput.disabled = false;

    formTitle.textContent = 'Tambah Produk';
    submitButton.textContent = 'Simpan Produk';
    submitButton.className = 'btn btn-primary';
    cancelButton.classList.add('d-none');
}

async function deleteProduct(id, name) {
    if (!confirm(`Yakin ingin menghapus produk "${name}"?`)) {
        return;
    }

    try {
        await requestApi(`${API_URL}/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });

        if (isEditMode && productIdInput.value === id) {
            resetFormMode();
        }
        alert(`Produk ${name} berhasil dihapus.`);
        await loadProducts();
    } catch (error) {
        alert(`Gagal menghapus produk: ${error.message}`);
    }
}

productForm.addEventListener('submit', async event => {
    event.preventDefault();

    const id = productIdInput.value.trim();
    const productData = {
        id: id,
        name: document.getElementById('productName').value.trim(),
        price: Number(document.getElementById('productPrice').value)
    };

    const url = isEditMode ? `${API_URL}/${encodeURIComponent(id)}` : API_URL;
    const method = isEditMode ? 'PUT' : 'POST';

    try {
        const savedProduct = await requestApi(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        resetFormMode();
        alert(`Produk ${savedProduct.name} berhasil ${method === 'PUT' ? 'diperbarui' : 'disimpan'}.`);
        await loadProducts();
    } catch (error) {
        alert(`Gagal menyimpan produk: ${error.message}`);
    }
});

cancelButton.addEventListener('click', resetFormMode);
document.getElementById('refreshButton').addEventListener('click', loadProducts);

document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('jwtToken');
    window.location.replace('login.html');
});

if (localStorage.getItem('jwtToken')) {
    loadProducts();
} else {
    window.location.replace('login.html');
}