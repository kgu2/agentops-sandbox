import { LightningElement, api } from 'lwc';

export default class PhoneLink extends LightningElement {
    @api phone;

    get hasPhone() {
        return Boolean(this.phone && this.phone.trim());
    }

    get phoneHref() {
        return `tel:${this.phone.replace(/ /g, '')}`;
    }
}
