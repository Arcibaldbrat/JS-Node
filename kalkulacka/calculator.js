const display = document.querySelector('#display');

let current = '0';
let storedValue = null;
let pendingOperator = null;
let replaceCurrent = false;
let displayOverride = null;
let fractionNumerator = null;

function render() {
    if (fractionNumerator !== null) {
        display.textContent = `${fractionNumerator}/${current.replace('.', ',')}`;
    } else {
        display.textContent = (displayOverride ?? current).replace('.', ',');
    }
}

function enterNumber(number) {
    displayOverride = null;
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
    if (operator === '-') return left - right;
    if (operator === '*') return left * right;
    if (operator === '/') return right === 0 ? null : left / right;
    if (operator === '^') return left ** right;
    return right;
}

function formatResult(value) {
    if (!Number.isFinite(value)) return null;
    return String(Number(value.toPrecision(11)));
}

function chooseOperator(operator) {
    displayOverride = null;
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
    displayOverride = null;
    fractionNumerator = null;
    render();
}

function clear() {
    current = '0';
    storedValue = null;
    pendingOperator = null;
    replaceCurrent = false;
    displayOverride = null;
    fractionNumerator = null;
    render();
}

function clearEntry() {
    current = '0';
    replaceCurrent = false;
    displayOverride = null;
    fractionNumerator = null;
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
    } else if (button.dataset.action === 'clear-entry') {
        clearEntry();
    } else if (button.dataset.action === 'backspace') {
        displayOverride = null;
        fractionNumerator = null;
        if (replaceCurrent || current === 'Chyba') {
            current = '0';
            replaceCurrent = false;
        } else {
            current = current.length > 1 ? current.slice(0, -1) : '0';
            if (current === '-') current = '0';
        }
        render();
    } else if (button.dataset.action === 'decimal') {
        displayOverride = null;
        if (replaceCurrent || current === 'Chyba') {
            current = '0';
            replaceCurrent = false;
        }
        if (!current.includes('.')) current += '.';
        render();
    } else if (button.dataset.action === 'sign') {
        displayOverride = null;
        if (current !== '0' && current !== 'Chyba') current = String(-Number(current));
        render();
    } else if (button.dataset.action === 'sqrt') {
        displayOverride = null;
        const value = Number(current);
        if (value < 0) {
            showError();
        } else {
            current = formatResult(Math.sqrt(value));
            replaceCurrent = true;
            render();
        }
    } else if (button.dataset.action === 'percent') {
        displayOverride = null;
        const value = Number(current);
        const percent = pendingOperator && (pendingOperator === '+' || pendingOperator === '-')
            ? Number(formatResult(storedValue * value / 100))
            : value / 100;
        current = formatResult(percent);
        replaceCurrent = true;
        render();
    } else if (button.dataset.action === 'fraction') {
        if (fractionNumerator === null) {
            fractionNumerator = current;
            current = '0';
            displayOverride = null;
            replaceCurrent = false;
        }
        render();
    } else if (button.dataset.action === 'equals') {
        if (fractionNumerator !== null) {
            const numerator = Number(fractionNumerator);
            const denominator = Number(current);
            if (denominator === 0) {
                showError();
                return;
            }
            const result = formatResult(numerator / denominator);
            if (result === null) {
                showError();
                return;
            }
            current = result;
            displayOverride = `${fractionNumerator}/${denominator}`;
            fractionNumerator = null;
            replaceCurrent = true;
            render();
        } else if (pendingOperator) {
            const result = formatResult(calculate(storedValue, Number(current), pendingOperator));
            if (result === null) {
                showError();
                return;
            }
            current = result;
            storedValue = null;
            pendingOperator = null;
            displayOverride = null;
            replaceCurrent = true;
            render();
        }
    }
});
