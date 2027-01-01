import { createElement } from 'lwc';
import OnboardingChecklist from 'c/onboardingChecklist';

describe('c-onboarding-checklist', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    const createChecklist = () => {
        const element = createElement('c-onboarding-checklist', {
            is: OnboardingChecklist,
        });
        document.body.appendChild(element);
        return element;
    };

    const flushPromises = () => Promise.resolve();

    it('starts unchecked and displays the exact checklist labels and initial count', () => {
        const element = createChecklist();
        const checkboxes = element.shadowRoot.querySelectorAll('lightning-input');

        expect(Array.from(checkboxes, (checkbox) => checkbox.label)).toEqual([
            'Read the guide',
            'Meet the team',
            'Set up your profile',
        ]);
        expect(Array.from(checkboxes, (checkbox) => checkbox.checked)).toEqual([
            false,
            false,
            false,
        ]);
        expect(element.shadowRoot.querySelector('.summary').textContent).toBe(
            '0 of 3 done',
        );
    });

    it('updates the summary when one checkbox is checked', async () => {
        const element = createChecklist();
        const checkbox = element.shadowRoot.querySelector('lightning-input');

        checkbox.checked = true;
        checkbox.dispatchEvent(new CustomEvent('change'));
        await flushPromises();

        expect(element.shadowRoot.querySelector('.summary').textContent).toBe(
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

        expect(element.shadowRoot.querySelector('.summary').textContent).toBe(
            '3 of 3 done',
        );

        checkboxes[1].checked = false;
        checkboxes[1].dispatchEvent(new CustomEvent('change'));
        await flushPromises();

        expect(element.shadowRoot.querySelector('.summary').textContent).toBe(
            '2 of 3 done',
        );
    });
});
