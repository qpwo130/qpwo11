// تحميل بيانات العينة
function loadSampleData() {
    // التحقق من أن البيانات غير موجودة بالفعل
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    const invoices = JSON.parse(localStorage.getItem('invoices')) || [];
    
    // إذا كانت جميع القوائم فارغة، نقوم بتحميل بيانات العينة
    if (users.length === 0 && products.length === 0 && customers.length === 0 && invoices.length === 0) {
        // تحميل بيانات العينة من الملف
        fetch('data/sample-data.json')
            .then(response => response.json())
            .then(data => {
                // حفظ البيانات في التخزين المحلي
                localStorage.setItem('users', JSON.stringify(data.users));
                localStorage.setItem('products', JSON.stringify(data.products));
                localStorage.setItem('customers', JSON.stringify(data.customers));
                localStorage.setItem('invoices', JSON.stringify(data.invoices));
                localStorage.setItem('invoiceItems', JSON.stringify(data.invoiceItems));
                localStorage.setItem('appSettings', JSON.stringify(data.appSettings));
                
                console.log('تم تحميل بيانات العينة بنجاح');
                
                // تحديث الواجهة إذا كان المستخدم مسجلاً الدخول
                if (typeof updateDashboardStats === 'function') {
                    updateDashboardStats();
                }
            })
            .catch(error => {
                console.error('خطأ في تحميل بيانات العينة:', error);
            });
    }
}

// تشغيل تحميل بيانات العينة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    loadSampleData();
});