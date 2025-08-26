// تضمين الملفات المطلوبة
// ملاحظة: في بيئة المتصفح، نحتاج إلى تضمين الملفات عبر HTML

// نظام إدارة المستخدمين
class UserManager {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        this.settings = JSON.parse(localStorage.getItem('appSettings')) || {
            companyName: 'موتر سبا ',
            logo: null,
            background: null,
            whatsapp: '',
            instagram: ''
        };
    }

    // إنشاء حساب جديد
    register(username, password) {
        // التحقق من عدم وجود اسم المستخدم مسبقاً
        if (this.users.find(user => user.username === username)) {
            throw new Error('اسم المستخدم موجود بالفعل');
        }

        // إنشاء مستخدم جديد
        const newUser = {
            id: Date.now(),
            username: username,
            password: password,
            role: 'user',
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        localStorage.setItem('users', JSON.stringify(this.users));
        return newUser;
    }

    // تسجيل الدخول
    login(username, password) {
        const user = this.users.find(user => user.username === username && user.password === password);
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            return user;
        }
        throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة');
    }

    // تسجيل الخروج
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    // التحقق من تسجيل الدخول
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // حفظ الإعدادات
    saveSettings(settings) {
        this.settings = { ...this.settings, ...settings };
        localStorage.setItem('appSettings', JSON.stringify(this.settings));
    }

    // الحصول على الإعدادات
    getSettings() {
        return this.settings;
    }
}

// تهيئة نظام المستخدمين
const userManager = new UserManager();

// عناصر DOM
const authSection = document.getElementById('auth-section');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegister = document.getElementById('show-register');
const showLogin = document.getElementById('show-login');
const registerCard = document.getElementById('register-card');

// إظهار نموذج التسجيل
showRegister.addEventListener('click', (e) => {
    e.preventDefault();
    authSection.querySelector('.card').style.display = 'none';
    registerCard.style.display = 'block';
});

// إظهار نموذج تسجيل الدخول
showLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerCard.style.display = 'none';
    authSection.querySelector('.card').style.display = 'block';
});

// معالجة تسجيل الدخول
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        userManager.login(username, password);
        showDashboard();
    } catch (error) {
        alert(error.message);
    }
});

// معالجة إنشاء الحساب
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('new-username').value;
    const password = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (password !== confirmPassword) {
        alert('كلمات المرور غير متطابقة');
        return;
    }

    try {
        userManager.register(username, password);
        alert('تم إنشاء الحساب بنجاح');
        registerCard.style.display = 'none';
        authSection.querySelector('.card').style.display = 'block';
    } catch (error) {
        alert(error.message);
    }
});

// إظهار لوحة التحكم
function showDashboard() {
    authSection.style.display = 'none';
    dashboard.style.display = 'block';
    loadDashboard();
    
    // تطبيق الإعدادات
    applySettings();
}

// تطبيق الإعدادات (الخلفية، اللوجو، إلخ)
function applySettings() {
    const settings = userManager.getSettings();
    
    // تطبيق الخلفية
    if (settings.background) {
        document.body.style.backgroundImage = `url(${settings.background})`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundAttachment = 'fixed';
    }
    
    // تطبيق اسم المؤسسة في الشريط العلوي
    const companyNameElement = document.querySelector('.sidebar h4');
    if (companyNameElement) {
        companyNameElement.textContent = settings.companyName;
    }
}

// تحميل لوحة التحكم
function loadDashboard() {
    dashboard.innerHTML = `
        <div class="col-md-2 sidebar no-print">
            <div class="d-flex flex-column h-100">
                <div>
                    <h4 class="text-center py-3">برنامج المحاسبة</h4>
                    <hr>
                    <a href="#" class="nav-link active" data-page="dashboard">
                        <i class="bi bi-speedometer2 me-2"></i> لوحة التحكم
                    </a>
                    <a href="#" class="nav-link" data-page="products">
                        <i class="bi bi-box-seam me-2"></i> إدارة المنتجات
                    </a>
                    <a href="#" class="nav-link" data-page="customers">
                        <i class="bi bi-people me-2"></i> إدارة العملاء
                    </a>
                    <a href="#" class="nav-link" data-page="invoices">
                        <i class="bi bi-receipt me-2"></i> الفواتير
                    </a>
                    <a href="#" class="nav-link" data-page="reports">
                        <i class="bi bi-bar-chart me-2"></i> التقارير
                    </a>
                    <a href="#" class="nav-link" data-page="settings">
                        <i class="bi bi-gear me-2"></i> الإعدادات
                    </a>
                </div>
                <div class="mt-auto">
                    <div class="social-links text-center py-3">
                        <a href="#" id="whatsapp-link" class="text-decoration-none me-3" style="display: none;">
                            <i class="bi bi-whatsapp text-success fs-4"></i>
                        </a>
                        <a href="#" id="instagram-link" class="text-decoration-none" style="display: none;">
                            <i class="bi bi-instagram text-danger fs-4"></i>
                        </a>
                    </div>
                    <hr>
                    <a href="#" class="nav-link" id="logout-btn">
                        <i class="bi bi-box-arrow-right me-2"></i> تسجيل الخروج
                    </a>
                </div>
            </div>
        </div>
        <div class="col-md-10 main-content">
            <div id="page-content">
                <!-- سيتم تحميل المحتوى هنا -->
            </div>
        </div>
    `;

    // إضافة مستمعات الأحداث للقائمة
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            loadPage(link.dataset.page);
        });
    });

    // تسجيل الخروج
    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        userManager.logout();
        dashboard.style.display = 'none';
        authSection.style.display = 'block';
        // إعادة تعيين الخلفية
        document.body.style.backgroundImage = 'none';
    });

    // تحميل الصفحة الافتراضية
    loadPage('dashboard');
    
    // تحديث روابط وسائل التواصل الاجتماعي
    updateSocialLinks();
}

