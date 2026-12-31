import { LightningElement, wire } from 'lwc';
import USER_ID from '@salesforce/user/Id';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import NAME_FIELD from '@salesforce/schema/User.Name';

export default class HelloRecord extends LightningElement {
    @wire(getRecord, { recordId: USER_ID, fields: [NAME_FIELD] })
    userRecord;

    get greeting() {
        const name = getFieldValue(this.userRecord?.data, NAME_FIELD);
        return name?.trim() ? `Hello, ${name}` : 'Hello';
    }
}
