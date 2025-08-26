// نظام إدارة الفواتير
class InvoiceManager {
    constructor() {
        this.invoices = JSON.parse(localStorage.getItem('invoices')) || [];
        this.invoiceItems = JSON.parse(localStorage.getItem('invoiceItems')) || [];
    }

    // إنشاء فاتورة جديدة
    createInvoice(invoiceData) {
        const newInvoice = {
            id: Date.now(),
            invoiceNumber: this.generateInvoiceNumber(),
            ...invoiceData,
            createdAt: new Date().toISOString()
        };

        this.invoices.push(newInvoice);
        this.saveToStorage();
        return newInvoice;
    }

    // إضافة عناصر للفاتورة
    addInvoiceItems(invoiceId, items) {
        const invoiceItems = items.map(item => ({
            id: Date.now() + Math.random(),
            invoiceId,
            ...item
        }));

        this.invoiceItems.push(...invoiceItems);
        this.saveToStorage();
        return invoiceItems;
    }

    // تحديث فاتورة
    updateInvoice(invoiceId, updatedData) {
        const index = this.invoices.findIndex(i => i.id === invoiceId);
        if (index === -1) {
            throw new Error('الفاتورة غير موجودة');
        }

        this.invoices[index] = {
            ...this.invoices[index],
            ...updatedData,
            updatedAt: new Date().toISOString()
        };

        this.saveToStorage();
        return this.invoices[index];
    }

    // حذف فاتورة
    deleteInvoice(invoiceId) {
        this.invoices = this.invoices.filter(i => i.id !== invoiceId);
        // حذف عناصر الفاتورة أيضاً
        this.invoiceItems = this.invoiceItems.filter(item => item.invoiceId !== invoiceId);
        this.saveToStorage();
    }

    // الحصول على جميع الفواتير
    getAllInvoices() {
        return this.invoices;
    }

    // الحصول على فاتورة بالـ ID
    getInvoiceById(invoiceId) {
        return this.invoices.find(i => i.id === invoiceId);
    }

    // الحصول على عناصر فاتورة معينة
    getInvoiceItems(invoiceId) {
        return this.invoiceItems.filter(item => item.invoiceId === invoiceId);
    }

    // البحث عن فواتير
    searchInvoices(query) {
        return this.invoices.filter(i => 
            i.invoiceNumber.includes(query) ||
            (i.customerName && i.customerName.toLowerCase().includes(query.toLowerCase()))
        );
    }

    // توليد رقم فاتورة تلقائي
    generateInvoiceNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const count = this.invoices.length + 1;
        return `INV-${year}${month}${day}-${String(count).padStart(4, '0')}`;
    }

    // حفظ البيانات في التخزين المحلي
    saveToStorage() {
        localStorage.setItem('invoices', JSON.stringify(this.invoices));
        localStorage.setItem('invoiceItems', JSON.stringify(this.invoiceItems));
    }
}

// تهيئة نظام الفواتير
const invoiceManager = new InvoiceManager();

