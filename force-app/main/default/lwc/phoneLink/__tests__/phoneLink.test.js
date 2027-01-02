import { createElement } from 'lwc';
import PhoneLink from 'c/phoneLink';

const flushPromises = () => Promise.resolve();

describe('c-phone-link', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders a phone number as a tel link with spaces removed from its address', async () => {
        const element = createElement('c-phone-link', {
            is: PhoneLink,
        });
        element.phone = '555 0100';
        document.body.appendChild(element);
        await flushPromises();

        const link = element.shadowRoot.querySelector('a');
        expect(link).not.toBeNull();
        expect(link.textContent).toBe('555 0100');
        expect(link.getAttribute('href')).toBe('tel:5550100');
    });

    it('shows the fallback text and no link when the phone value is empty', async () => {
        const element = createElement('c-phone-link', {
            is: PhoneLink,
        });
        element.phone = '';
        document.body.appendChild(element);
        await flushPromises();

        expect(element.shadowRoot.textContent.trim()).toBe('No phone number');
        expect(element.shadowRoot.querySelector('a')).toBeNull();
    });
});
