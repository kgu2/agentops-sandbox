import { LightningElement } from 'lwc';

export default class OnboardingChecklist extends LightningElement {
    items = [
        { id: 'guide', label: 'Read the guide', checked: false },
        { id: 'team', label: 'Meet the team', checked: false },
        { id: 'profile', label: 'Set up your profile', checked: false },
    ];

    get completedCount() {
        return this.items.filter((item) => item.checked).length;
    }

    handleChange(event) {
        const itemId = event.target.dataset.id;
        const checked = event.target.checked;

        this.items = this.items.map((item) => {
            if (item.id === itemId) {
                return { ...item, checked };
            }
            return item;
        });
    }
}