// تحميل قائمة الفواتير في صفحة الفواتير
function loadInvoicesPage() {
    const tableBody = document.getElementById('invoices-table-body');
    
    const invoices = invoiceManager.getAllInvoices();
    
    if (invoices.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center">لا توجد فواتير</td></tr>';
        return;
    }
    
    tableBody.innerHTML = invoices.map(invoice => `
        <tr>
            <td>${invoice.invoiceNumber}</td>
            <td>${invoice.customerName || 'غير محدد'}</td>
            <td>${new Date(invoice.createdAt).toLocaleDateString('ar-SA')}</td>
            <td>${invoice.total} ريال</td>
            <td>
                <button class="btn btn-sm btn-primary view-invoice-btn" data-id="${invoice.id}">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-success print-invoice-btn" data-id="${invoice.id}">
                    <i class="bi bi-printer"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-invoice-btn" data-id="${invoice.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    // إضافة مستمعات الأحداث لأزرار العرض والطباعة والحذف
    document.querySelectorAll('.view-invoice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const invoiceId = parseInt(btn.dataset.id);
            showInvoiceDetails(invoiceId);
        });
    });
    
    document.querySelectorAll('.print-invoice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const invoiceId = parseInt(btn.dataset.id);
            printInvoice(invoiceId);
        });
    });
    
    document.querySelectorAll('.delete-invoice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const invoiceId = parseInt(btn.dataset.id);
            deleteInvoice(invoiceId);
        });
    });
}

// إظهار نموذج إنشاء فاتورة جديدة
function showCreateInvoiceModal() {
    const modal = createModal('إنشاء فاتورة جديدة');
    modal.classList.add('modal-xl');
    
    modal.querySelector('.modal-body').innerHTML = `
        <form id="invoice-form">
            <div class="row">
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="customer-select" class="form-label">اختر العميل</label>
                        <select class="form-control neumorphic-input" id="customer-select">
                            <option value="">عميل جديد</option>
                            <!-- سيتم ملء العملاء هنا -->
                        </select>
                    </div>
                    <div id="new-customer-fields">
                        <div class="mb-3">
                            <label for="customer-name" class="form-label">اسم العميل</label>
                            <input type="text" class="form-control neumorphic-input" id="customer-name">
                        </div>
                        <div class="mb-3">
                            <label for="customer-phone" class="form-label">رقم الهاتف</label>
                            <input type="text" class="form-control neumorphic-input" id="customer-phone">
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="mb-3">
                        <label for="invoice-date" class="form-label">تاريخ الفاتورة</label>
                        <input type="date" class="form-control neumorphic-input" id="invoice-date" value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <div class="mb-3">
                        <label for="payment-method" class="form-label">طريقة الدفع</label>
                        <select class="form-control neumorphic-input" id="payment-method">
                            <option value="cash">نقداً</option>
                            <option value="card">بطاقة ائتمان</option>
                            <option value="transfer">تحويل بنكي</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-12">
                    <h5>المنتجات</h5>
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th>المنتج</th>
                                    <th>السعر</th>
                                    <th>الكمية</th>
                                    <th>الإجمالي</th>
                                    <th>الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="invoice-items">
                                <tr>
                                    <td colspan="5" class="text-center">لا توجد منتجات</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <button type="button" class="btn btn-primary mb-3" id="add-item-btn">
                        <i class="bi bi-plus-circle"></i> إضافة منتج
                    </button>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-6 offset-md-6">
                    <div class="table-responsive">
                        <table class="table">
                            <tr>
                                <th>الإجمالي الفرعي:</th>
                                <td id="subtotal">0.00 ريال</td>
                            </tr>
                            <tr>
                                <th>الضريبة (15%):</th>
                                <td id="tax">0.00 ريال</td>
                            </tr>
                            <tr>
                                <th><strong>الإجمالي:</strong></th>
                                <td><strong id="total">0.00 ريال</strong></td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        </form>
    `;
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary';
    saveBtn.textContent = 'حفظ الفاتورة';
    saveBtn.addEventListener('click', saveInvoice);
    
    modal.querySelector('.modal-footer').appendChild(saveBtn);
    
    // تحميل العملاء في القائمة المنسدلة
    loadCustomersInSelect();
    
    // إضافة مستمع لتغيير العميل
    document.getElementById('customer-select').addEventListener('change', function() {
        const newCustomerFields = document.getElementById('new-customer-fields');
        if (this.value === '') {
            newCustomerFields.style.display = 'block';
        } else {
            newCustomerFields.style.display = 'none';
        }
    });
    
    // إضافة مستمع لزر إضافة منتج
    document.getElementById('add-item-btn').addEventListener('click', addInvoiceItemRow);
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// تحميل العملاء في قائمة الاختيار
function loadCustomersInSelect() {
    const customerSelect = document.getElementById('customer-select');
    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    
    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = customer.name;
        customerSelect.appendChild(option);
    });
}

// إضافة صف منتج جديد للفاتورة
function addInvoiceItemRow() {
    const itemsContainer = document.getElementById('invoice-items');
    
    // إزالة رسالة "لا توجد منتجات" إذا كانت موجودة
    if (itemsContainer.querySelector('tr td[colspan="5"]')) {
        itemsContainer.innerHTML = '';
    }
    
    const rowId = Date.now();
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>
            <select class="form-control neumorphic-input product-select" data-row="${rowId}">
                <option value="">اختر المنتج</option>
                <!-- سيتم ملء المنتجات هنا -->
            </select>
        </td>
        <td>
            <input type="number" class="form-control neumorphic-input price-input" data-row="${rowId}" step="0.01" min="0" value="0">
        </td>
        <td>
            <input type="number" class="form-control neumorphic-input quantity-input" data-row="${rowId}" min="1" value="1">
        </td>
        <td>
            <span class="item-total" data-row="${rowId}">0.00</span> ريال
        </td>
        <td>
            <button type="button" class="btn btn-sm btn-danger remove-item-btn" data-row="${rowId}">
                <i class="bi bi-trash"></i>
            </button>
        </td>
    `;
    
    itemsContainer.appendChild(row);
    
    // تحميل المنتجات في قائمة الاختيار
    loadProductsInSelect(rowId);
    
    // إضافة مستمعات الأحداث
    row.querySelector('.product-select').addEventListener('change', function() {
        updateItemFromProduct(this.dataset.row);
    });
    
    row.querySelector('.price-input').addEventListener('input', function() {
        calculateItemTotal(this.dataset.row);
        calculateInvoiceTotals();
    });
    
    row.querySelector('.quantity-input').addEventListener('input', function() {
        calculateItemTotal(this.dataset.row);
        calculateInvoiceTotals();
    });
    
    row.querySelector('.remove-item-btn').addEventListener('click', function() {
        this.closest('tr').remove();
        calculateInvoiceTotals();
        
        // إظهار رسالة "لا توجد منتجات" إذا لم يتبق أي صف
        if (itemsContainer.children.length === 0) {
            itemsContainer.innerHTML = '<tr><td colspan="5" class="text-center">لا توجد منتجات</td></tr>';
        }
    });
}

// تحميل المنتجات في قائمة الاختيار
function loadProductsInSelect(rowId) {
    const productSelect = document.querySelector(`.product-select[data-row="${rowId}"]`);
    const products = JSON.parse(localStorage.getItem('products')) || [];
    
    products.forEach(product => {
        const option = document.createElement('option');
        option.value = JSON.stringify(product);
        option.textContent = `${product.name} (${product.price} ريال)`;
        productSelect.appendChild(option);
    });
}

// تحديث بيانات العنصر من المنتج المختار
function updateItemFromProduct(rowId) {
    const productSelect = document.querySelector(`.product-select[data-row="${rowId}"]`);
    const priceInput = document.querySelector(`.price-input[data-row="${rowId}"]`);
    const quantityInput = document.querySelector(`.quantity-input[data-row="${rowId}"]`);
    
    if (productSelect.value) {
        const product = JSON.parse(productSelect.value);
        priceInput.value = product.price;
        quantityInput.value = 1;
        calculateItemTotal(rowId);
        calculateInvoiceTotals();
    }
}

// حساب إجمالي العنصر
function calculateItemTotal(rowId) {
    const price = parseFloat(document.querySelector(`.price-input[data-row="${rowId}"]`).value) || 0;
    const quantity = parseInt(document.querySelector(`.quantity-input[data-row="${rowId}"]`).value) || 0;
    const total = price * quantity;
    
    document.querySelector(`.item-total[data-row="${rowId}"]`).textContent = total.toFixed(2);
}

// حساب إجماليات الفاتورة
function calculateInvoiceTotals() {
    let subtotal = 0;
    
    document.querySelectorAll('.item-total').forEach(span => {
        subtotal += parseFloat(span.textContent) || 0;
    });
    
    const tax = subtotal * 0.15;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2) + ' ريال';
    document.getElementById('tax').textContent = tax.toFixed(2) + ' ريال';
    document.getElementById('total').textContent = total.toFixed(2) + ' ريال';
}

