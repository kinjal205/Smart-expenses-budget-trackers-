// Global variables
let categoryChart = null;
let monthlyChart = null;
let expenses = [];

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
                    console.log('App initializing...');
                    initializeApp();
});

// Initialize the application
async function initializeApp() {
                    try {
                                        // Set today's date as default
                                        document.getElementById('eDate').value = new Date().toISOString().split('T')[0];

                                        // Load initial data
                                        await loadExpenses();
                                        await loadBudget();
                                        await loadStats();

                                        // Setup event listeners
                                        setupEventListeners();

                                        console.log('App initialized successfully');
                    } catch (error) {
                                        console.error('Error initializing app:', error);
                                        showMessage('Failed to initialize app. Please refresh the page.', 'error');
                    }
}

// Setup all event listeners
function setupEventListeners() {
                    // Expense form submission
                    document.getElementById('expenseForm').addEventListener('submit', handleAddExpense);

                    // Clear all expenses
                    document.getElementById('clearAll').addEventListener('click', handleClearAll);

                    // Budget input change
                    document.getElementById('budgetInput').addEventListener('change', handleBudgetChange);
                    document.getElementById('budgetInput').addEventListener('blur', handleBudgetChange);

                    // AI insights button
                    document.getElementById('analyzeBtn').addEventListener('click', handleGetInsights);

                    // Export CSV button
                    document.getElementById('exportCsv').addEventListener('click', handleExportCSV);
}

// Load expenses from API
async function loadExpenses() {
                    try {
                                        const response = await fetch('/api/expenses');
                                        const data = await response.json();

                                        if (response.ok) {
                                                            expenses = data.expenses || [];
                                                            displayExpenses(expenses);
                                                            updateTotalAmount();
                                        } else {
                                                            throw new Error(data.error || 'Failed to load expenses');
                                        }
                    } catch (error) {
                                        console.error('Error loading expenses:', error);
                                        showMessage('Failed to load expenses', 'error');
                    }
}

// Load budget from API
async function loadBudget() {
                    try {
                                        const response = await fetch('/api/budget');
                                        const data = await response.json();

                                        if (response.ok) {
                                                            document.getElementById('budgetInput').value = data.budget || '';
                                        } else {
                                                            throw new Error(data.error || 'Failed to load budget');
                                        }
                    } catch (error) {
                                        console.error('Error loading budget:', error);
                    }
}

// Load statistics and update charts
async function loadStats() {
                    try {
                                        const response = await fetch('/api/stats');
                                        const data = await response.json();

                                        if (response.ok) {
                                                            updateStatsDisplay(data);
                                                            updateCharts(data);
                                        } else {
                                                            throw new Error(data.error || 'Failed to load stats');
                                        }
                    } catch (error) {
                                        console.error('Error loading stats:', error);
                    }
}

// Display expenses in table
function displayExpenses(expenseList) {
                    const tbody = document.getElementById('expenseBody');

                    if (!expenseList || expenseList.length === 0) {
                                        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No expenses recorded yet</td></tr>';
                                        return;
                    }

                    tbody.innerHTML = expenseList.map(expense => `
        <tr>
            <td>${formatDate(expense.date)}</td>
            <td><span class="category-tag">${expense.category}</span></td>
            <td><strong>₹${expense.amount.toFixed(2)}</strong></td>
            <td>${expense.desc || '-'}</td>
            <td>
                <button class="delete-btn" onclick="deleteExpense(${expense.id})" title="Delete expense">
                    ✕
                </button>
            </td>
        </tr>
    `).join('');
}

// Update total amount display
function updateTotalAmount() {
                    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
                    document.getElementById('totalAmount').textContent = total.toFixed(2);
}

// Update statistics display
function updateStatsDisplay(data) {
                    document.getElementById('monthSpent').textContent = data.month_spent.toFixed(2);
                    document.getElementById('remainingAmt').textContent = data.remaining.toFixed(2);
                    document.getElementById('topCategory').textContent = data.top_category;

                    // Update remaining amount pill color based on budget status
                    const remainingPill = document.getElementById('remainingPill');
                    remainingPill.className = 'pill';

                    if (data.remaining < 0) {
                                        remainingPill.classList.add('status-red');
                    } else if (data.remaining < (document.getElementById('budgetInput').value * 0.2)) {
                                        remainingPill.classList.add('status-yellow');
                    } else {
                                        remainingPill.classList.add('status-green');
                    }
}

