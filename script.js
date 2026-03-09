// Define all valid roll numbers
// Range: 127-189 (excluding 146) + 302, 304
const allRollNumbers = [];

// Add roll numbers from 127 to 189, excluding 146
for (let i = 127; i <= 189; i++) {
    if (i !== 146) {
        allRollNumbers.push(i);
    }
}

// Add additional roll numbers
allRollNumbers.push(302, 304);

// Sort the array
allRollNumbers.sort((a, b) => a - b);

// Track attendance
let presentStudents = new Set();

// DOM Elements
const rollInput = document.getElementById('rollInput');
const presentList = document.getElementById('presentList');
const absentList = document.getElementById('absentList');
const presentCount = document.getElementById('presentCount');
const absentCount = document.getElementById('absentCount');
const totalCount = document.getElementById('totalCount');
const resetBtn = document.getElementById('resetBtn');
const exportBtn = document.getElementById('exportBtn');
const notification = document.getElementById('notification');

// Initialize the page
function init() {
    updateDisplay();
    rollInput.focus();
}

// Show notification
function showNotification(message, type = 'info') {
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 2000);
}

// Update the display
function updateDisplay() {
    // Clear lists
    presentList.innerHTML = '';
    absentList.innerHTML = '';
    
    // Get absent students (all students not in present set)
    const absentStudents = allRollNumbers.filter(roll => !presentStudents.has(roll));
    
    // Display present students
    const sortedPresent = Array.from(presentStudents).sort((a, b) => a - b);
    sortedPresent.forEach(roll => {
        const div = createStudentElement(roll, true);
        presentList.appendChild(div);
    });
    
    // Display absent students
    absentStudents.forEach(roll => {
        const div = createStudentElement(roll, false);
        absentList.appendChild(div);
    });
    
    // Update counts
    presentCount.textContent = presentStudents.size;
    absentCount.textContent = absentStudents.length;
    totalCount.textContent = allRollNumbers.length;
}

// Create student element
function createStudentElement(roll, isPresent) {
    const div = document.createElement('div');
    div.className = `student-item ${isPresent ? 'student-present' : 'student-absent'}`;
    div.textContent = roll;
    div.title = isPresent ? 'Click to mark as Absent' : 'Click to mark as Present';
    
    div.addEventListener('click', () => {
        toggleAttendance(roll);
    });
    
    return div;
}

// Toggle attendance status
function toggleAttendance(roll) {
    if (presentStudents.has(roll)) {
        presentStudents.delete(roll);
        showNotification(`Roll ${roll} marked as Absent`, 'error');
    } else {
        presentStudents.add(roll);
        showNotification(`Roll ${roll} marked as Present`, 'success');
    }
    updateDisplay();
}

// Handle roll number input
rollInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const roll = parseInt(rollInput.value);
        
        if (isNaN(roll)) {
            showNotification('Please enter a valid roll number', 'error');
            return;
        }
        
        if (!allRollNumbers.includes(roll)) {
            showNotification(`Roll ${roll} is not in the class list`, 'error');
            rollInput.value = '';
            return;
        }
        
        if (presentStudents.has(roll)) {
            showNotification(`Roll ${roll} is already marked Present`, 'info');
        } else {
            presentStudents.add(roll);
            showNotification(`Roll ${roll} marked as Present`, 'success');
            updateDisplay();
        }
        
        rollInput.value = '';
    }
});

// Reset all attendance
resetBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all attendance?')) {
        presentStudents.clear();
        updateDisplay();
        showNotification('Attendance reset successfully', 'info');
        rollInput.focus();
    }
});

// Export attendance report
exportBtn.addEventListener('click', () => {
    const date = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    
    const sortedPresent = Array.from(presentStudents).sort((a, b) => a - b);
    const absentStudents = allRollNumbers.filter(roll => !presentStudents.has(roll));
    
    let report = `ATTENDANCE REPORT\n`;
    report += `Date: ${date}\n`;
    report += `================================\n\n`;
    report += `SUMMARY\n`;
    report += `-------\n`;
    report += `Total Students: ${allRollNumbers.length}\n`;
    report += `Present: ${presentStudents.size}\n`;
    report += `Absent: ${absentStudents.length}\n`;
    report += `Attendance %: ${((presentStudents.size / allRollNumbers.length) * 100).toFixed(1)}%\n\n`;
    report += `PRESENT STUDENTS (${sortedPresent.length})\n`;
    report += `------------------\n`;
    report += sortedPresent.join(', ') || 'None';
    report += `\n\nABSENT STUDENTS (${absentStudents.length})\n`;
    report += `-----------------\n`;
    report += absentStudents.join(', ') || 'None';
    
    // Create and download file
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${date.replace(/\//g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Report exported successfully', 'success');
});

// Initialize on page load
init();
