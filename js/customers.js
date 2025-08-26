// نظام إدارة العملاء
class CustomerManager {
    constructor() {
        this.customers = JSON.parse(localStorage.getItem('customers')) || [];
        this.purchases = JSON.parse(localStorage.getItem('purchases')) || [];
    }

    // إضافة عميل جديد
    addCustomer(customer) {
        // التحقق من وجود رقم الهاتف مسبقاً
        if (customer.phone && this.customers.find(c => c.phone === customer.phone)) {
            throw new Error('رقم الهاتف موجود بالفعل');
        }

        // إنشاء معرف فريد للعميل
        const newCustomer = {
            id: Date.now(),
            ...customer,
            points: customer.points || 0,
            totalPurchases: customer.totalPurchases || 0,
            createdAt: new Date().toISOString()
        };

        this.customers.push(newCustomer);
        this.saveToStorage();
        return newCustomer;
    }

    // تحديث عميل
    updateCustomer(customerId, updatedData) {
        const index = this.customers.findIndex(c => c.id === customerId);
        if (index === -1) {
            throw new Error('العميل غير موجود');
        }

        // التحقق من رقم الهاتف إذا تم تحديثه
        if (updatedData.phone && updatedData.phone !== this.customers[index].phone) {
            if (this.customers.find(c => c.phone === updatedData.phone && c.id !== customerId)) {
                throw new Error('رقم الهاتف موجود بالفعل');
            }
        }

        this.customers[index] = {
            ...this.customers[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage();
        return this.customers[index];
    }

    // حذف عميل
    deleteCustomer(customerId) {
        this.customers = this.customers.filter(c => c.id !== customerId);
        // حذف مشتريات العميل أيضاً
        this.purchases = this.purchases.filter(p => p.customerId !== customerId);
        this.saveToStorage();
    }

    // الحصول على جميع العملاء
    getAllCustomers() {
        return this.customers;
    }

    // الحصول على عميل بالـ ID
    getCustomerById(customerId) {
        return this.customers.find(c => c.id === customerId);
    }

    // البحث عن عميل بالاسم أو رقم الهاتف
    searchCustomers(query) {
        return this.customers.filter(c => 
            c.name.toLowerCase().includes(query.toLowerCase()) ||
            (c.phone && c.phone.includes(query))
        );
    }

    // إضافة عملية شراء للعميل
    addPurchase(purchase) {
        const newPurchase = {
            id: Date.now(),
            ...purchase,
            date: new Date().toISOString()
        };

        this.purchases.push(newPurchase);
        
        // تحديث نقاط العميل وإجمالي المشتريات
        const customer = this.getCustomerById(purchase.customerId);
        if (customer) {
            // احتساب النقاط (نقطة لكل 10 ريال مثلاً)
            const pointsEarned = Math.floor(purchase.total / 10);
            customer.points = (customer.points || 0) + pointsEarned;
            customer.totalPurchases = (customer.totalPurchases || 0) + purchase.total;
            this.saveToStorage();
        }

        this.saveToStorage();
        return newPurchase;
    }

    // الحصول على مشتريات عميل معين
    getCustomerPurchases(customerId) {
        return this.purchases.filter(p => p.customerId === customerId);
    }

    // الحصول على جميع المشتريات
    getAllPurchases() {
        return this.purchases;
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('customers', JSON.stringify(this.customers));
        localStorage.setItem('purchases', JSON.stringify(this.purchases));
    }
}

// تهيئة نظام العملاء
const customerManager = new CustomerManager();

// تحميل قائمة العملاء في صفحة العملاء
function loadCustomersPage() {
    const tableBody = document.getElementById('customers-table-body');
    
    const customers = customerManager.getAllCustomers();
    
    if (customers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center">لا توجد عملاء</td></tr>';
        return;
    }
    
    tableBody.innerHTML = customers.map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.phone || 'غير محدد'}</td>
            <td>${customer.points || 0} نقطة</td>
            <td>
                <button class="btn btn-sm btn-primary view-customer-btn" data-id="${customer.id}">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning edit-customer-btn" data-id="${customer.id}">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-customer-btn" data-id="${customer.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    // إضافة مستمعات الأحداث لأزرار العرض والتعديل والحذف
    document.querySelectorAll('.view-customer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const customerId = parseInt(btn.dataset.id);
            showCustomerDetails(customerId);
        });
    });
    
    document.querySelectorAll('.edit-customer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const customerId = parseInt(btn.dataset.id);
            showEditCustomerModal(customerId);
        });
    });
    
    document.querySelectorAll('.delete-customer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const customerId = parseInt(btn.dataset.id);
            deleteCustomer(customerId);
        });
    });
}