// تحديث روابط وسائل التواصل الاجتماعي
function updateSocialLinks() {
    const settings = userManager.getSettings();
    
    const whatsappLink = document.getElementById('whatsapp-link');
    const instagramLink = document.getElementById('instagram-link');
    
    if (whatsappLink && settings.whatsapp) {
        whatsappLink.href = settings.whatsapp;
        whatsappLink.style.display = 'inline';
    }
    
    if (instagramLink && settings.instagram) {
        instagramLink.href = settings.instagram;
        instagramLink.style.display = 'inline';
    }
}

// تحميل الصفحة المطلوبة
function loadPage(page) {
    const content = document.getElementById('page-content');
    
    switch(page) {
        case 'dashboard':
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>لوحة التحكم</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-currency-dollar icon-lg text-primary"></i>
                            <div class="stat-number" id="total-income">0</div>
                            <div class="stat-label">إجمالي الدخل</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-box-seam icon-lg text-success"></i>
                            <div class="stat-number" id="total-products">0</div>
                            <div class="stat-label">عدد المنتجات</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-people icon-lg text-warning"></i>
                            <div class="stat-number" id="total-customers">0</div>
                            <div class="stat-label">عدد العملاء</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="neumorphic-card stat-card">
                            <i class="bi bi-receipt icon-lg text-danger"></i>
                            <div class="stat-number" id="total-invoices">0</div>
                            <div class="stat-label">عدد الفواتير</div>
                        </div>
                    </div>
                </div>
                <div class="row mt-4">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>آخر العمليات</h5>
                                <div id="recent-activities">
                                    <p class="text-center py-5">لا توجد عمليات حديثة</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            updateDashboardStats();
            break;
            
        case 'products':
            // تحميل مكتبة المنتجات
            if (typeof loadProductsPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>إدارة المنتجات</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>قائمة المنتجات</h5>
                                        <button class="btn btn-primary" id="add-product-btn">
                                            <i class="bi bi-plus-circle"></i> إضافة منتج
                                        </button>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>الاسم</th>
                                                    <th>السعر</th>
                                                    <th>الكمية</th>
                                                    <th>الإجراءات</th>
                                                </tr>
                                            </thead>
                                            <tbody id="products-table-body">
                                                <tr>
                                                    <td colspan="4" class="text-center">جارٍ التحميل...</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadProductsPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة المنتجات...</p>';
            }
            break;
            
        case 'customers':
            // تحميل مكتبة العملاء
            if (typeof loadCustomersPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>إدارة العملاء</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>قائمة العملاء</h5>
                                        <button class="btn btn-primary" id="add-customer-btn">
                                            <i class="bi bi-plus-circle"></i> إضافة عميل
                                        </button>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>الاسم</th>
                                                    <th>رقم الهاتف</th>
                                                    <th>النقاط</th>
                                                    <th>الإجراءات</th>
                                                </tr>
                                            </thead>
                                            <tbody id="customers-table-body">
                                                <tr>
                                                    <td colspan="4" class="text-center">جارٍ التحميل...</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadCustomersPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة العملاء...</p>';
            }
            break;
            
        case 'invoices':
            // تحميل مكتبة الفواتير
            if (typeof loadInvoicesPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>الفواتير</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>قائمة الفواتير</h5>
                                        <button class="btn btn-primary" id="add-invoice-btn">
                                            <i class="bi bi-plus-circle"></i> إنشاء فاتورة
                                        </button>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>رقم الفاتورة</th>
                                                    <th>العميل</th>
                                                    <th>التاريخ</th>
                                                    <th>الإجمالي</th>
                                                    <th>الإجراءات</th>
                                                </tr>
                                            </thead>
                                            <tbody id="invoices-table-body">
                                                <tr>
                                                    <td colspan="5" class="text-center">جارٍ التحميل...</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadInvoicesPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة الفواتير...</p>';
            }
            break;
            
        case 'reports':
            // تحميل مكتبة التقارير
            if (typeof loadReportsPage === 'function') {
                content.innerHTML = `
                    <div class="row">
                        <div class="col-md-12">
                            <h2>التقارير والإحصائيات</h2>
                            <hr>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <h5>تقارير المبيعات</h5>
                                        <div>
                                            <button class="btn btn-success me-2" id="export-data-btn">
                                                <i class="bi bi-box-arrow-down"></i> تصدير البيانات
                                            </button>
                                            <button class="btn btn-primary" id="import-data-btn">
                                                <i class="bi bi-box-arrow-up"></i> استيراد البيانات
                                            </button>
                                        </div>
                                    </div>
                                    <div class="chart-container">
                                        <canvas id="sales-chart"></canvas>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-4">
                        <div class="col-md-4">
                            <div class="neumorphic-card stat-card">
                                <h5>المبيعات اليومية</h5>
                                <div id="daily-sales">
                                    <p class="text-center py-3">جارٍ التحميل...</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="neumorphic-card stat-card">
                                <h5>المبيعات الأسبوعية</h5>
                                <div id="weekly-sales">
                                    <p class="text-center py-3">جارٍ التحميل...</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="neumorphic-card stat-card">
                                <h5>المبيعات الشهرية</h5>
                                <div id="monthly-sales">
                                    <p class="text-center py-3">جارٍ التحميل...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-4">
                        <div class="col-md-6">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <h5>أكثر المنتجات مبيعاً</h5>
                                    <div id="top-products">
                                        <p class="text-center py-3">جارٍ التحميل...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <h5>تحليل الأرباح</h5>
                                    <div id="profit-analysis">
                                        <p class="text-center py-3">جارٍ التحميل...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-4">
                        <div class="col-md-12">
                            <div class="neumorphic-card">
                                <div class="card-body">
                                    <h5>إحصائيات العملاء</h5>
                                    <div id="customer-stats">
                                        <p class="text-center py-3">جارٍ التحميل...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                setTimeout(loadReportsPage, 100);
            } else {
                content.innerHTML = '<p>جارٍ تحميل مكتبة التقارير...</p>';
            }
            break;
            
        case 'settings':
            const settings = userManager.getSettings();
            content.innerHTML = `
                <div class="row">
                    <div class="col-md-12">
                        <h2>الإعدادات</h2>
                        <hr>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>معلومات المؤسسة</h5>
                                <div class="mb-3">
                                    <label for="company-name" class="form-label">اسم المؤسسة</label>
                                    <input type="text" class="form-control neumorphic-input" id="company-name" value="${settings.companyName}">
                                </div>
                                <div class="mb-3">
                                    <label for="company-logo" class="form-label">شعار المؤسسة</label>
                                    <input type="file" class="form-control" id="company-logo" accept="image/*">
                                    ${settings.logo ? `<img src="${settings.logo}" class="img-fluid mt-2" style="max-height: 100px;">` : ''}
                                </div>
                                <div class="mb-3">
                                    <label for="company-background" class="form-label">الخلفية</label>
                                    <input type="file" class="form-control" id="company-background" accept="image/*">
                                    ${settings.background ? `<img src="${settings.background}" class="img-fluid mt-2" style="max-height: 100px;">` : ''}
                                </div>
                                <button class="btn btn-primary" id="save-settings">حفظ الإعدادات</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row mt-4">
                    <div class="col-md-12">
                        <div class="neumorphic-card">
                            <div class="card-body">
                                <h5>وسائل التواصل الاجتماعي</h5>
                                <div class="mb-3">
                                    <label for="whatsapp" class="form-label">رابط واتساب</label>
                                    <input type="text" class="form-control neumorphic-input" id="whatsapp" value="${settings.whatsapp}">
                                </div>
                                <div class="mb-3">
                                    <label for="instagram" class="form-label">رابط إنستغرام</label>
                                    <input type="text" class="form-control neumorphic-input" id="instagram" value="${settings.instagram}">
                                </div>
                                <button class="btn btn-primary" id="save-social">حفظ الروابط</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // إضافة مستمعات الأحداث لحفظ الإعدادات
            document.getElementById('save-settings').addEventListener('click', saveSettings);
            document.getElementById('save-social').addEventListener('click', saveSocialLinks);
            break;
            
        default:
            content.innerHTML = '<h2>الصفحة غير موجودة</h2>';
    }
}

// حفظ الإعدادات
function saveSettings() {
    const companyName = document.getElementById('company-name').value;
    const logoFile = document.getElementById('company-logo').files[0];
    const backgroundFile = document.getElementById('company-background').files[0];
    
    const settings = {
        companyName: companyName
    };
    
    // معالجة شعار المؤسسة
    if (logoFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            settings.logo = e.target.result;
            userManager.saveSettings(settings);
            applySettings();
            alert('تم حفظ الإعدادات بنجاح');
        };
        reader.readAsDataURL(logoFile);
    } 
    // معالجة الخلفية
    else if (backgroundFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            settings.background = e.target.result;
            userManager.saveSettings(settings);
            applySettings();
            alert('تم حفظ الإعدادات بنجاح');
        };
        reader.readAsDataURL(backgroundFile);
    } 
    // حفظ باقي الإعدادات
    else {
        userManager.saveSettings(settings);
        applySettings();
        alert('تم حفظ الإعدادات بنجاح');
    }
}

