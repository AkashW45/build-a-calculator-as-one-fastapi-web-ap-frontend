// Set up a fake DOM before loading the script
document.body.innerHTML = `
  <input type="text" id="display" value="">
  <div class="buttons">
    <button class="num" value="1">1</button>
    <button class="num" value="2">2</button>
    <button class="num" value="3">3</button>
    <button class="op" value="+">+</button>
    <button class="op" value="-">-</button>
    <button class="op" value="×">×</button>
    <button class="op" value="÷">÷</button>
    <button class="equals" value="=">=</button>
    <button class="clear" value="C">C</button>
  </div>
`;

// Mock fetch globally
global.fetch = jest.fn();

// Load the script (runs its top-level code)
require('./script.js');

// Access the globally defined functions (from the loaded script)
const functions = {
  updateDisplay: global.updateDisplay,
  clearAll: global.clearAll,
  appendNumber: global.appendNumber,
  chooseOperation: global.chooseOperation,
  calculate: global.calculate,
};

beforeEach(() => {
  // Reset the calculator state and mock
  if (functions.clearAll) functions.clearAll();
  global.fetch.mockClear();
});

describe('Calculator script', () => {
  test('happy path: full calculation with fetch', async () => {
    // Mock successful fetch response
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve({ result: 5 }),
    });

    // Append numbers and choose operator
    functions.appendNumber('2');
    functions.chooseOperation('+');
    functions.appendNumber('3');
    await functions.calculate();

    // After calculation, display should show 5
    expect(document.getElementById('display').value).toBe('5');

    // fetch should have been called with correct payload containing raw + (operator unchanged)
    expect(global.fetch).toHaveBeenCalledWith('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ a: 2, op: '+', b: 3 }),
    });
  });

  test('edge case: operator mapping (× -> *, ÷ -> /)', async () => {
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve({ result: 6 }),
    });

    // Use multiplication symbol
    functions.appendNumber('4');
    functions.chooseOperation('×');
    functions.appendNumber('2');
    await functions.calculate();

    expect(document.getElementById('display').value).toBe('6');
    expect(global.fetch).toHaveBeenCalledWith('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ a: 4, op: '*', b: 2 }),
    });
  });

  test('error path: fetch rejection shows Error on display', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network failure'));

    functions.appendNumber('1');
    functions.chooseOperation('+');
    functions.appendNumber('1');
    await functions.calculate();

    expect(document.getElementById('display').value).toBe('Error');
  });

  test('happy path: clear resets display and state', () => {
    // Type something and clear
    functions.appendNumber('9');
    functions.chooseOperation('+');
    expect(document.getElementById('display').value).not.toBe('');
    
    functions.clearAll();
    expect(document.getElementById('display').value).toBe('');

    // After clear, calculate does nothing (no fetch should be called)
    functions.appendNumber('5');
    // No operator set; calculate should exit early
    const fetchSpy = global.fetch;
    functions.calculate(); // async but we don't await; it shouldn't call fetch
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.getElementById('display').value).toBe('5');
  });

  test('edge case: calculate with no operator or no currentInput does nothing', async () => {
    // Append number but no operator
    functions.appendNumber('7');
    await functions.calculate();
    expect(global.fetch).not.toHaveBeenCalled();
    expect(document.getElementById('display').value).toBe('7');

    // Set operator but no currentInput (by calling calculate right after choosing an op)
    functions.clearAll();
    functions.appendNumber('8');
    functions.chooseOperation('-');
    // Now currentInput is empty, firstOperand=8, operator='-'
    await functions.calculate(); // Should return early because currentInput is empty
    expect(global.fetch).not.toHaveBeenCalled();
    expect(document.getElementById('display').value).toBe(''); // display blank because we cleared? Actually after choosing op, display shows empty? No, the script's chooseOperation sets currentInput='' so display should be empty. Yes, display value should be ''.
  });
});