// Update charts
function updateCharts(data) {
                    updateCategoryChart(data.category_data);
                    updateMonthlyChart(data.monthly_data);
}

// Update category pie chart
function updateCategoryChart(categoryData) {
                    const ctx = document.getElementById('categoryChart').getContext('2d');

                    if (categoryChart) {
                                        categoryChart.destroy();
                    }

                    if (!categoryData || categoryData.length === 0) {
                                        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
                                        ctx.font = '14px Segoe UI';
                                        ctx.fillStyle = '#6c757d';
                                        ctx.textAlign = 'center';
                                        ctx.fillText('No data available', ctx.canvas.width / 2, ctx.canvas.height / 2);
                                        return;
                    }

                    const colors = [
                                        '#ff4da0', '#ff6b9d', '#ff8fab', '#ffb3c1',
                                        '#ffd1d9', '#e91e63', '#f06292', '#f48fb1'
                    ];

                    categoryChart = new Chart(ctx, {
                                        type: 'doughnut',
                                        data: {
                                                            labels: categoryData.map(item => item.category),
                                                            datasets: [{
                                                                                data: categoryData.map(item => item.amount),
                                                                                backgroundColor: colors.slice(0, categoryData.length),
                                                                                borderWidth: 2,
                                                                                borderColor: '#ffffff'
                                                            }]
                                        },
                                        options: {
                                                            responsive: true,
                                                            maintainAspectRatio: false,
                                                            plugins: {
                                                                                legend: {
                                                                                                    position: 'bottom',
                                                                                                    labels: {
                                                                                                                        padding: 15,
                                                                                                                        font: {
                                                                                                                                            size: 12
                                                                                                                        },
                                                                                                                        generateLabels: function (chart) {
                                                                                                                                            const data = chart.data;
                                                                                                                                            if (data.labels.length && data.datasets.length) {
                                                                                                                                                                return data.labels.map((label, i) => {
                                                                                                                                                                                    const amount = data.datasets[0].data[i];
                                                                                                                                                                                    return {
                                                                                                                                                                                                        text: `${label}: ₹${amount.toFixed(2)}`,
                                                                                                                                                                                                        fillStyle: data.datasets[0].backgroundColor[i],
                                                                                                                                                                                                        index: i
                                                                                                                                                                                    };
                                                                                                                                                                });
                                                                                                                                            }
                                                                                                                                            return [];
                                                                                                                        }
                                                                                                    }
                                                                                },
                                                                                tooltip: {
                                                                                                    callbacks: {
                                                                                                                        label: function (context) {
                                                                                                                                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                                                                                                                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                                                                                                                                            return `${context.label}: ₹${context.parsed.toFixed(2)} (${percentage}%)`;
                                                                                                                        }
                                                                                                    }
                                                                                }
                                                            }
                                        }
                    });
}

// Update monthly trend chart
function updateMonthlyChart(monthlyData) {
                    const ctx = document.getElementById('monthlyChart').getContext('2d');

                    if (monthlyChart) {
                                        monthlyChart.destroy();
                    }

                    if (!monthlyData || monthlyData.length === 0) {
                                        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
                                        ctx.font = '14px Segoe UI';
                                        ctx.fillStyle = '#6c757d';
                                        ctx.textAlign = 'center';
                                        ctx.fillText('No data available', ctx.canvas.width / 2, ctx.canvas.height / 2);
                                        return;
                    }

                    monthlyChart = new Chart(ctx, {
                                        type: 'line',
                                        data: {
                                                            labels: monthlyData.map(item => item.month),
                                                            datasets: [{
                                                                                label: 'Monthly Spending',
                                                                                data: monthlyData.map(item => item.amount),
                                                                                borderColor: '#ff4da0',
                                                                                backgroundColor: 'rgba(255, 77, 160, 0.1)',
                                                                                borderWidth: 3,
                                                                                fill: true,
                                                                                tension: 0.4,
                                                                                pointBackgroundColor: '#ff4da0',
                                                                                pointBorderColor: '#ffffff',
                                                                                pointBorderWidth: 2,
                                                                                pointRadius: 6
                                                            }]
                                        },
                                        options: {
                                                            responsive: true,
                                                            maintainAspectRatio: false,
                                                            plugins: {
                                                                                legend: {
                                                                                                    display: false
                                                                                },
                                                                                tooltip: {
                                                                                                    backgroundColor: 'rgba(33, 37, 41, 0.9)',
                                                                                                    titleColor: '#ffffff',
                                                                                                    bodyColor: '#ffffff',
                                                                                                    borderColor: '#ff4da0',
                                                                                                    borderWidth: 1,
                                                                                                    callbacks: {
                                                                                                                        label: function (context) {
                                                                                                                                            return `Spent: ₹${context.parsed.y.toFixed(2)}`;
                                                                                                                        }
                                                                                                    }
                                                                                }
                                                            },
                                                            scales: {
                                                                                y: {
                                                                                                    beginAtZero: true,
                                                                                                    grid: {
                                                                                                                        color: 'rgba(0, 0, 0, 0.1)'
                                                                                                    },
                                                                                                    ticks: {
                                                                                                                        callback: function (value) {
                                                                                                                                            return '₹' + value.toFixed(0);
                                                                                                                        }
                                                                                                    }
                                                                                },
                                                                                x: {
                                                                                                    grid: {
                                                                                                                        display: false
                                                                                                    }
                                                                                }
                                                            }
                                        }
                    });
}