// حفظ روابط وسائل التواصل الاجتماعي
function saveSocialLinks() {
    const whatsapp = document.getElementById('whatsapp').value;
    const instagram = document.getElementById('instagram').value;
    
    const settings = {
        whatsapp: whatsapp,
        instagram: instagram,
    };
    
    userManager.saveSettings(settings);
    updateSocialLinks();
    alert('تم حفظ الروابط بنجاح');
}

// تحديث إحصائيات لوحة التحكم
function updateDashboardStats() {
    // الحصول على البيانات من localStorage
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    const invoices = JSON.parse(localStorage.getItem('invoices')) || [];
    
    // حساب الإجماليات
    const totalIncome = invoices.reduce((sum, invoice) => sum + invoice.total, 0);
    const totalProducts = products.length;
    const totalCustomers = customers.length;
    const totalInvoices = invoices.length;
    
    // تحديث العناصر في الصفحة
    document.getElementById('total-income').textContent = totalIncome.toFixed(2);
    document.getElementById('total-products').textContent = totalProducts;
    document.getElementById('total-customers').textContent = totalCustomers;
    document.getElementById('total-invoices').textContent = totalInvoices;
}

// التحقق من تسجيل الدخول عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    if (userManager.isLoggedIn()) {
        showDashboard();
    }
});

