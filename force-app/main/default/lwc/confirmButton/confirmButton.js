import { LightningElement, api } from 'lwc';

export default class ConfirmButton extends LightningElement {
    @api initialLabel = 'Delete';

    isConfirming = false;

    get buttonLabel() {
        return this.isConfirming ? 'Click again to confirm' : this.initialLabel;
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