// Handle add expense form submission
async function handleAddExpense(event) {
                    event.preventDefault();

                    const submitBtn = event.target.querySelector('button[type="submit"]');
                    const originalText = submitBtn.textContent;

                    try {
                                        submitBtn.textContent = 'Adding...';
                                        submitBtn.disabled = true;

                                        const formData = {
                                                            date: document.getElementById('eDate').value,
                                                            category: document.getElementById('eCategory').value,
                                                            amount: parseFloat(document.getElementById('eAmount').value),
                                                            desc: document.getElementById('eDesc').value.trim()
                                        };

                                        const response = await fetch('/api/expenses', {
                                                            method: 'POST',
                                                            headers: {
                                                                                'Content-Type': 'application/json'
                                                            },
                                                            body: JSON.stringify(formData)
                                        });

                                        const data = await response.json();

                                        if (data.success) {
                                                            expenses = data.expenses;
                                                            displayExpenses(expenses);
                                                            updateTotalAmount();
                                                            clearForm();
                                                            await loadStats(); // Refresh stats and charts
                                                            showMessage('Expense added successfully!', 'success');
                                        } else {
                                                            throw new Error(data.error || 'Failed to add expense');
                                        }
                    } catch (error) {
                                        console.error('Error adding expense:', error);
                                        showMessage(error.message, 'error');
                    } finally {
                                        submitBtn.textContent = originalText;
                                        submitBtn.disabled = false;
                    }
}

// Delete expense
async function deleteExpense(id) {
                    if (!confirm('Are you sure you want to delete this expense?')) {
                                        return;
                    }

                    try {
                                        const response = await fetch(`/api/expenses/${id}`, {
                                                            method: 'DELETE'
                                        });

                                        const data = await response.json();

                                        if (data.success) {
                                                            expenses = data.expenses;
                                                            displayExpenses(expenses);
                                                            updateTotalAmount();
                                                            await loadStats(); // Refresh stats and charts
                                                            showMessage('Expense deleted successfully!', 'success');
                                        } else {
                                                            throw new Error(data.error || 'Failed to delete expense');
                                        }
                    } catch (error) {
                                        console.error('Error deleting expense:', error);
                                        showMessage(error.message, 'error');
                    }
}

// Handle clear all expenses
async function handleClearAll() {
                    if (!confirm('Are you sure you want to delete ALL expenses? This action cannot be undone.')) {
                                        return;
                    }

                    try {
                                        const response = await fetch('/api/clear', {
                                                            method: 'POST'
                                        });

                                        const data = await response.json();

                                        if (data.success) {
                                                            expenses = [];
                                                            displayExpenses(expenses);
                                                            updateTotalAmount();
                                                            await loadStats(); // Refresh stats and charts
                                                            showMessage(`Deleted ${data.deleted} expenses successfully!`, 'success');
                                        } else {
                                                            throw new Error(data.error || 'Failed to clear expenses');
                                        }
                    } catch (error) {
                                        console.error('Error clearing expenses:', error);
                                        showMessage(error.message, 'error');
                    }
}

