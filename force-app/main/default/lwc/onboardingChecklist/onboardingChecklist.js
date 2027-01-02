import { LightningElement } from 'lwc';

const INITIAL_ITEMS = [
    { id: 'guide', label: 'Read the guide' },
    { id: 'team', label: 'Meet the team' },
    { id: 'profile', label: 'Set up your profile' },
];

export default class OnboardingChecklist extends LightningElement {
    checklistItems = INITIAL_ITEMS.map((item) => ({ ...item, checked: false }));

    handleCheckboxChange(event) {
        const itemId = event.target.dataset.id;
        const checked = event.target.checked;

        this.checklistItems = this.checklistItems.map((item) => {
            if (item.id === itemId) {
                return { ...item, checked };
            }
            return item;
        });
    }

    get completedCount() {
        return this.checklistItems.filter((item) => item.checked).length;
    }

    get completionText() {
        return `${this.completedCount} of ${this.checklistItems.length} done`;
    }
}