// حفظ الفاتورة
function saveInvoice() {
    // جمع بيانات الفاتورة
    const customerId = document.getElementById('customer-select').value;
    const invoiceDate = document.getElementById('invoice-date').value;
    const paymentMethod = document.getElementById('payment-method').value;
    
    let customerName = '';
    let customerPhone = '';
    
    if (customerId) {
        // العميل من قاعدة البيانات
        const customers = JSON.parse(localStorage.getItem('customers')) || [];
        const customer = customers.find(c => c.id == customerId);
        if (customer) {
            customerName = customer.name;
            customerPhone = customer.phone || '';
        }
    } else {
        // عميل جديد
        customerName = document.getElementById('customer-name').value;
        customerPhone = document.getElementById('customer-phone').value;
    }
    
    if (!customerName) {
        alert('يرجى إدخال اسم العميل');
        return;
    }
    
    // جمع عناصر الفاتورة
    const items = [];
    let hasItems = false;
    
    document.querySelectorAll('#invoice-items tr').forEach(row => {
        const productSelect = row.querySelector('.product-select');
        if (productSelect) {
            const price = parseFloat(row.querySelector('.price-input').value) || 0;
            const quantity = parseInt(row.querySelector('.quantity-input').value) || 0;
            
            if (price > 0 && quantity > 0) {
                hasItems = true;
                items.push({
                    productName: productSelect.options[productSelect.selectedIndex].text.split(' (')[0],
                    price: price,
                    quantity: quantity,
                    total: price * quantity
                });
            }
        }
    });
    
    if (!hasItems) {
        alert('يرجى إضافة منتج واحد على الأقل');
        return;
    }
    
    // حساب الإجمالي
    const total = parseFloat(document.getElementById('total').textContent) || 0;
    
    // إنشاء الفاتورة
    const invoiceData = {
        customerName,
        customerPhone,
        customerId: customerId ? parseInt(customerId) : null,
        date: invoiceDate,
        paymentMethod,
        total: total,
        subtotal: parseFloat(document.getElementById('subtotal').textContent) || 0,
        tax: parseFloat(document.getElementById('tax').textContent) || 0
    };
    
    try {
        const invoice = invoiceManager.createInvoice(invoiceData);
        
        // إضافة عناصر الفاتورة
        invoiceManager.addInvoiceItems(invoice.id, items);
        
        // تحديث نقاط العميل إذا كان موجوداً
        if (customerId) {
            const customers = JSON.parse(localStorage.getItem('customers')) || [];
            const customerIndex = customers.findIndex(c => c.id == customerId);
            if (customerIndex !== -1) {
                const pointsEarned = Math.floor(total / 10);
                customers[customerIndex].points = (customers[customerIndex].points || 0) + pointsEarned;
                customers[customerIndex].totalPurchases = (customers[customerIndex].totalPurchases || 0) + total;
                localStorage.setItem('customers', JSON.stringify(customers));
            }
        }
        
        bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
        loadInvoicesPage();
        alert('تم حفظ الفاتورة بنجاح');
    } catch (error) {
        alert(error.message);
    }
}

