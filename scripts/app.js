document.addEventListener('DOMContentLoaded', function() {
    // تهيئة التطبيق
    initApp();
    
    // تعيين تاريخ اليوم كقيمة افتراضية
    document.getElementById('date').valueAsDate = new Date();
    
    // إعداد معالج النموذج
    document.getElementById('expense-form').addEventListener('submit', addExpense);
    
    // إعداد معالجات الفلترة
    document.getElementById('filter-category').addEventListener('change', filterExpenses);
    document.getElementById('filter-month').addEventListener('change', filterExpenses);
    
    // إعداد نافذة تعديل الميزانية
    setupBudgetModal();
    
    // ملء خيارات الأشهر للفلترة
    populateMonthFilter();
});

// مصفوفة لتخزين المصروفات
let expenses = [];

// تهيئة التطبيق
function initApp() {
    // تحميل المصروفات من localStorage
    const savedExpenses = localStorage.getItem('expenses');
    if (savedExpenses) {
        expenses = JSON.parse(savedExpenses);
    }
    
    // تحميل الميزانية من localStorage
    const savedBudget = localStorage.getItem('monthlyBudget');
    if (savedBudget) {
        document.getElementById('monthly-budget').textContent = `${formatCurrency(parseFloat(savedBudget))} ${getTranslation('currencyCode')}`;
    }
    
    // عرض المصروفات
    displayExpenses();
    
    // تحديث الملخص
    updateSummary();
    
    // تحديث الرسوم البيانية
    updateCharts();
}

