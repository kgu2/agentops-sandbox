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

    it('uses a supplied label before and after confirmation', async () => {
        const element = createElement('c-confirm-button', {
            is: ConfirmButton,
        });
        element.label = 'Clear';
        document.body.appendChild(element);

        const clickButton = () =>
            element.shadowRoot
                .querySelector('lightning-button')
                .dispatchEvent(new CustomEvent('click'));
        const button = element.shadowRoot.querySelector('lightning-button');

        expect(button.label).toBe('Clear');

        clickButton();
        await flushPromises();
        expect(button.label).toBe('Click again to confirm');

        clickButton();
        await flushPromises();
        expect(button.label).toBe('Clear');
    });

    it('emits confirm only on the second click and resets for the next sequence', async () => {
        const element = createElement('c-confirm-button', {
            is: ConfirmButton,
        });
        const confirmHandler = jest.fn();
        element.addEventListener('confirm', confirmHandler);
        document.body.appendChild(element);

        const clickButton = () =>
            element.shadowRoot
                .querySelector('lightning-button')
                .dispatchEvent(new CustomEvent('click'));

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
            'Delete',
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
            'Delete',
        );
    });
});