// إظهار تفاصيل الفاتورة
function showInvoiceDetails(invoiceId) {
    const invoice = invoiceManager.getInvoiceById(invoiceId);
    if (!invoice) return;
    
    const items = invoiceManager.getInvoiceItems(invoiceId);
    
    const modal = createModal(`فاتورة رقم: ${invoice.invoiceNumber}`);
    modal.classList.add('modal-xl');
    
    modal.querySelector('.modal-body').innerHTML = `
        <div class="invoice-content" id="invoice-content">
            <div class="row">
                <div class="col-md-6">
                    <h4>فاتورة مبيعات</h4>
                    <p><strong>رقم الفاتورة:</strong> ${invoice.invoiceNumber}</p>
                    <p><strong>التاريخ:</strong> ${new Date(invoice.createdAt).toLocaleDateString('ar-SA')}</p>
                </div>
                <div class="col-md-6 text-end">
                    <h4>معلومات العميل</h4>
                    <p><strong>الاسم:</strong> ${invoice.customerName}</p>
                    <p><strong>رقم الهاتف:</strong> ${invoice.customerPhone || 'غير محدد'}</p>
                </div>
            </div>
            
            <div class="row mt-4">
                <div class="col-md-12">
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th>المنتج</th>
                                    <th>السعر</th>
                                    <th>الكمية</th>
                                    <th>الإجمالي</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${items.map(item => `
                                    <tr>
                                        <td>${item.productName}</td>
                                        <td>${item.price.toFixed(2)} ريال</td>
                                        <td>${item.quantity}</td>
                                        <td>${item.total.toFixed(2)} ريال</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-6 offset-md-6">
                    <div class="table-responsive">
                        <table class="table">
                            <tr>
                                <th>الإجمالي الفرعي:</th>
                                <td>${invoice.subtotal.toFixed(2)} ريال</td>
                            </tr>
                            <tr>
                                <th>الضريبة (15%):</th>
                                <td>${invoice.tax.toFixed(2)} ريال</td>
                            </tr>
                            <tr>
                                <th><strong>الإجمالي:</strong></th>
                                <td><strong>${invoice.total.toFixed(2)} ريال</strong></td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
            
            <div class="row mt-4">
                <div class="col-md-12">
                    <p><strong>طريقة الدفع:</strong> 
                        ${invoice.paymentMethod === 'cash' ? 'نقداً' : 
                          invoice.paymentMethod === 'card' ? 'بطاقة ائتمان' : 
                          'تحويل بنكي'}
                    </p>
                </div>
            </div>
        </div>
    `;
    
    const printBtn = document.createElement('button');
    printBtn.className = 'btn btn-success';
    printBtn.innerHTML = '<i class="bi bi-printer"></i> طباعة الفاتورة';
    printBtn.addEventListener('click', () => printInvoice(invoiceId));
    
    modal.querySelector('.modal-footer').appendChild(printBtn);
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// طباعة الفاتورة
function printInvoice(invoiceId) {
    const invoice = invoiceManager.getInvoiceById(invoiceId);
    if (!invoice) return;
    
    const items = invoiceManager.getInvoiceItems(invoiceId);
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>فاتورة ${invoice.invoiceNumber}</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
            <style>
                @media print {
                    .no-print {
                        display: none !important;
                    }
                }
                body {
                    font-family: 'Tajawal', sans-serif;
                    direction: rtl;
                    text-align: right;
                }
                .invoice-header {
                    border-bottom: 2px solid #333;
                    padding-bottom: 20px;
                    margin-bottom: 20px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="invoice-header">
                    <div class="row">
                        <div class="col-6">
                            <h2>فاتورة مبيعات</h2>
                            <p><strong>رقم الفاتورة:</strong> ${invoice.invoiceNumber}</p>
                            <p><strong>التاريخ:</strong> ${new Date(invoice.createdAt).toLocaleDateString('ar-SA')}</p>
                        </div>
                        <div class="col-6 text-end">
                            <h2>معلومات العميل</h2>
                            <p><strong>الاسم:</strong> ${invoice.customerName}</p>
                            <p><strong>رقم الهاتف:</strong> ${invoice.customerPhone || 'غير محدد'}</p>
                        </div>
                    </div>
                </div>
                
                <div class="row">
                    <div class="col-12">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th>المنتج</th>
                                    <th>السعر</th>
                                    <th>الكمية</th>
                                    <th>الإجمالي</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${items.map(item => `
                                    <tr>
                                        <td>${item.productName}</td>
                                        <td>${item.price.toFixed(2)} ريال</td>
                                        <td>${item.quantity}</td>
                                        <td>${item.total.toFixed(2)} ريال</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="row">
                    <div class="col-6 offset-6">
                        <table class="table">
                            <tr>
                                <th>الإجمالي الفرعي:</th>
                                <td>${invoice.subtotal.toFixed(2)} ريال</td>
                            </tr>
                            <tr>
                                <th>الضريبة (15%):</th>
                                <td>${invoice.tax.toFixed(2)} ريال</td>
                            </tr>
                            <tr>
                                <th><strong>الإجمالي:</strong></th>
                                <td><strong>${invoice.total.toFixed(2)} ريال</strong></td>
                            </tr>
                        </table>
                    </div>
                </div>
                
                <div class="row mt-4">
                    <div class="col-12">
                        <p><strong>طريقة الدفع:</strong> 
                            ${invoice.paymentMethod === 'cash' ? 'نقداً' : 
                              invoice.paymentMethod === 'card' ? 'بطاقة ائتمان' : 
                              'تحويل بنكي'}
                        </p>
                        <p class="text-center mt-5">شكراً لزيارتكم - نتطلع لخدمتكم مرة أخرى</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

// حذف فاتورة
function deleteInvoice(invoiceId) {
    if (confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) {
        try {
            invoiceManager.deleteInvoice(invoiceId);
            loadInvoicesPage();
            alert('تم حذف الفاتورة بنجاح');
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
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إغلاق</button>
                </div>
            </div>
        </div>
    `;
    return modal;
}

// إضافة مستمع الحدث لزر إنشاء الفاتورة
document.addEventListener('click', (e) => {
    if (e.target.id === 'add-invoice-btn' || e.target.closest('#add-invoice-btn')) {
        showCreateInvoiceModal();
    }
});

// تحميل الفواتير عند فتح صفحة الفواتير
document.addEventListener('DOMContentLoaded', () => {
    // سنضيف هذا المستمع في ملف main.js عند تحميل صفحة الفواتير
});