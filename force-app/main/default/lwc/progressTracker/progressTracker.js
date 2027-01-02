import { LightningElement, api } from 'lwc';

const STAGES = ['Ordered', 'Shipped', 'Delivered'];

export default class ProgressTracker extends LightningElement {
    @api currentStage = 'Ordered';

    get currentStageIndex() {
        const stage = STAGES.includes(this.currentStage)
            ? this.currentStage
            : STAGES[0];
        return STAGES.indexOf(stage);
    }

    get stages() {
        const currentIndex = this.currentStageIndex;

        return STAGES.map((label, index) => ({
            label,
            isComplete: index < currentIndex,
            ariaCurrent: index === currentIndex ? 'step' : null,
            className:
                index === currentIndex
                    ? 'stage-label stage-label_current'
                    : index > currentIndex
                      ? 'stage-label stage-label_upcoming'
                      : 'stage-label',
        }));
    }

    get stageCount() {
        return `Stage ${this.currentStageIndex + 1} of ${STAGES.length}`;
    }
}
