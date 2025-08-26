// نظام التقارير والإحصائيات
class ReportManager {
    constructor() {
        this.invoices = JSON.parse(localStorage.getItem('invoices')) || [];
        this.invoiceItems = JSON.parse(localStorage.getItem('invoiceItems')) || [];
        this.products = JSON.parse(localStorage.getItem('products')) || [];
        this.customers = JSON.parse(localStorage.getItem('customers')) || [];
    }

    // الحصول على تقرير المبيعات حسب الفترة
    getSalesReport(startDate, endDate) {
        const filteredInvoices = this.invoices.filter(invoice => {
            const invoiceDate = new Date(invoice.createdAt);
            return invoiceDate >= startDate && invoiceDate <= endDate;
        });

        const totalSales = filteredInvoices.reduce((sum, invoice) => sum + invoice.total, 0);
        const totalInvoices = filteredInvoices.length;

        return {
            totalSales,
            totalInvoices,
            invoices: filteredInvoices
        };
    }

    // الحصول على أكثر المنتجات مبيعاً
    getTopSellingProducts(limit = 10) {
        const productSales = {};

        // حساب مبيعات كل منتج
        this.invoiceItems.forEach(item => {
            if (productSales[item.productName]) {
                productSales[item.productName].quantity += item.quantity;
                productSales[item.productName].revenue += item.total;
            } else {
                productSales[item.productName] = {
                    quantity: item.quantity,
                    revenue: item.total
                };
            }
        });

        // تحويل إلى مصفوفة وترتيب حسب الكمية
        const sortedProducts = Object.entries(productSales)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.quantity - a.quantity);

