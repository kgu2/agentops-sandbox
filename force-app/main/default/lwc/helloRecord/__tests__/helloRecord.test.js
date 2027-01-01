import { createElement } from 'lwc';
import HelloRecord from 'c/helloRecord';
import { getRecord } from 'lightning/uiRecordApi';
import { registerLdsTestWireAdapter } from '@salesforce/sfdx-lwc-jest';

jest.mock('@salesforce/user/Id', () => ({ default: '005000000000001AAA' }), {
    virtual: true,
});

const getRecordAdapter = registerLdsTestWireAdapter(getRecord);

const flushPromises = () => Promise.resolve();

const expectGreetingWithCourtesy = (element, greeting) => {
    const paragraphs = Array.from(element.shadowRoot.querySelectorAll('p')).map(
        (paragraph) => paragraph.textContent,
    );
    expect(paragraphs).toEqual([greeting, 'Nice to see you.']);
};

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

        expectGreetingWithCourtesy(element, 'Hello, Jane Smith');
    });

    it('shows the generic greeting before user data is available', () => {
        const element = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(element);

        expectGreetingWithCourtesy(element, 'Hello');
    });

    it('shows the generic greeting for a blank name or a wire error', async () => {
        const element = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(element);

        getRecordAdapter.emit({ fields: { Name: { value: '  ' } } });
        await flushPromises();
        expectGreetingWithCourtesy(element, 'Hello');

        getRecordAdapter.error();
        await flushPromises();
        expectGreetingWithCourtesy(element, 'Hello');
    });

    it('preserves the card title and icon', () => {
        const element = createElement('c-hello-record', { is: HelloRecord });
        document.body.appendChild(element);

        const card = element.shadowRoot.querySelector('lightning-card');
        expect(card.title).toBe('Hello');
        expect(card.iconName).toBe('standard:account');
    });
});
