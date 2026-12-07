const display = document.querySelector('#display');

let current = '0';
let storedValue = null;
let pendingOperator = null;
let replaceCurrent = false;

function render() {
    display.textContent = current.replace('.', ',');
}

function enterNumber(number) {
    if (replaceCurrent || current === '0' || current === 'Chyba') {
        current = number;
        replaceCurrent = false;
    } else if (current.replace('-', '').replace('.', '').length < 12) {
        current += number;
    }
    render();
}

function calculate(left, right, operator) {
    if (operator === '+') return left + right;
    if (operator === '−') return left - right;
    if (operator === '×') return left * right;
    if (operator === '÷') return right === 0 ? null : left / right;
    return right;
}

function formatResult(value) {
    if (!Number.isFinite(value)) return null;
    return String(Number(value.toPrecision(11)));
}

function chooseOperator(operator) {
    const value = Number(current);
    if (pendingOperator && !replaceCurrent) {
        const result = formatResult(calculate(storedValue, value, pendingOperator));
        if (result === null) {
            showError();
            return;
        }
        current = result;
    }
    storedValue = Number(current);
    pendingOperator = operator;
    replaceCurrent = true;
    render();
}

function showError() {
    current = 'Chyba';
    storedValue = null;
    pendingOperator = null;
    replaceCurrent = true;
    render();
}

function clear() {
    current = '0';
    storedValue = null;
    pendingOperator = null;
    replaceCurrent = false;
    render();
}

document.querySelector('.keys').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.number !== undefined) {
        enterNumber(button.dataset.number);
    } else if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    } else if (button.dataset.action === 'clear') {
        clear();
    } else if (button.dataset.action === 'decimal') {
        if (replaceCurrent || current === 'Chyba') {
            current = '0';
            replaceCurrent = false;
        }
        if (!current.includes('.')) current += '.';
        render();
    } else if (button.dataset.action === 'sign') {
        if (current !== '0' && current !== 'Chyba') current = String(-Number(current));
        render();
    } else if (button.dataset.action === 'sqrt') {
        const value = Number(current);
        if (value < 0) {
            showError();
        } else {
            current = formatResult(Math.sqrt(value));
            render();
        }
    } else if (button.dataset.action === 'equals' && pendingOperator) {
        const result = formatResult(calculate(storedValue, Number(current), pendingOperator));
        if (result === null) {
            showError();
            return;
        }
        current = result;
        storedValue = null;
        pendingOperator = null;
        replaceCurrent = true;
        render();
    }
});
