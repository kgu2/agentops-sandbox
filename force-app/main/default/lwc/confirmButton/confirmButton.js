import { LightningElement, api } from 'lwc';

export default class ConfirmButton extends LightningElement {
    @api label = 'Delete';

    isConfirming = false;

    get buttonLabel() {
        return this.isConfirming ? 'Click again to confirm' : this.label;
    }

    handleClick() {
        if (!this.isConfirming) {
            this.isConfirming = true;
            return;
        }

        this.isConfirming = false;
        this.dispatchEvent(new CustomEvent('confirm'));
    }
}
