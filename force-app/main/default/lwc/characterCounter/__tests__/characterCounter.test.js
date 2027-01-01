import { createElement } from 'lwc';
import CharacterCounter from 'c/characterCounter';

const createCharacterCounter = () => {
    const element = createElement('c-character-counter', {
        is: CharacterCounter,
    });
    document.body.appendChild(element);
    return element;
};

const updateText = async (element, value) => {
    const textArea = element.shadowRoot.querySelector('lightning-textarea');
    textArea.value = value;
    textArea.dispatchEvent(
        new CustomEvent('change', { bubbles: true, composed: true }),
    );
    await Promise.resolve();
};

describe('c-character-counter', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('shows 200 characters left for empty text', () => {
        const element = createCharacterCounter();

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '200 characters left',
        );
    });

    it('subtracts the length of short text from 200', async () => {
        const element = createCharacterCounter();
        await updateText(element, '1234567890');

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '190 characters left',
        );
    });

    it('does not display a negative count for text longer than 200 characters', async () => {
        const element = createCharacterCounter();
        await updateText(element, 'a'.repeat(201));

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '0 characters left',
        );
    });

    it('shows zero when text is exactly 200 characters', async () => {
        const element = createCharacterCounter();
        await updateText(element, 'a'.repeat(200));

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '0 characters left',
        );
    });

    it('updates the count again when the text changes', async () => {
        const element = createCharacterCounter();
        await updateText(element, 'first');
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '195 characters left',
        );

        await updateText(element, 'a longer value');
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '186 characters left',
        );
    });
});
