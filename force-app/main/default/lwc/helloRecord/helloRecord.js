import { LightningElement, api, wire } from 'lwc';
import USER_ID from '@salesforce/user/Id';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import NAME_FIELD from '@salesforce/schema/User.Name';

export default class HelloRecord extends LightningElement {
    @api blueGreeting = false;
    @api greenCard = false;

    @wire(getRecord, { recordId: USER_ID, fields: [NAME_FIELD] })
    userRecord;

    get greetingClass() {
        return `slds-p-horizontal_medium${this.blueGreeting ? ' blue-greeting' : ''}`;
    }

    get cardClass() {
        return this.greenCard ? 'green-card' : '';
    }

    get greeting() {
        if (this.userRecord?.error) {
            return 'Hello';
        }
        if (!this.userRecord?.data) {
            return 'Loading your name';
        }

        const name = getFieldValue(this.userRecord.data, NAME_FIELD);
        return name?.trim() ? `Hello, ${name}` : 'Hello';
    }
}
