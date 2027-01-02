import { createElement } from 'lwc';
import DiscountCalculator from 'c/discountCalculator';

const flushPromises = () => Promise.resolve();

function updateInput(element, name, value) {
    const inputIndex = name === 'price' ? 0 : 1;
    const input = element.shadowRoot.querySelectorAll('lightning-input')[inputIndex];
    expect(input).toBeTruthy();
    input.value = value;
    input.dispatchEvent(new CustomEvent('change'));
}

function clickConfirm(element) {
    const confirmButton = element.shadowRoot.querySelector('c-confirm-button');
    expect(confirmButton).toBeTruthy();
    confirmButton.shadowRoot
        .querySelector('lightning-button')
        .dispatchEvent(new CustomEvent('click'));
}

describe('c-discount-calculator', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('shows the discounted price to two decimal places', async () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'price', '100');
        updateInput(element, 'discount', '10');
        await flushPromises();

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            'Final price: 90.00',
        );
    });

    it('shows the range error and no price for a discount below zero', async () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'price', '100');
        updateInput(element, 'discount', '-1');
        await flushPromises();

        expect(element.shadowRoot.querySelector('[role="alert"]').textContent).toBe(
            'Enter a discount from 0 to 100',
        );
        expect(element.shadowRoot.querySelector('p:not([role="alert"])')).toBeNull();
    });

    it('shows the range error and no price for a discount above one hundred', async () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'price', '100');
        updateInput(element, 'discount', '101');
        await flushPromises();

        expect(element.shadowRoot.querySelector('[role="alert"]').textContent).toBe(
            'Enter a discount from 0 to 100',
        );
        expect(element.shadowRoot.querySelector('p:not([role="alert"])')).toBeNull();
    });

    it.each([
        ['0', '100.00'],
        ['100', '0.00'],
    ])('accepts the inclusive discount boundary %s', async (discount, expected) => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'price', '100');
        updateInput(element, 'discount', discount);
        await flushPromises();

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            `Final price: ${expected}`,
        );
        expect(element.shadowRoot.querySelector('[role="alert"]')).toBeNull();
    });

    it('clears both fields and the result only after the second Clear click', async () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'price', '100');
        updateInput(element, 'discount', '10');
        await flushPromises();

        const inputs = element.shadowRoot.querySelectorAll('lightning-input');
        const clearButton = element.shadowRoot.querySelector('c-confirm-button');
        expect(clearButton.shadowRoot.querySelector('lightning-button').label).toBe(
            'Clear',
        );
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            'Final price: 90.00',
        );

        clickConfirm(element);
        await flushPromises();
        expect(inputs[0].value).toBe('100');
        expect(inputs[1].value).toBe('10');
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            'Final price: 90.00',
        );
        expect(clearButton.shadowRoot.querySelector('lightning-button').label).toBe(
            'Click again to confirm',
        );

        clickConfirm(element);
        await flushPromises();
        expect(inputs[0].value).toBe('');
        expect(inputs[1].value).toBe('');
        expect(element.shadowRoot.querySelector('p')).toBeNull();
        expect(clearButton.shadowRoot.querySelector('lightning-button').label).toBe(
            'Clear',
        );
    });

    it('clears an invalid discount and its range error when confirmed', async () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'price', '100');
        updateInput(element, 'discount', '101');
        await flushPromises();

        expect(element.shadowRoot.querySelector('[role="alert"]').textContent).toBe(
            'Enter a discount from 0 to 100',
        );

        clickConfirm(element);
        await flushPromises();
        clickConfirm(element);
        await flushPromises();

        const inputs = element.shadowRoot.querySelectorAll('lightning-input');
        expect(inputs[0].value).toBe('');
        expect(inputs[1].value).toBe('');
        expect(element.shadowRoot.querySelector('[role="alert"]')).toBeNull();
        expect(element.shadowRoot.querySelector('p')).toBeNull();
    });

    it('clears a displayed price when the discount becomes invalid', async () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'price', '100');
        updateInput(element, 'discount', '10');
        await flushPromises();
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            'Final price: 90.00',
        );

        updateInput(element, 'discount', '101');
        await flushPromises();

        expect(element.shadowRoot.querySelector('[role="alert"]').textContent).toBe(
            'Enter a discount from 0 to 100',
        );
        expect(element.shadowRoot.querySelector('p:not([role="alert"])')).toBeNull();
    });

    it('does not show a result or range error for incomplete inputs', async () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);

        updateInput(element, 'discount', '');
        await flushPromises();

        expect(element.shadowRoot.querySelector('p')).toBeNull();
        expect(element.shadowRoot.querySelector('[role="alert"]')).toBeNull();
    });
});