// إنشاء حساب افتراضي للمسؤول إذا لم يكن هناك مستخدمين
document.addEventListener('DOMContentLoaded', () => {
    if (userManager.users.length === 0) {
        try {
            userManager.register('admin', 'admin123');
            // تحديث المستخدم ليكون مسؤولاً
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const adminUser = users.find(user => user.username === 'admin');
            if (adminUser) {
                adminUser.role = 'admin';
                localStorage.setItem('users', JSON.stringify(users));
            }
        } catch (e) {
            // تجاهل الخطأ إذا كان الحساب موجوداً بالفعل
        }
    }
});

// تحميل المكتبات الإضافية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // إنشاء عنصر script لتحميل مكتبة المنتجات
    const productsScript = document.createElement('script');
    productsScript.src = 'js/products.js';
    productsScript.onload = function() {
        console.log('مكتبة المنتجات تم تحميلها');
    };
    document.head.appendChild(productsScript);
    
    // إنشاء عنصر script لتحميل مكتبة العملاء
    const customersScript = document.createElement('script');
    customersScript.src = 'js/customers.js';
    customersScript.onload = function() {
        console.log('مكتبة العملاء تم تحميلها');
    };
    document.head.appendChild(customersScript);
    
    // إنشاء عنصر script لتحميل مكتبة الفواتير
    const invoicesScript = document.createElement('script');
    invoicesScript.src = 'js/invoices.js';
    invoicesScript.onload = function() {
        console.log('مكتبة الفواتير تم تحميلها');
    };
    document.head.appendChild(invoicesScript);
    
    // إنشاء عنصر script لتحميل مكتبة التقارير
    const reportsScript = document.createElement('script');
    reportsScript.src = 'js/reports.js';
    reportsScript.onload = function() {
        console.log('مكتبة التقارير تم تحميلها');
    };
    document.head.appendChild(reportsScript);
    
    // إنشاء عنصر script لتحميل Chart.js
    const chartScript = document.createElement('script');
    chartScript.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    chartScript.onload = function() {
        console.log('Chart.js تم تحميلها');
    };
    document.head.appendChild(chartScript);
});