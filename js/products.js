// نظام إدارة المنتجات
class ProductManager {
    constructor() {
        this.products = JSON.parse(localStorage.getItem('products')) || [];
    }

    // إضافة منتج جديد
    addProduct(product) {
        // التحقق من وجود الباركود مسبقاً
        if (product.barcode && this.products.find(p => p.barcode === product.barcode)) {
            throw new Error('الباركود موجود بالفعل');
        }

        // إنشاء معرف فريد للمنتج
        const newProduct = {
            id: Date.now(),
            ...product,
            createdAt: new Date().toISOString()
        };

        this.products.push(newProduct);
        this.saveToStorage();
        return newProduct;
    }

    // تحديث منتج
    updateProduct(productId, updatedData) {
        const index = this.products.findIndex(p => p.id === productId);
        if (index === -1) {
            throw new Error('المنتج غير موجود');
        }

        // التحقق من الباركود إذا تم تحديثه
        if (updatedData.barcode && updatedData.barcode !== this.products[index].barcode) {
            if (this.products.find(p => p.barcode === updatedData.barcode && p.id !== productId)) {
                throw new Error('الباركود موجود بالفعل');
            }
        }

        this.products[index] = {
            ...this.products[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage();
        return this.products[index];
    }

    // حذف منتج
    deleteProduct(productId) {
        this.products = this.products.filter(p => p.id !== productId);
        this.saveToStorage();
    }

    // الحصول على جميع المنتجات
    getAllProducts() {
        return this.products;
    }

    // الحصول على منتج بالـ ID
    getProductById(productId) {
        return this.products.find(p => p.id === productId);
    }

    // البحث عن منتج بالاسم
    searchProducts(query) {
        return this.products.filter(p => 
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            (p.barcode && p.barcode.includes(query))
        );
    }

    // تحديث كمية المنتج
    updateStock(productId, quantityChange) {
        const product = this.getProductById(productId);
        if (!product) {
            throw new Error('المنتج غير موجود');
        }

        product.quantity += quantityChange;
        if (product.quantity < 0) {
            product.quantity = 0;
        }

        product.updatedAt = new Date().toISOString();
        this.saveToStorage();
        return product;
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('products', JSON.stringify(this.products));
    }
}

// تهيئة نظام المنتجات
const productManager = new ProductManager();

// تحميل قائمة المنتجات في صفحة المنتجات
function loadProductsPage() {
    const tableBody = document.getElementById('products-table-body');
    
    const products = productManager.getAllProducts();
    
    if (products.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center">لا توجد منتجات</td></tr>';
        return;
    }
    
    tableBody.innerHTML = products.map(product => `
        <tr>
            <td>${product.name}</td>
            <td>${product.price} ريال</td>
            <td>${product.quantity}</td>
            <td>
                <button class="btn btn-sm btn-primary edit-product-btn" data-id="${product.id}">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-product-btn" data-id="${product.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    // إضافة مستمعات الأحداث لأزرار التعديل والحذف
    document.querySelectorAll('.edit-product-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = parseInt(btn.dataset.id);
            showEditProductModal(productId);
        });
    });
    
    document.querySelectorAll('.delete-product-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = parseInt(btn.dataset.id);
            deleteProduct(productId);
        });
    });
}

// إظهار نموذج إضافة منتج
function showAddProductModal() {
    const modal = createModal('إضافة منتج جديد');
    
    modal.querySelector('.modal-body').innerHTML = `
        <form id="product-form">
            <div class="mb-3">
                <label for="product-name" class="form-label">اسم المنتج</label>
                <input type="text" class="form-control neumorphic-input" id="product-name" required>
            </div>
            <div class="mb-3">
                <label for="product-price" class="form-label">السعر</label>
                <input type="number" class="form-control neumorphic-input" id="product-price" step="0.01" min="0" required>
            </div>
            <div class="mb-3">
                <label for="product-quantity" class="form-label">الكمية</label>
                <input type="number" class="form-control neumorphic-input" id="product-quantity" min="0" required>
            </div>
            <div class="mb-3">
                <label for="product-barcode" class="form-label">الباركود (اختياري)</label>
                <input type="text" class="form-control neumorphic-input" id="product-barcode">
            </div>
            <div class="mb-3">
                <label for="product-image" class="form-label">صورة المنتج (اختياري)</label>
                <input type="file" class="form-control" id="product-image" accept="image/*">
            </div>
        </form>
    `;
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'حفظ المنتج';
    saveBtn.addEventListener('click', saveProduct);
    
    modal.querySelector('.modal-footer').appendChild(saveBtn);
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج تعديل منتج
function showEditProductModal(productId) {
    const product = productManager.getProductById(productId);
    if (!product) return;
    
    const modal = createModal('تعديل المنتج');
    
    modal.querySelector('.modal-body').innerHTML = `
        <form id="product-form">
            <input type="hidden" id="product-id" value="${product.id}">
            <div class="mb-3">
                <label for="product-name" class="form-label">اسم المنتج</label>
                <input type="text" class="form-control neumorphic-input" id="product-name" value="${product.name}" required>
            </div>
            <div class="mb-3">
                <label for="product-price" class="form-label">السعر</label>
                <input type="number" class="form-control neumorphic-input" id="product-price" step="0.01" min="0" value="${product.price}" required>
            </div>
            <div class="mb-3">
                <label for="product-quantity" class="form-label">الكمية</label>
                <input type="number" class="form-control neumorphic-input" id="product-quantity" min="0" value="${product.quantity}" required>
            </div>
            <div class="mb-3">
                <label for="product-barcode" class="form-label">الباركود (اختياري)</label>
                <input type="text" class="form-control neumorphic-input" id="product-barcode" value="${product.barcode || ''}">
            </div>
            <div class="mb-3">
                <label for="product-image" class="form-label">صورة المنتج (اختياري)</label>
                <input type="file" class="form-control" id="product-image" accept="image/*">
                ${product.image ? `<img src="${product.image}" class="img-fluid mt-2" style="max-height: 100px;">` : ''}
            </div>
        </form>
    `;
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'تحديث المنتج';
    saveBtn.addEventListener('click', updateProduct);
    
    modal.querySelector('.modal-footer').appendChild(saveBtn);
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// حفظ منتج جديد
function saveProduct() {
    const name = document.getElementById('product-name').value;
    const price = parseFloat(document.getElementById('product-price').value);
    const quantity = parseInt(document.getElementById('product-quantity').value);
    const barcode = document.getElementById('product-barcode').value;
    const imageFile = document.getElementById('product-image').files[0];
    
    if (!name || isNaN(price) || isNaN(quantity)) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    const productData = {
        name,
        price,
        quantity,
        barcode: barcode || null
    };
    
    // معالجة الصورة إذا تم اختيارها
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            productData.image = e.target.result;
            try {
                productManager.addProduct(productData);
                bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
                loadProductsPage();
                alert('تم حفظ المنتج بنجاح');
            } catch (error) {
                alert(error.message);
            }
        };
        reader.readAsDataURL(imageFile);
    } else {
        try {
            productManager.addProduct(productData);
            bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
            loadProductsPage();
            alert('تم حفظ المنتج بنجاح');
        } catch (error) {
            alert(error.message);
        }
    }
}

// تحديث منتج
function updateProduct() {
    const id = parseInt(document.getElementById('product-id').value);
    const name = document.getElementById('product-name').value;
    const price = parseFloat(document.getElementById('product-price').value);
    const quantity = parseInt(document.getElementById('product-quantity').value);
    const barcode = document.getElementById('product-barcode').value;
    const imageFile = document.getElementById('product-image').files[0];
    
    if (!name || isNaN(price) || isNaN(quantity)) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    const productData = {
        name,
        price,
        quantity,
        barcode: barcode || null
    };
    
    // معالجة الصورة إذا تم اختيارها
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            productData.image = e.target.result;
            try {
                productManager.updateProduct(id, productData);
                bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
                loadProductsPage();
                alert('تم تحديث المنتج بنجاح');
            } catch (error) {
                alert(error.message);
            }
        };
        reader.readAsDataURL(imageFile);
    } else {
        try {
            productManager.updateProduct(id, productData);
            bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
            loadProductsPage();
            alert('تم تحديث المنتج بنجاح');
        } catch (error) {
            alert(error.message);
        }
    }
}

// حذف منتج
function deleteProduct(productId) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        try {
            productManager.deleteProduct(productId);
            loadProductsPage();
            alert('تم حذف المنتج بنجاح');
        } catch (error) {
            alert(error.message);
        }
    }
}

// إنشاء نافذة مشروطة
function createModal(title) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.tabIndex = '-1';
    modal.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-content neumorphic-card">
                <div class="modal-header">
                    <h5 class="modal-title">${title}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <!-- سيتم ملء المحتوى هنا -->
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

// إضافة مستمع الحدث لزر إضافة المنتج
document.addEventListener('click', (e) => {
    if (e.target.id === 'add-product-btn' || e.target.closest('#add-product-btn')) {
        showAddProductModal();
    }
});

// تحميل المنتجات عند فتح صفحة المنتجات
document.addEventListener('DOMContentLoaded', () => {
    // سنضيف هذا المستمع في ملف main.js عند تحميل صفحة المنتجات
});