let display = document.getElementById('display');
let currentInput = '';
let operator = null;
let firstOperand = null;

function updateDisplay(value) {
    display.value = value;
}

function clearAll() {
    currentInput = '';
    operator = null;
    firstOperand = null;
    updateDisplay('');
}

function appendNumber(number) {
    currentInput += number;
    updateDisplay(currentInput);
}

function chooseOperation(op) {
    if (currentInput === '') return;
    if (firstOperand === null) {
        firstOperand = parseFloat(currentInput);
    } else if (operator) {
        calculate();
        firstOperand = parseFloat(display.value);
    }
    operator = op;
    currentInput = '';
}

// Map displayed operators to API operators
const operatorMap = {
    '+': '+',
    '-': '-',
    '×': '*',
    '÷': '/'
};

async function calculate() {
    if (operator === null || currentInput === '') return;
    const a = firstOperand;
    const b = parseFloat(currentInput);
    const op = operatorMap[operator] || operator;
    try {
        const response = await fetch('/api/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ a, op, b })
        });
        const data = await response.json();
        if (typeof data.result === 'number' && !Number.isInteger(data.result)) {
            updateDisplay(data.result.toFixed(4));
        } else {
            updateDisplay(data.result);
        }
        firstOperand = data.result;
        currentInput = '';
        operator = null;
    } catch (error) {
        updateDisplay('Error');
    }
}

// Event delegation for buttons
document.querySelector('.buttons').addEventListener('click', function(e) {
    const target = e.target;
    if (target.classList.contains('num')) {
        appendNumber(target.value);
    } else if (target.classList.contains('op')) {
        chooseOperation(target.value);
    } else if (target.classList.contains('clear')) {
        clearAll();
    } else if (target.classList.contains('equals')) {
        calculate();
    }
});