// Handle budget change
async function handleBudgetChange(event) {
                    const budget = event.target.value;

                    if (!budget || budget === '') {
                                        return;
                    }

                    try {
                                        const response = await fetch('/api/budget', {
                                                            method: 'POST',
                                                            headers: {
                                                                                'Content-Type': 'application/json'
                                                            },
                                                            body: JSON.stringify({ budget: parseFloat(budget) })
                                        });

                                        const data = await response.json();

                                        if (data.success) {
                                                            await loadStats(); // Refresh stats to update remaining amount
                                                            showMessage('Budget updated successfully!', 'success');
                                        } else {
                                                            throw new Error(data.error || 'Failed to update budget');
                                        }
                    } catch (error) {
                                        console.error('Error updating budget:', error);
                                        showMessage(error.message, 'error');
                    }
}

// Handle get AI insights
async function handleGetInsights() {
                    const btn = document.getElementById('analyzeBtn');
                    const originalText = btn.textContent;

                    try {
                                        btn.textContent = '🤖 Analyzing...';
                                        btn.disabled = true;

                                        const response = await fetch('/api/insights');
                                        const data = await response.json();

                                        if (response.ok) {
                                                            displayInsights(data.suggestions || []);
                                        } else {
                                                            throw new Error(data.error || 'Failed to get insights');
                                        }
                    } catch (error) {
                                        console.error('Error getting insights:', error);
                                        showMessage('Failed to generate insights', 'error');
                    } finally {
                                        btn.textContent = originalText;
                                        btn.disabled = false;
                    }
}

// Display AI insights
function displayInsights(suggestions) {
                    const insightsArea = document.getElementById('insightsArea');

                    if (!suggestions || suggestions.length === 0) {
                                        insightsArea.innerHTML = '<div class="insight-item">No insights available at the moment.</div>';
                    } else {
                                        insightsArea.innerHTML = suggestions.map(suggestion =>
                                                            `<div class="insight-item">💡 ${suggestion}</div>`
                                        ).join('');
                    }

                    insightsArea.classList.add('show');
}

// Handle CSV export
async function handleExportCSV() {
                    try {
                                        const response = await fetch('/api/export/csv');

                                        if (response.ok) {
                                                            const blob = await response.blob();
                                                            const url = window.URL.createObjectURL(blob);
                                                            const a = document.createElement('a');
                                                            a.href = url;
                                                            a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
                                                            document.body.appendChild(a);
                                                            a.click();
                                                            document.body.removeChild(a);
                                                            window.URL.revokeObjectURL(url);

                                                            showMessage('Expenses exported successfully!', 'success');
                                        } else {
                                                            throw new Error('Failed to export data');
                                        }
                    } catch (error) {
                                        console.error('Error exporting CSV:', error);
                                        showMessage('Failed to export data', 'error');
                    }
}

// Clear form after successful submission
function clearForm() {
                    document.getElementById('eCategory').value = '';
                    document.getElementById('eAmount').value = '';
                    document.getElementById('eDesc').value = '';
                    // Keep the date as today for convenience
}

// Show success/error messages
function showMessage(message, type = 'success') {
                    // Remove existing messages
                    const existingMessages = document.querySelectorAll('.message');
                    existingMessages.forEach(msg => msg.remove());

                    // Create new message
                    const messageDiv = document.createElement('div');
                    messageDiv.className = `message ${type}`;
                    messageDiv.textContent = message;

                    // Insert after the form
                    const form = document.getElementById('expenseForm');
                    form.parentNode.insertBefore(messageDiv, form.nextSibling);

                    // Auto-remove after 5 seconds
                    setTimeout(() => {
                                        if (messageDiv.parentNode) {
                                                            messageDiv.remove();
                                        }
                    }, 5000);
}

// Format date for display
function formatDate(dateString) {
                    const date = new Date(dateString);
                    return date.toLocaleDateString('en-IN', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric'
                    });
}

// Utility functions
function debounce(func, wait) {
                    let timeout;
                    return function executedFunction(...args) {
                                        const later = () => {
                                                            clearTimeout(timeout);
                                                            func(...args);
                                        };
                                        clearTimeout(timeout);
                                        timeout = setTimeout(later, wait);
                    };
}

// Error handling for fetch requests
function handleFetchError(response) {
                    if (!response.ok) {
                                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    return response;
}
