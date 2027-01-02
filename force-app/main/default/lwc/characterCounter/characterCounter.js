import { LightningElement } from 'lwc';

const CHARACTER_LIMIT = 200;

export default class CharacterCounter extends LightningElement {
    text = '';

    handleTextChange(event) {
        this.text = event.target.value;
    }

    get remainingCharacters() {
        return Math.max(0, CHARACTER_LIMIT - this.text.length);
    }
}
