import { LightningElement } from 'lwc';

const DISCOUNT_ERROR = 'Enter a discount from 0 to 100';

export default class DiscountCalculator extends LightningElement {
    priceValue = '';
    discountValue = '';

    handlePriceChange(event) {
        this.priceValue = event.target.value;
    }

    handleDiscountChange(event) {
        this.discountValue = event.target.value;
    }

    handleConfirm() {
        this.priceValue = '';
        this.discountValue = '';
    }

    get priceAmount() {
        return this.parseInput(this.priceValue);
    }

    get discountAmount() {
        return this.parseInput(this.discountValue);
    }

    get isDiscountOutOfRange() {
        const discount = this.discountAmount;
        return discount !== null && (discount < 0 || discount > 100);
    }

    get errorMessage() {
        return this.isDiscountOutOfRange ? DISCOUNT_ERROR : '';
    }

    get finalPrice() {
        if (
            this.priceAmount === null ||
            this.discountAmount === null ||
            this.isDiscountOutOfRange
        ) {
            return '';
        }

        const result = this.priceAmount * (1 - this.discountAmount / 100);
        return `Final price: ${result.toFixed(2)}`;
    }

    parseInput(value) {
        if (value === '' || value === null || value === undefined) {
            return null;
        }

        const parsedValue = Number(value);
        return Number.isFinite(parsedValue) ? parsedValue : null;
    }
}
