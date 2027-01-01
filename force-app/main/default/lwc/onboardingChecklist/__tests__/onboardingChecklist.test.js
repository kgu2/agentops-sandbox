import { createElement } from 'lwc';
import OnboardingChecklist from 'c/onboardingChecklist';

const flushPromises = () => Promise.resolve();

describe('c-onboarding-checklist', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('shows the ordered checklist and updates the count after one item is selected', async () => {
        const element = createElement('c-onboarding-checklist', {
            is: OnboardingChecklist,
        });
        document.body.appendChild(element);

        const checkboxes = element.shadowRoot.querySelectorAll('lightning-input');
        expect(Array.from(checkboxes, (checkbox) => checkbox.label)).toEqual([
            'Read the guide',
            'Meet the team',
            'Set up your profile',
        ]);
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '0 of 3 done',
        );

        checkboxes[0].checked = true;
        checkboxes[0].dispatchEvent(new CustomEvent('change'));
        await flushPromises();

        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            '1 of 3 done',
        );
    });
});
