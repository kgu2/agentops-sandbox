import { createElement } from 'lwc';
import WelcomeBanner from 'c/welcomeBanner';

describe('c-welcome-banner', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders the requested card title and text', () => {
        const element = createElement('c-welcome-banner', {
            is: WelcomeBanner,
        });
        document.body.appendChild(element);

        const card = element.shadowRoot.querySelector('lightning-card');
        expect(card.title).toBe('Welcome back');
        expect(element.shadowRoot.querySelector('p').textContent).toBe(
            'Have a productive day.',
        );
    });
});
