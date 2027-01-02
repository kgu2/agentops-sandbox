import { createElement } from 'lwc';
import ConfirmButton from 'c/confirmButton';

const flushPromises = () => Promise.resolve();

describe('c-confirm-button', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders the initial Delete label', () => {
        const element = createElement('c-confirm-button', {
            is: ConfirmButton,
        });
        document.body.appendChild(element);

        expect(element.shadowRoot.querySelector('lightning-button').label).toBe(
            'Delete',
        );
    });

    it('uses a configured label and resets after each confirmation', async () => {
        const element = createElement('c-confirm-button', {
            is: ConfirmButton,
        });
        element.initialLabel = 'Clear';
        const confirmHandler = jest.fn();
        element.addEventListener('confirm', confirmHandler);
        document.body.appendChild(element);

        const clickButton = () =>
            element.shadowRoot
                .querySelector('lightning-button')
                .dispatchEvent(new CustomEvent('click'));

        expect(element.shadowRoot.querySelector('lightning-button').label).toBe(
            'Clear',
        );

        clickButton();
        await flushPromises();
        expect(element.shadowRoot.querySelector('lightning-button').label).toBe(
            'Click again to confirm',
        );
        expect(confirmHandler).not.toHaveBeenCalled();

        clickButton();
        await flushPromises();
        expect(confirmHandler).toHaveBeenCalledTimes(1);
        expect(element.shadowRoot.querySelector('lightning-button').label).toBe(
            'Clear',
        );

        clickButton();
        await flushPromises();
        expect(element.shadowRoot.querySelector('lightning-button').label).toBe(
            'Click again to confirm',
        );
        expect(confirmHandler).toHaveBeenCalledTimes(1);

        clickButton();
        await flushPromises();
        expect(confirmHandler).toHaveBeenCalledTimes(2);
        expect(element.shadowRoot.querySelector('lightning-button').label).toBe(
            'Clear',
        );
    });
});
