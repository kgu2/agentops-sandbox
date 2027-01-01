import { createElement } from 'lwc';
import DiscountCalculator from 'c/discountCalculator';

const flushPromises = () => Promise.resolve();

describe('c-discount-calculator', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    const createComponent = () => {
        const element = createElement('c-discount-calculator', {
            is: DiscountCalculator,
        });
        document.body.appendChild(element);
        return element;
    };

    const submit = async (element, price, discount) => {
        const inputs = element.shadowRoot.querySelectorAll('lightning-input');
        inputs[0].value = price;
        inputs[1].value = discount;
        element.shadowRoot.querySelector('form').dispatchEvent(
            new Event('submit', { bubbles: true, cancelable: true }),
        );
        await flushPromises();
    };

    it('calculates a discounted price and formats it to two decimal places', async () => {
        const element = createComponent();

        await submit(element, '100', '10');

        expect(element.shadowRoot.querySelector('[role="status"]').textContent.trim()).toBe(
            'Final price: 90.00',
        );
        expect(element.shadowRoot.querySelector('[role="alert"]')).toBeNull();
    });

    it.each([
        ['0', '50.00'],
        ['100', '0.00'],
    ])('accepts a discount of %s percent', async (discount, expectedPrice) => {
        const element = createComponent();

        await submit(element, '50', discount);

        expect(element.shadowRoot.querySelector('[role="status"]').textContent.trim()).toBe(
            `Final price: ${expectedPrice}`,
        );
        expect(element.shadowRoot.querySelector('[role="alert"]')).toBeNull();
    });

    it.each(['-1', '101'])(
        'shows the required error for an invalid discount of %s and no price',
        async (discount) => {
            const element = createComponent();

            await submit(element, '100', discount);

            expect(element.shadowRoot.querySelector('[role="alert"]').textContent.trim()).toBe(
                'Enter a discount from 0 to 100',
            );
            expect(element.shadowRoot.querySelector('[role="status"]')).toBeNull();
        },
    );

    it('clears a displayed result when an input changes', async () => {
        const element = createComponent();
        await submit(element, '100', '10');

        element.shadowRoot.querySelector('lightning-input').dispatchEvent(
            new Event('change'),
        );
        await flushPromises();

        expect(element.shadowRoot.querySelector('[role="status"]')).toBeNull();
    });
});
