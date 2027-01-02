import { LightningElement, api } from 'lwc';

export default class PhoneLink extends LightningElement {
    @api phone;

    get hasPhone() {
        return this.phone !== '' && this.phone !== null && this.phone !== undefined;
    }

    get phoneHref() {
        return `tel:${this.phone.replace(/ /g, '')}`;
    }
}
