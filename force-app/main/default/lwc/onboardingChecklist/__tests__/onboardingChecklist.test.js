import { createElement } from 'lwc';
import OnboardingChecklist from 'c/onboardingChecklist';

const flushPromises = () => Promise.resolve();
const EXPECTED_LABELS = [
    'Read the guide',
    'Meet the team',
    'Set up your profile',
];

function createChecklist() {
    const element = createElement('c-onboarding-checklist', {
        is: OnboardingChecklist,
    });
    document.body.appendChild(element);
    return element;
}

describe('c-onboarding-checklist', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders the three checklist items with an initial count of zero', () => {
        const element = createChecklist();
        const checkboxes = element.shadowRoot.querySelectorAll('lightning-input');

        expect(Array.from(checkboxes, (checkbox) => checkbox.label)).toEqual(
            EXPECTED_LABELS,
        );
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '0 of 3 done',
        );
    });

    it('updates the displayed count when one checkbox is selected', async () => {
        const element = createChecklist();
        const checkbox = element.shadowRoot.querySelector('lightning-input');

        checkbox.checked = true;
        checkbox.dispatchEvent(new CustomEvent('change'));
        await flushPromises();

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '1 of 3 done',
        );
    });

    it('counts multiple selections and decreases the count when an item is unchecked', async () => {
        const element = createChecklist();
        const checkboxes = element.shadowRoot.querySelectorAll('lightning-input');

        checkboxes.forEach((checkbox) => {
            checkbox.checked = true;
            checkbox.dispatchEvent(new CustomEvent('change'));
        });
        await flushPromises();

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '3 of 3 done',
        );

        const firstCheckbox = element.shadowRoot.querySelector('lightning-input');
        firstCheckbox.checked = false;
        firstCheckbox.dispatchEvent(new CustomEvent('change'));
        await flushPromises();

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '2 of 3 done',
        );
    });

    it('starts a new component instance with no selections', async () => {
        const firstElement = createChecklist();
        const checkbox = firstElement.shadowRoot.querySelector('lightning-input');
        checkbox.checked = true;
        checkbox.dispatchEvent(new CustomEvent('change'));
        await flushPromises();

        const secondElement = createChecklist();
        expect(secondElement.shadowRoot.querySelector('p').textContent).toBe(
            '0 of 3 done',
        );
    });
});
