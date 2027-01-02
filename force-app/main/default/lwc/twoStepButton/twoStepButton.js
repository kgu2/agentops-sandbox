import { LightningElement } from 'lwc';

export default class TwoStepButton extends LightningElement {
    isConfirming = false;

    get buttonLabel() {
        return this.isConfirming ? 'Click again to confirm' : 'Delete';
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
