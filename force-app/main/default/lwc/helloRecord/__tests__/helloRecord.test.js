import { createElement } from 'lwc';
import HelloRecord from 'c/helloRecord';
import { getRecord } from 'lightning/uiRecordApi';
import { registerLdsTestWireAdapter } from '@salesforce/sfdx-lwc-jest';

jest.mock('@salesforce/user/Id', () => ({ default: '005000000000001AAA' }), {
    virtual: true,
});

const getRecordAdapter = registerLdsTestWireAdapter(getRecord);

const flushPromises = () => Promise.resolve();

describe('c-hello-record', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('greets the current user by name when the record is available', async () => {
        const element = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(element);

        getRecordAdapter.emit({
            fields: {
                Name: { value: 'Jane Smith' },
            },
        });
        await flushPromises();

        const greeting = element.shadowRoot.querySelector('p');
        expect(greeting.textContent).toBe('Hello, Jane Smith');
        expect(greeting.classList.contains('slds-text-title_bold')).toBe(true);
    });

    it('keeps the greeting bold with the blue option disabled and enabled', () => {
        const defaultElement = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(defaultElement);

        const defaultGreeting = defaultElement.shadowRoot.querySelector('p');
        expect(defaultGreeting.textContent).toBe('Hello');
        expect(defaultGreeting.classList.contains('slds-text-title_bold')).toBe(true);
        expect(defaultGreeting.classList.contains('blue-greeting')).toBe(false);

        const blueElement = createElement('c-hello-record', { is: HelloRecord });
        blueElement.blueGreeting = true;
        document.body.appendChild(blueElement);

        const blueGreeting = blueElement.shadowRoot.querySelector('p');
        expect(blueGreeting.classList.contains('slds-text-title_bold')).toBe(true);
        expect(blueGreeting.classList.contains('blue-greeting')).toBe(true);
    });

    it('shows the generic greeting before user data is available', () => {
        const element = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(element);

        expect(element.shadowRoot.querySelector('p').textContent).toBe('Hello');
    });

    it('shows the generic greeting for a blank name or a wire error', async () => {
        const element = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(element);

        getRecordAdapter.emit({ fields: { Name: { value: '  ' } } });
        await flushPromises();
        expect(element.shadowRoot.querySelector('p').textContent).toBe('Hello');

        getRecordAdapter.error();
        await flushPromises();
        expect(element.shadowRoot.querySelector('p').textContent).toBe('Hello');
    });

    it('preserves the card title and icon', () => {
        const element = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(element);

        const card = element.shadowRoot.querySelector('lightning-card');
        expect(card.title).toBe('Hello');
        expect(card.iconName).toBe('standard:account');
    });
});
