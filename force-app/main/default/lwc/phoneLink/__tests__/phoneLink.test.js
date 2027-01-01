import { createElement } from 'lwc';
import PhoneLink from 'c/phoneLink';

describe('c-phone-link', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders the phone as a tel link with ordinary spaces removed from its address', () => {
        const element = createElement('c-phone-link', { is: PhoneLink });
        element.phone = '415 555 0100';
        document.body.appendChild(element);

        const link = element.shadowRoot.querySelector('a');
        expect(link.textContent).toBe('415 555 0100');
        expect(link.getAttribute('href')).toBe('tel:4155550100');
    });

    it.each([undefined, null, '', '   '])(
        'renders the fallback and no link for an empty phone value (%s)',
        (phone) => {
            const element = createElement('c-phone-link', { is: PhoneLink });
            element.phone = phone;
            document.body.appendChild(element);

            expect(element.shadowRoot.textContent.trim()).toBe('No phone number');
            expect(element.shadowRoot.querySelector('a')).toBeNull();
        },
    );
});
