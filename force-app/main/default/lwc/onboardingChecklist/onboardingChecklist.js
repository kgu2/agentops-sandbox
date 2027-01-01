import { LightningElement } from 'lwc';

export default class OnboardingChecklist extends LightningElement {
    items = [
        { id: 'read-guide', label: 'Read the guide', checked: false },
        { id: 'meet-team', label: 'Meet the team', checked: false },
        { id: 'set-up-profile', label: 'Set up your profile', checked: false },
    ];

    get completionText() {
        const completedCount = this.items.filter((item) => item.checked).length;
        return `${completedCount} of 3 done`;
    }

    handleChange(event) {
        const selectedId = event.currentTarget.dataset.id;
        const checked = event.currentTarget.checked;

        this.items = this.items.map((item) =>
            item.id === selectedId ? { ...item, checked } : item,
        );
    }
}
