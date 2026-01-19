// Global variables
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let editingId = null;

// DOM elements
const incomeDesc = document.getElementById('income-description');
const incomeAmount = document.getElementById('income-amount');
const expenseDesc = document.getElementById('expense-description');
const expenseCategory = document.getElementById('expense-category');
const expenseAmount = document.getElementById('expense-amount');
const transactionHistory = document.getElementById('transaction-history');
const totalIncomeElement = document.getElementById('total-income');
const totalExpensesElement = document.getElementById('total-expenses');
const balanceElement = document.getElementById('balance');
const filterCategory = document.getElementById('filter-category');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadTransactions();
    updateSummary();
    
    // Add filter event listener
    filterCategory.addEventListener('change', filterTransactions);
    
    // Focus on first input
    incomeDesc.focus();
});

// Add income function
function addIncome() {
    const description = incomeDesc.value.trim();
    const amount = parseFloat(incomeAmount.value);
    
    if (!description || !amount || amount <= 0) {
        showNotification('Please enter valid income details!', 'error');
        return;
    }
    
    const transaction = {
        id: editingId || Date.now(),
        description: description,
        category: 'Income',
        amount: amount,
        type: 'income',
        date: new Date().toLocaleDateString()
    };
    
    if (editingId) {
        updateTransaction(transaction);
        editingId = null;
    } else {
        transactions.push(transaction);
    }
    
    saveTransactions();
    loadTransactions();
    updateSummary();
    clearIncomeForm();
    showNotification('Income added successfully!', 'success');
}

// Add expense function
function addExpense() {
    const description = expenseDesc.value.trim();
    const category = expenseCategory.value;
    const amount = parseFloat(expenseAmount.value);
    
    if (!description || !amount || amount <= 0) {
        showNotification('Please enter valid expense details!', 'error');
        return;
    }
    
    const transaction = {
        id: editingId || Date.now(),
        description: description,
        category: category,
        amount: amount,
        type: 'expense',
        date: new Date().toLocaleDateString()
    };
    
    if (editingId) {
        updateTransaction(transaction);
        editingId = null;
    } else {
        transactions.push(transaction);
    }
    
    saveTransactions();
    loadTransactions();
    updateSummary();
    clearExpenseForm();
    showNotification('Expense added successfully!', 'success');
}

// Update existing transaction
function updateTransaction(updatedTransaction) {
    const index = transactions.findIndex(t => t.id === editingId);
    if (index !== -1) {
        transactions[index] = updatedTransaction;
    }
}

// Load and display transactions
function loadTransactions() {
    transactionHistory.innerHTML = '';
    
    const filteredTransactions = getFilteredTransactions();
    
    filteredTransactions.forEach(transaction => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${transaction.description}</td>
            <td>${transaction.category}</td>
            <td class="${transaction.type === 'income' ? 'positive' : ''}">
                ${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}
            </td>
            <td><span class="transaction-type ${transaction.type}">${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</span></td>
            <td>${transaction.date}</td>
            <td>
                <button class="edit-btn" onclick="editTransaction(${transaction.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        
        transactionHistory.appendChild(row);
    });
}

// Get filtered transactions
function getFilteredTransactions() {
    const filter = filterCategory.value;
    if (filter === 'All') {
        return transactions;
    } else if (filter === 'Income') {
        return transactions.filter(t => t.type === 'income');
    } else {
        return transactions.filter(t => t.category === filter);
    }
}

// Filter transactions
function filterTransactions() {
    loadTransactions();
}

// Edit transaction
function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    editingId = id;
    
    if (transaction.type === 'income') {
        incomeDesc.value = transaction.description;
        incomeAmount.value = transaction.amount;
        incomeDesc.focus();
    } else {
        expenseDesc.value = transaction.description;
        expenseCategory.value = transaction.category;
        expenseAmount.value = transaction.amount;
        expenseDesc.focus();
    }
    
    showNotification('Transaction loaded for editing. Make changes and click Add button.', 'info');
}

// Delete transaction
function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions();
        loadTransactions();
        updateSummary();
        showNotification('Transaction deleted successfully!', 'success');
    }
}

// Update summary
function updateSummary() {
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpenses;
    
    totalIncomeElement.textContent = totalIncome.toFixed(2);
    totalExpensesElement.textContent = totalExpenses.toFixed(2);
    balanceElement.textContent = balance.toFixed(2);
    
    // Update balance color
    balanceElement.className = balance >= 0 ? 'positive' : 'negative';
}

// Save to localStorage
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Clear all data
function clearAll() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        transactions = [];
        saveTransactions();
        loadTransactions();
        updateSummary();
        clearIncomeForm();
        clearExpenseForm();
        showNotification('All data cleared successfully!', 'success');
    }
}

// Clear forms
function clearIncomeForm() {
    incomeDesc.value = '';
    incomeAmount.value = '';
}

function clearExpenseForm() {
    expenseDesc.value = '';
    expenseAmount.value = '';
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = type === 'error' ? 'notification-error' : 
                            type === 'info' ? 'notification-info' : '';
    notification.classList.remove('hidden');
    
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

// Additional CSS for notification types
const style = document.createElement('style');
style.textContent = `
    .notification-error {
        background-color: #dc3545 !important;
    }
    .notification-info {
        background-color: #17a2b8 !important;
    }
    .transaction-type {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: bold;
        text-transform: uppercase;
    }
    .transaction-type.income {
        background-color: #d4edda;
        color: #155724;
    }
    .transaction-type.expense {
        background-color: #f8d7da;
        color: #721c24;
    }
`;
document.head.appendChild(style);

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl + Enter to add income/expense
    if (e.ctrlKey && e.key === 'Enter') {
        if (document.activeElement === incomeDesc || document.activeElement === incomeAmount) {
            addIncome();
        } else if (document.activeElement === expenseDesc || document.activeElement === expenseAmount) {
            addExpense();
        }
    }
    
    // Escape to cancel editing
    if (e.key === 'Escape' && editingId) {
        editingId = null;
        clearIncomeForm();
        clearExpenseForm();
        showNotification('Editing cancelled.', 'info');
    }
});
