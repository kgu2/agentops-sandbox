import { LightningElement } from 'lwc';

export default class DiscountCalculator extends LightningElement {
    finalPrice;
    errorMessage;

    handleInputChange() {
        this.finalPrice = undefined;
        this.errorMessage = undefined;
    }

    handleSubmit(event) {
        event.preventDefault();
        this.finalPrice = undefined;
        this.errorMessage = undefined;

        const inputs = this.template.querySelectorAll('lightning-input');
        const priceValue = inputs[0].value;
        const discountValue = inputs[1].value;

        if (priceValue === '' || discountValue === '') {
            return;
        }

        const price = Number(priceValue);
        const discount = Number(discountValue);

        if (!Number.isFinite(price) || !Number.isFinite(discount)) {
            return;
        }

        if (discount < 0 || discount > 100) {
            this.errorMessage = 'Enter a discount from 0 to 100';
            return;
        }

        this.finalPrice = (price * (1 - discount / 100)).toFixed(2);
    }
}
