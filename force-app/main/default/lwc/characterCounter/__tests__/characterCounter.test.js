import { createElement } from 'lwc';
import CharacterCounter from 'c/characterCounter';

const flushPromises = () => Promise.resolve();

function createCharacterCounter() {
    const element = createElement('c-character-counter', {
        is: CharacterCounter,
    });
    document.body.appendChild(element);
    return element;
}

function updateText(element, value) {
    const textarea = element.shadowRoot.querySelector('lightning-textarea');
    expect(textarea).toBeTruthy();
    textarea.value = value;
    textarea.dispatchEvent(new CustomEvent('change'));
}

function getRemainingText(element) {
    return element.shadowRoot.querySelector('[aria-live="polite"]').textContent;
}

describe('c-character-counter', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('shows 200 characters left for empty text and provides a textarea label', () => {
        const element = createCharacterCounter();

        expect(getRemainingText(element)).toBe('200 characters left');
        expect(element.shadowRoot.querySelector('lightning-textarea').label).toBe('Text');
    });

    it('updates the remaining count for short text', async () => {
        const element = createCharacterCounter();

        updateText(element, '0123456789');
        await flushPromises();

        expect(getRemainingText(element)).toBe('190 characters left');
    });

    it('shows zero for text longer than 200 characters', async () => {
        const element = createCharacterCounter();

        updateText(element, 'a'.repeat(201));
        await flushPromises();

        expect(getRemainingText(element)).toBe('0 characters left');
    });

    it('shows zero at the limit and updates after text is removed', async () => {
        const element = createCharacterCounter();

        updateText(element, 'a'.repeat(200));
        await flushPromises();
        expect(getRemainingText(element)).toBe('0 characters left');

        updateText(element, 'a'.repeat(199));
        await flushPromises();
        expect(getRemainingText(element)).toBe('1 characters left');
    });
});