        return sortedProducts.slice(0, limit);
    }

    // الحصول على تحليل الأرباح
    getProfitAnalysis() {
        // في هذا النموذج البسيط، سنعتبر أن الأرباح هي إجمالي المبيعات
        // في تطبيق حقيقي، سنحتاج إلى بيانات التكلفة أيضاً
        const totalRevenue = this.invoices.reduce((sum, invoice) => sum + invoice.total, 0);
        const totalInvoices = this.invoices.length;
        const totalCustomers = this.customers.length;
        const totalProducts = this.products.length;

        return {
            totalRevenue,
            totalInvoices,
            totalCustomers,
            totalProducts,
            averageInvoiceValue: totalInvoices > 0 ? totalRevenue / totalInvoices : 0
        };
    }

    // الحصول على إحصائيات العملاء
    getCustomerStatistics() {
        const totalCustomers = this.customers.length;
        const totalPurchases = this.customers.reduce((sum, customer) => sum + (customer.totalPurchases || 0), 0);
        const totalPoints = this.customers.reduce((sum, customer) => sum + (customer.points || 0), 0);
        const averageCustomerValue = totalCustomers > 0 ? totalPurchases / totalCustomers : 0;

        // العملاء الأكثر شراءً
        const topCustomers = [...this.customers]
            .sort((a, b) => (b.totalPurchases || 0) - (a.totalPurchases || 0))
            .slice(0, 5);

        return {
            totalCustomers,
            totalPurchases,
            totalPoints,
            averageCustomerValue,
            topCustomers
        };
    }

    // الحصول على بيانات المبيعات اليومية للرسم البياني
    getDailySalesData(days = 30) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - days);

        const dailySales = {};

        // تهيئة الأيام
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            dailySales[dateStr] = 0;
        }

        // حساب المبيعات اليومية
        this.invoices.forEach(invoice => {
            const dateStr = invoice.createdAt.split('T')[0];
            if (dailySales.hasOwnProperty(dateStr)) {
                dailySales[dateStr] += invoice.total;
            }
        });

        return Object.entries(dailySales).map(([date, sales]) => ({
            date,
            sales
        }));
    }

    // تصدير البيانات
    exportData() {
        const data = {
            invoices: this.invoices,
            invoiceItems: this.invoiceItems,
            products: this.products,
            customers: this.customers,
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

        const exportFileDefaultName = `accounting-data-${new Date().toISOString().split('T')[0]}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }

    // استيراد البيانات
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.invoices) localStorage.setItem('invoices', JSON.stringify(data.invoices));
            if (data.invoiceItems) localStorage.setItem('invoiceItems', JSON.stringify(data.invoiceItems));
            if (data.products) localStorage.setItem('products', JSON.stringify(data.products));
            if (data.customers) localStorage.setItem('customers', JSON.stringify(data.customers));
            
            // تحديث البيانات المحلية
            this.invoices = data.invoices || this.invoices;
            this.invoiceItems = data.invoiceItems || this.invoiceItems;
            this.products = data.products || this.products;
            this.customers = data.customers || this.customers;
            
            return true;
        } catch (error) {
            console.error('خطأ في استيراد البيانات:', error);
            return false;
        }
    }
}

// تهيئة نظام التقارير
const reportManager = new ReportManager();

// تحميل صفحة التقارير
function loadReportsPage() {
    // تحديث تقارير المبيعات
    updateSalesReports();
    
    // تحديث أكثر المنتجات مبيعاً
    updateTopSellingProducts();
    
    // تحديث تحليل الأرباح
    updateProfitAnalysis();
    
    // تحديث إحصائيات العملاء
    updateCustomerStatistics();
    
    // رسم الرسم البياني
    drawSalesChart();
}

// تحديث تقارير المبيعات
function updateSalesReports() {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    
    const monthAgo = new Date(today);
    monthAgo.setMonth(today.getMonth() - 1);
    
    // تقرير اليومي
    const dailyReport = reportManager.getSalesReport(
        new Date(today.setHours(0, 0, 0, 0)),
        new Date(today.setHours(23, 59, 59, 999))
    );
    
    // تقرير أسبوعي
    const weeklyReport = reportManager.getSalesReport(weekAgo, today);
    
    // تقرير شهري
    const monthlyReport = reportManager.getSalesReport(monthAgo, today);
    
    // تحديث العناصر في الصفحة
    document.getElementById('daily-sales').innerHTML = `
        <p class="stat-number">${dailyReport.totalSales.toFixed(2)} ريال</p>
        <p class="stat-label">عدد الفواتير: ${dailyReport.totalInvoices}</p>
    `;
    
    document.getElementById('weekly-sales').innerHTML = `
        <p class="stat-number">${weeklyReport.totalSales.toFixed(2)} ريال</p>
        <p class="stat-label">عدد الفواتير: ${weeklyReport.totalInvoices}</p>
    `;
    
    document.getElementById('monthly-sales').innerHTML = `
        <p class="stat-number">${monthlyReport.totalSales.toFixed(2)} ريال</p>
        <p class="stat-label">عدد الفواتير: ${monthlyReport.totalInvoices}</p>
    `;
}

// تحديث أكثر المنتجات مبيعاً
function updateTopSellingProducts() {
    const topProducts = reportManager.getTopSellingProducts(5);
    const container = document.getElementById('top-products');
    
    if (topProducts.length === 0) {
        container.innerHTML = '<p class="text-center py-3">لا توجد بيانات</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="table-responsive">
            <table class="table table-hover">
                <thead>
                    <tr>
                        <th>المنتج</th>
                        <th>الكمية المباعة</th>
                        <th>الإيرادات</th>
                    </tr>
                </thead>
                <tbody>
                    ${topProducts.map(product => `
                        <tr>
                            <td>${product.name}</td>
                            <td>${product.quantity}</td>
                            <td>${product.revenue.toFixed(2)} ريال</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// تحديث تحليل الأرباح
function updateProfitAnalysis() {
    const analysis = reportManager.getProfitAnalysis();
    const container = document.getElementById('profit-analysis');
    
    container.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <p><strong>إجمالي الإيرادات:</strong> ${analysis.totalRevenue.toFixed(2)} ريال</p>
                <p><strong>عدد الفواتير:</strong> ${analysis.totalInvoices}</p>
                <p><strong>متوسط قيمة الفاتورة:</strong> ${analysis.averageInvoiceValue.toFixed(2)} ريال</p>
            </div>
            <div class="col-md-6">
                <p><strong>عدد المنتجات:</strong> ${analysis.totalProducts}</p>
                <p><strong>عدد العملاء:</strong> ${analysis.totalCustomers}</p>
            </div>
        </div>
    `;
}

// تحديث إحصائيات العملاء
function updateCustomerStatistics() {
    const stats = reportManager.getCustomerStatistics();
    const container = document.getElementById('customer-stats');
    
    container.innerHTML = `
        <div class="row">
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-people icon-lg text-primary"></i>
                    <div class="stat-number">${stats.totalCustomers}</div>
                    <div class="stat-label">عدد العملاء</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-currency-dollar icon-lg text-success"></i>
                    <div class="stat-number">${stats.totalPurchases.toFixed(2)}</div>
                    <div class="stat-label">إجمالي المشتريات</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-star icon-lg text-warning"></i>
                    <div class="stat-number">${stats.totalPoints}</div>
                    <div class="stat-label">إجمالي النقاط</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="neumorphic-card stat-card">
                    <i class="bi bi-person icon-lg text-info"></i>
                    <div class="stat-number">${stats.averageCustomerValue.toFixed(2)}</div>
                    <div class="stat-label">متوسط قيمة العميل</div>
                </div>
            </div>
        </div>
        <div class="row mt-4">
            <div class="col-md-12">
                <h5>أهم العملاء</h5>
                ${stats.topCustomers.length > 0 ? `
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th>الاسم</th>
                                    <th>إجمالي المشتريات</th>
                                    <th>النقاط</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${stats.topCustomers.map(customer => `
                                    <tr>
                                        <td>${customer.name}</td>
                                        <td>${(customer.totalPurchases || 0).toFixed(2)} ريال</td>
                                        <td>${customer.points || 0} نقطة</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : '<p class="text-center">لا توجد بيانات</p>'}
            </div>
        </div>
    `;
}

// رسم الرسم البياني للمبيعات
function drawSalesChart() {
    const salesData = reportManager.getDailySalesData(30);
    
    // إعداد بيانات الرسم البياني
    const labels = salesData.map(item => {
        const date = new Date(item.date);
        return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
    });
    
    const data = salesData.map(item => item.sales);
    
    // رسم الرسم البياني باستخدام Chart.js
    const ctx = document.getElementById('sales-chart').getContext('2d');
    
    // تدمير الرسم البياني السابق إذا كان موجوداً
    if (window.salesChart) {
        window.salesChart.destroy();
    }
    
    window.salesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'المبيعات اليومية',
                data: data,
                borderColor: '#4e73df',
                backgroundColor: 'rgba(78, 115, 223, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' ريال';
                        }
                    }
                }
            }
        }
    });
}

// إظهار نموذج استيراد البيانات
function showImportModal() {
    const modal = createModal('استيراد البيانات');
    
    modal.querySelector('.modal-body').innerHTML = `
        <form id="import-form">
            <div class="mb-3">
                <label for="import-file" class="form-label">اختر ملف البيانات</label>
                <input type="file" class="form-control" id="import-file" accept=".json">
                <div class="form-text">يرجى اختيار ملف JSON تم تصديره مسبقاً</div>
            </div>
        </form>
    `;
    
    const importBtn = document.createElement('button');
    importBtn.className = 'btn btn-primary';
    importBtn.textContent = 'استيراد البيانات';
    importBtn.addEventListener('click', importData);
    
    modal.querySelector('.modal-footer').appendChild(importBtn);
    
    document.body.appendChild(modal);
    const bootstrapModal = new bootstrap.Modal(modal);
    bootstrapModal.show();
    
    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

// استيراد البيانات
function importData() {
    const fileInput = document.getElementById('import-file');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('يرجى اختيار ملف للاستيراد');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const jsonData = e.target.result;
            if (reportManager.importData(jsonData)) {
                bootstrap.Modal.getInstance(document.querySelector('.modal')).hide();
                loadReportsPage();
                alert('تم استيراد البيانات بنجاح');
                // إعادة تحميل باقي الصفحات
                if (typeof loadProductsPage === 'function') loadProductsPage();
                if (typeof loadCustomersPage === 'function') loadCustomersPage();
                if (typeof loadInvoicesPage === 'function') loadInvoicesPage();
            } else {
                alert('حدث خطأ أثناء استيراد البيانات');
            }
        } catch (error) {
            alert('حدث خطأ أثناء قراءة الملف');
        }
    };
    reader.readAsText(file);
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

// إضافة مستمعات الأحداث لأزرار الاستيراد والتصدير
document.addEventListener('click', (e) => {
    if (e.target.id === 'export-data-btn') {
        reportManager.exportData();
    } else if (e.target.id === 'import-data-btn') {
        showImportModal();
    }
});

// تحميل التقارير عند فتح صفحة التقارير
document.addEventListener('DOMContentLoaded', () => {
    // سنضيف هذا المستمع في ملف main.js عند تحميل صفحة التقارير
});