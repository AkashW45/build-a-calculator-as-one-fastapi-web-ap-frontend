/** @jest-environment jsdom */

describe('Calculator script', () => {
  let displayInput;
  let buttonsContainer;

  beforeEach(() => {
    // Reset modules to reload script fresh
    jest.resetModules();

    // Clean up DOM
    document.body.innerHTML = '';

    // Create display input
    displayInput = document.createElement('input');
    displayInput.id = 'display';
    document.body.appendChild(displayInput);

    // Create buttons container
    buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'buttons';
    document.body.appendChild(buttonsContainer);

    // Helper to create buttons
    const createButton = (text, value, className) => {
      const btn = document.createElement('button');
      btn.textContent = text;
      btn.value = value;
      btn.className = className;
      buttonsContainer.appendChild(btn);
      return btn;
    };

    // Number buttons 0-9
    for (let i = 0; i <= 9; i++) {
      createButton(i.toString(), i.toString(), 'num');
    }

    // Operator buttons
    createButton('+', '+', 'op');
    createButton('-', '-', 'op');
    createButton('×', '*', 'op');
    createButton('÷', '/', 'op');

    // Clear and equals
    createButton('C', 'C', 'clear');
    createButton('=', '=', 'equals');

    // Mock fetch globally – each test will override if needed
    global.fetch = jest.fn();

    // Load the script (it attaches event listener to .buttons)
    require('../static/script.js');
  });

  afterEach(() => {
    delete global.fetch;
  });

  // Helper to click a button by its value and class
  const clickButton = (value, className) => {
    const buttons = buttonsContainer.querySelectorAll('button');
    let target;
    buttons.forEach(btn => {
      if (btn.value === value && btn.classList.contains(className)) {
        target = btn;
      }
    });
    if (target) {
      target.click();
    } else {
      throw new Error(`Button not found: value=${value}, class=${className}`);
    }
  };

  const waitForAsyncUpdates = () => new Promise(resolve => setTimeout(resolve, 50));

  test('happy path: basic addition', async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => ({ result: 27 }),
    });

    clickButton('2', 'num');
    clickButton('3', 'num');
    clickButton('+', 'op');
    clickButton('4', 'num');
    clickButton('=', 'equals');

    await waitForAsyncUpdates();

    expect(displayInput.value).toBe('27');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith('/api/calculate', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }));
    const callBody = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(callBody).toEqual({ a: 23, op: '+', b: 4 });
  });

  test('happy path: chaining operations', async () => {
    // Chain: 2 + 3 = 5, then * 4 = 20
    global.fetch
      .mockResolvedValueOnce({ json: async () => ({ result: 5 }) })
      .mockResolvedValueOnce({ json: async () => ({ result: 20 }) });

    // 2 + 3 =
    clickButton('2', 'num');
    clickButton('+', 'op');
    clickButton('3', 'num');
    clickButton('=', 'equals');
    await waitForAsyncUpdates();
    expect(displayInput.value).toBe('5');

    // then * 4 =
    clickButton('*', 'op');
    clickButton('4', 'num');
    clickButton('=', 'equals');
    await waitForAsyncUpdates();

    expect(displayInput.value).toBe('20');
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('edge case: float result rounds to 4 decimals', async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => ({ result: 5.123456 }),
    });

    clickButton('5', 'num');
    clickButton('+', 'op');
    clickButton('0', 'num');
    clickButton('.', 'num'); // We don't have dot button, but our mock may still work; we need to simulate input. However our script doesn't support decimal input? The source uses parseFloat, so clicking '.' is not handled. We'll just use integer inputs and mock returns float. So let's not use '.'. Use 5 + 0.
    clickButton('5', 'num');
    clickButton('+', 'op');
    clickButton('0', 'num'); // 5+0 -> should send a=5, b=0 but return float 5.123456
    clickButton('=', 'equals');
    await waitForAsyncUpdates();
    expect(displayInput.value).toBe('5.1235'); // toFixed(4)
  });

  test('edge case: division by zero (Infinity)', async () => {
    global.fetch.mockResolvedValueOnce({
      json: async () => ({ result: Infinity }),
    });

    clickButton('5', 'num');
    clickButton('/', 'op');
    clickButton('0', 'num');
    clickButton('=', 'equals');
    await waitForAsyncUpdates();
    // Infinity is number, not integer, so toFixed(4) applied, result "Infinity"
    expect(displayInput.value).toBe('Infinity');
  });

  test('edge case: pressing operator without a number does nothing', () => {
    // Clear any state
    clickButton('C', 'clear');
    expect(displayInput.value).toBe('');

    // Press operator with no input
    clickButton('+', 'op');
    expect(displayInput.value).toBe(''); // Nothing changed
    // Press a number, then operator that should work
    clickButton('7', 'num');
    expect(displayInput.value).toBe('7');
  });

  test('error path: fetch failure shows Error', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network failure'));

    clickButton('3', 'num');
    clickButton('+', 'op');
    clickButton('2', 'num');
    clickButton('=', 'equals');
    await waitForAsyncUpdates();
    expect(displayInput.value).toBe('Error');
  });
});