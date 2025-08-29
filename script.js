// Get DOM elements
const form = document.getElementById('transaction-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const transactionList = document.getElementById('transaction-list');
const balanceEl = document.getElementById('balance');
const incomeTotal = document.getElementById('income-total');
const expenseTotal = document.getElementById('expense-total');
const savingsTotal = document.getElementById('savings-total');
const monthSelect = document.getElementById('month-select');
const monthIncome = document.getElementById('month-income');
const monthExpense = document.getElementById('month-expense');
const monthSavings = document.getElementById('month-savings');

// Initialize transactions array from localStorage or empty array
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Function to get month key (YYYY-MM)
function getMonthKey(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Function to format month for display
function formatMonth(monthKey) {
    const [year, month] = monthKey.split('-');
    const months = [
        'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
        'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];
    return `${months[parseInt(month) - 1]} ${parseInt(year) + 543}`;
}

// Update month selector options
function updateMonthOptions() {
    const months = new Set(transactions.map(t => getMonthKey(t.date)));
    const sortedMonths = Array.from(months).sort().reverse();
    
    monthSelect.innerHTML = '<option value="all">ทั้งหมด</option>';
    sortedMonths.forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        option.textContent = formatMonth(month);
        monthSelect.appendChild(option);
    });
}

// Filter transactions by month
function filterTransactionsByMonth(monthKey) {
    if (monthKey === 'all') {
        return transactions;
    }
    return transactions.filter(t => getMonthKey(t.date) === monthKey);
}

// Calculate monthly totals
function calculateMonthlyTotals(monthKey) {
    const monthlyTransactions = filterTransactionsByMonth(monthKey);
    let income = 0, expense = 0, savings = 0;

    monthlyTransactions.forEach(transaction => {
        const amount = parseFloat(transaction.amount);
        switch(transaction.type) {
            case 'income':
                income += amount;
                break;
            case 'expense':
                expense += amount;
                break;
            case 'savings':
                savings += amount;
                break;
        }
    });

    monthIncome.textContent = `฿${income.toFixed(2)}`;
    monthExpense.textContent = `฿${expense.toFixed(2)}`;
    monthSavings.textContent = `฿${savings.toFixed(2)}`;
    
    return { income, expense, savings };
}

// Update the UI with transactions
function updateUI() {
    // Get selected month
    const selectedMonth = monthSelect.value;
    
    // Clear transaction list
    transactionList.innerHTML = '';
    
    // Calculate totals
    let balance = 0;
    let income = 0;
    let expense = 0;
    let savings = 0;

    // Get filtered transactions
    const filteredTransactions = filterTransactionsByMonth(selectedMonth);

    filteredTransactions.forEach((transaction, index) => {
        // Create list item
        const li = document.createElement('li');
        li.className = `transaction-item ${transaction.type}`;

        const amount = parseFloat(transaction.amount);
        let sign;

        // Update totals
        switch(transaction.type) {
            case 'income':
                sign = '+';
                income += amount;
                balance += amount;
                break;
            case 'expense':
                sign = '-';
                expense += amount;
                balance -= amount;
                break;
            case 'savings':
                sign = '→';
                savings += amount;
                balance -= amount;
                break;
        }

        // Format date
        const date = new Date(transaction.date);
        const formattedDate = date.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        li.innerHTML = `
            <div class="transaction-info">
                <span class="transaction-date">${formattedDate}</span>
                <span class="description">${transaction.description}</span>
            </div>
            <div class="transaction-actions">
                <span class="amount ${transaction.type}">${sign}฿${amount.toFixed(2)}</span>
                <button class="delete-btn" onclick="deleteTransaction('${transaction.date}')">ลบ</button>
            </div>
        `;

        transactionList.appendChild(li);
    });

    // Update balance and totals
    balanceEl.textContent = `฿${balance.toFixed(2)}`;
    incomeTotal.textContent = `฿${income.toFixed(2)}`;
    expenseTotal.textContent = `฿${expense.toFixed(2)}`;
    savingsTotal.textContent = `฿${savings.toFixed(2)}`;

    // Calculate monthly totals
    calculateMonthlyTotals(selectedMonth);

    // Save to localStorage
    localStorage.setItem('transactions', JSON.stringify(transactions));

    // Update month options
    updateMonthOptions();
}

// Add new transaction
function addTransaction(e) {
    e.preventDefault();

    const transaction = {
        description: descriptionInput.value,
        amount: parseFloat(amountInput.value),
        type: typeInput.value,
        date: new Date().toISOString()
    };

    transactions.push(transaction);
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort by date
    updateUI();

    // Reset form
    descriptionInput.value = '';
    amountInput.value = '';
    typeInput.value = 'income';
}

// Delete transaction
function deleteTransaction(transactionDate) {
    if (confirm('ต้องการลบรายการนี้ใช่หรือไม่?')) {
        const index = transactions.findIndex(t => t.date === transactionDate);
        if (index !== -1) {
            transactions.splice(index, 1);
            updateUI();
        }
    }
}

// Event listeners
form.addEventListener('submit', addTransaction);
monthSelect.addEventListener('change', updateUI);

// Initial setup
updateMonthOptions();
updateUI();