// إعداد نافذة تعديل الميزانية
function setupBudgetModal() {
    const modal = document.getElementById('budget-modal');
    const editBtn = document.getElementById('edit-budget-btn');
    const closeBtn = document.querySelector('.close');
    const cancelBtn = document.getElementById('cancel-budget');
    const saveBtn = document.getElementById('save-budget');
    
    editBtn.addEventListener('click', function() {
        const currentBudget = parseFloat(localStorage.getItem('monthlyBudget') || 500);
        document.getElementById('new-budget').value = currentBudget.toFixed(3);
        modal.style.display = 'block';
    });
    
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    cancelBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    saveBtn.addEventListener('click', function() {
        const newBudget = parseFloat(document.getElementById('new-budget').value);
        if (!isNaN(newBudget) && newBudget > 0) {
            localStorage.setItem('monthlyBudget', newBudget.toString());
            document.getElementById('monthly-budget').textContent = `${formatCurrency(newBudget)} ${getTranslation('currencyCode')}`;
            updateSummary();
            modal.style.display = 'none';
            alert(getTranslation('budgetUpdated'));
        }
    });
    
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// الحصول على ترجمة للنص
function getTranslation(key) {
    if (window.translations && window.translations[currentLanguage] && window.translations[currentLanguage][key]) {
        return window.translations[currentLanguage][key];
    }
    return key; // إرجاع المفتاح نفسه إذا لم توجد ترجمة
}

// تنسيق العملة العمانية (3 منازل عشرية)
function formatCurrency(amount) {
    return amount.toFixed(3);
}

// إضافة مصروف جديد
function addExpense(e) {
    e.preventDefault();
    
    const description = document.getElementById('description').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    
    if (!description || !amount || !category || !date) {
        alert('Please fill all fields');
        return;
    }
    
    const newExpense = {
        id: Date.now(), // استخدام الطابع الزمني كمعرف فريد
        description,
        amount,
        category,
        date
    };
    
    expenses.push(newExpense);
    saveExpenses();
    displayExpenses();
    updateSummary();
    updateCharts();
    
    // إعادة تعيين النموذج
    document.getElementById('expense-form').reset();
    document.getElementById('date').valueAsDate = new Date();
}

// حفظ المصروفات في localStorage
function saveExpenses() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

// عرض المصروفات
function displayExpenses() {
    const expensesContainer = document.getElementById('expenses-container');
    const filterCategory = document.getElementById('filter-category').value;
    const filterMonth = document.getElementById('filter-month').value;
    
    // تصفية المصروفات
    let filteredExpenses = expenses;
    
    if (filterCategory) {
        filteredExpenses = filteredExpenses.filter(expense => expense.category === filterCategory);
    }
    
    if (filterMonth) {
        filteredExpenses = filteredExpenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            const expenseMonth = `${expenseDate.getFullYear()}-${(expenseDate.getMonth() + 1).toString().padStart(2, '0')}`;
            return expenseMonth === filterMonth;
        });
    }
    
    // ترتيب المصروفات من الأحدث إلى الأقدم
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (filteredExpenses.length === 0) {
        expensesContainer.innerHTML = `<p class="no-expenses">${getTranslation('noMatchingExpenses')}</p>`;
        return;
    }
    
    let html = '';
    
    filteredExpenses.forEach(expense => {
        const date = new Date(expense.date);
        const formattedDate = currentLanguage === 'ar' 
            ? date.toLocaleDateString('ar-OM') 
            : date.toLocaleDateString('en-GB');
        
        html += `
            <div class="expense-item category-${expense.category}">
                <div class="expense-details">
                    <div class="expense-description">${expense.description}</div>
                    <div class="expense-category">${getCategoryName(expense.category)}</div>
                    <div class="expense-date">${formattedDate}</div>
                </div>
                <div class="expense-amount">${formatCurrency(expense.amount)} ${getTranslation('currencyCode')}</div>
                <div class="expense-actions">
                    <button class="delete-btn" onclick="deleteExpense(${expense.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    expensesContainer.innerHTML = html;
}

// حذف مصروف
function deleteExpense(id) {
    if (confirm(getTranslation('deleteConfirm'))) {
        expenses = expenses.filter(expense => expense.id !== id);
        saveExpenses();
        displayExpenses();
        updateSummary();
        updateCharts();
    }
}

// الحصول على اسم الفئة باللغة الحالية
function getCategoryName(category) {
    return getTranslation(category);
}

// تحديث ملخص المصروفات
function updateSummary() {
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const budget = parseFloat(localStorage.getItem('monthlyBudget') || 500);
    const remaining = budget - total;
    const currencyCode = getTranslation('currencyCode');
    
    document.getElementById('total-expenses').textContent = `${formatCurrency(total)} ${currencyCode}`;
    document.getElementById('remaining-budget').textContent = `${formatCurrency(remaining)} ${currencyCode}`;
    
    // تغيير لون المتبقي إذا كان سالباً
    const remainingElement = document.getElementById('remaining-budget');
    if (remaining < 0) {
        remainingElement.style.color = '#dc2626';
    } else {
        remainingElement.style.color = '';
    }
}

// ملء خيارات الأشهر للفلترة
function populateMonthFilter() {
    const monthFilter = document.getElementById('filter-month');
    const months = [];
    
    // جمع جميع الأشهر الموجودة في المصروفات
    expenses.forEach(expense => {
        const date = new Date(expense.date);
        const yearMonth = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        
        let monthName;
        if (currentLanguage === 'ar') {
            monthName = date.toLocaleDateString('ar-OM', { year: 'numeric', month: 'long' });
        } else {
            monthName = date.toLocaleDateString('en-GB', { year: 'numeric', month: 'long' });
        }
        
        if (!months.some(m => m.value === yearMonth)) {
            months.push({ value: yearMonth, name: monthName });
        }
    });
    
    // ترتيب الأشهر من الأحدث إلى الأقدم
    months.sort((a, b) => b.value.localeCompare(a.value));
    
    // إضافة الخيارات إلى عنصر SELECT
    months.forEach(month => {
        const option = document.createElement('option');
        option.value = month.value;
        option.textContent = month.name;
        monthFilter.appendChild(option);
    });
}

// تصفية المصروفات
function filterExpenses() {
    displayExpenses();
}

// تحديث الرسوم البيانية
function updateCharts() {
    // تجميع المصروفات حسب الفئة
    const categoryTotals = {};
    expenses.forEach(expense => {
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += expense.amount;
    });
    
    // إعداد البيانات للرسم البياني
    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const colors = ['#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#64748b'];
    
    // إنشاء الرسم البياني
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    // إذا كان هناك رسم بياني موجود، قم بتدميره أولاً
    if (window.expenseChart) {
        window.expenseChart.destroy();
    }
    
    window.expenseChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categories.map(cat => getCategoryName(cat)),
            datasets: [{
                data: amounts,
                backgroundColor: colors,
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    rtl: currentLanguage === 'ar'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${formatCurrency(context.raw)} ${getTranslation('currencyCode')}`;
                        }
                    }
                }
            }
        }
    });
}