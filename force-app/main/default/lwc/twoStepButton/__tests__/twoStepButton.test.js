import { createElement } from 'lwc';
import TwoStepButton from 'c/twoStepButton';

const flushPromises = () => Promise.resolve();

describe('c-two-step-button', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders the initial Delete label', () => {
        const element = createElement('c-two-step-button', {
            is: TwoStepButton,
        });
        document.body.appendChild(element);

        expect(element.shadowRoot.querySelector('lightning-button').label).toBe(
            'Delete',
        );
    });

    it('emits confirm only on the second click and resets for the next sequence', async () => {
        const element = createElement('c-two-step-button', {
            is: TwoStepButton,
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