// إظهار تفاصيل العميل
function showCustomerDetails(customerId) {
    const customer = customerManager.getCustomerById(customerId);
    if (!customer) return;
    
    const purchases = customerManager.getCustomerPurchases(customerId);
    
    const modal = createModal(`تفاصيل العميل: ${customer.name}`);
    
    modal.querySelector('.modal-body').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h5>معلومات العميل</h5>
                <p><strong>الاسم:</strong> ${customer.name}</p>
                <p><strong>رقم الهاتف:</strong> ${customer.phone || 'غير محدد'}</p>
                <p><strong>العنوان:</strong> ${customer.address || 'غير محدد'}</p>
                <p><strong>النقاط:</strong> ${customer.points || 0} نقطة</p>
                <p><strong>إجمالي المشتريات:</strong> ${customer.totalPurchases || 0} ريال</p>
            </div>
            <div class="col-md-6">
                <h5>تاريخ المشتريات</h5>
                ${purchases.length > 0 ? `
                    <div class="table-responsive">
                        <table class="table table-sm">
                            <thead>
                                <tr>
                                    <th>التاريخ</th>
                                    <th>الإجمالي</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${purchases.slice(-5).reverse().map(purchase => `
                                    <tr>
                                        <td>${new Date(purchase.date).toLocaleDateString('ar-SA')}</td>
                                        <td>${purchase.total} ريال</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p>لا توجد مشتريات</p>'}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج إضافة عميل
function showAddCustomerModal() {
    const modal = createModal('إضافة عميل جديد');
    
    modal.querySelector('.modal-body').innerHTML = `
        <form id="customer-form">
            <div class="mb-3">
                <label for="customer-name" class="form-label">اسم العميل</label>
                <input type="text" class="form-control neumorphic-input" id="customer-name" required>
            </div>
            <div class="mb-3">
                <label for="customer-phone" class="form-label">رقم الهاتف</label>
                <input type="text" class="form-control neumorphic-input" id="customer-phone">
            </div>
            <div class="mb-3">
                <label for="customer-address" class="form-label">العنوان (اختياري)</label>
                <textarea class="form-control neumorphic-input" id="customer-address" rows="2"></textarea>
            </div>
            <div class="mb-3">
                <label for="customer-points" class="form-label">النقاط الأولية (اختياري)</label>
                <input type="number" class="form-control neumorphic-input" id="customer-points" min="0" value="0">
            </div>
        </form>
    `;
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'حفظ العميل';
    saveBtn.addEventListener('click', saveCustomer);
    
    modal.querySelector('.modal-footer').appendChild(saveBtn);
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// إظهار نموذج تعديل عميل
function showEditCustomerModal(customerId) {
    const customer = customerManager.getCustomerById(customerId);
    if (!customer) return;
    
    const modal = createModal('تعديل العميل');
    
    modal.querySelector('.modal-body').innerHTML = `
        <form id="customer-form">
            <input type="hidden" id="customer-id" value="${customer.id}">
            <div class="mb-3">
                <label for="customer-name" class="form-label">اسم العميل</label>
                <input type="text" class="form-control neumorphic-input" id="customer-name" value="${customer.name}" required>
            </div>
            <div class="mb-3">
                <label for="customer-phone" class="form-label">رقم الهاتف</label>
                <input type="text" class="form-control neumorphic-input" id="customer-phone" value="${customer.phone || ''}">
            </div>
            <div class="mb-3">
                <label for="customer-address" class="form-label">العنوان (اختياري)</label>
                <textarea class="form-control neumorphic-input" id="customer-address" rows="2">${customer.address || ''}</textarea>
            </div>
            <div class="mb-3">
                <label for="customer-points" class="form-label">النقاط</label>
                <input type="number" class="form-control neumorphic-input" id="customer-points" min="0" value="${customer.points || 0}">
            </div>
        </form>
    `;
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'تحديث العميل';
    saveBtn.addEventListener('click', updateCustomer);
    
    modal.querySelector('.modal-footer').appendChild(saveBtn);
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// حفظ عميل جديد
function saveCustomer() {
    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;
    const points = parseInt(document.getElementById('customer-points').value) || 0;
    
    if (!name) {
        alert('يرجى إدخال اسم العميل');
        return;
    }
    
    const customerData = {
        name,
        phone: phone || null,
        address: address || null,
        points
    };
    
    try {
        customerManager.addCustomer(customerData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadCustomersPage();
        alert('تم حفظ العميل بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// تحديث عميل
function updateCustomer() {
    const id = parseInt(document.getElementById('customer-id').value);
    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;
    const points = parseInt(document.getElementById('customer-points').value) || 0;
    
    if (!name) {
        alert('يرجى إدخال اسم العميل');
        return;
    }
    
    const customerData = {
        name,
        phone: phone || null,
        address: address || null,
        points
    };
    
    try {
        customerManager.updateCustomer(id, customerData);
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadCustomersPage();
        alert('تم تحديث العميل بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// حذف عميل
function deleteCustomer(customerId) {
    if (confirm('هل أنت متأكد من حذف هذا العميل؟')) {
        try {
            customerManager.deleteCustomer(customerId);
            loadCustomersPage();
            alert('تم حذف العميل بنجاح');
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
        <div class="modal-dialog modal-lg">
            <div class="modal-content neumorphic-card">
                <div class="modal-header">
                    <h5 class="modal-title">${title}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <!-- سيتم ملء المحتوى هنا -->
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إغلاق</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

// إضافة مستمع الحدث لزر إضافة العميل
document.addEventListener('click', (e) => {
    if (e.target.id === 'add-customer-btn' || e.target.closest('#add-customer-btn')) {
        showAddCustomerModal();
    }
});

// تحميل العملاء عند فتح صفحة العملاء
document.addEventListener('DOMContentLoaded', () => {
    // سنضيف هذا المستمع في ملف main.js عند تحميل صفحة العملاء
});