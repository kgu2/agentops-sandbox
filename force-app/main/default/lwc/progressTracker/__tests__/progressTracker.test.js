import { createElement } from 'lwc';
import ProgressTracker from 'c/progressTracker';

const createProgressTracker = (currentStage) => {
    const element = createElement('c-progress-tracker', {
        is: ProgressTracker,
    });
    if (currentStage !== undefined) {
        element.currentStage = currentStage;
    }
    document.body.appendChild(element);
    return element;
};

const getStageLabels = (element) =>
    [...element.shadowRoot.querySelectorAll('.stage-label')];

const getStageNames = (element) =>
    [...element.shadowRoot.querySelectorAll('.stage-name')].map(
        (stage) => stage.textContent,
    );

describe('c-progress-tracker', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('defaults to Ordered and shows future stages in grey', () => {
        const element = createProgressTracker();
        const labels = getStageLabels(element);

        expect(getStageNames(element)).toEqual(['Ordered', 'Shipped', 'Delivered']);
        expect(element.shadowRoot.querySelector('.stage-count').textContent).toBe(
            'Stage 1 of 3',
        );
        expect(labels[0].classList.contains('stage-label_current')).toBe(true);
        expect(labels[0].getAttribute('aria-current')).toBe('step');
        expect(element.shadowRoot.querySelectorAll('.completion-mark')).toHaveLength(
            0,
        );
        expect(labels[1].classList.contains('stage-label_upcoming')).toBe(true);
        expect(labels[2].classList.contains('stage-label_upcoming')).toBe(true);
    });

    it('shows Ordered as complete when Shipped is current', () => {
        const element = createProgressTracker('Shipped');
        const labels = getStageLabels(element);

        expect(element.shadowRoot.querySelector('.stage-count').textContent).toBe(
            'Stage 2 of 3',
        );
        expect(element.shadowRoot.querySelectorAll('.completion-mark')).toHaveLength(
            1,
        );
        expect(labels[0].querySelector('.completion-mark').textContent).toBe('✓');
        expect(labels[1].classList.contains('stage-label_current')).toBe(true);
        expect(labels[2].classList.contains('stage-label_upcoming')).toBe(true);
    });

    it('shows both prior stages as complete when Delivered is current', () => {
        const element = createProgressTracker('Delivered');
        const labels = getStageLabels(element);

        expect(element.shadowRoot.querySelector('.stage-count').textContent).toBe(
            'Stage 3 of 3',
        );
        expect(element.shadowRoot.querySelectorAll('.completion-mark')).toHaveLength(
            2,
        );
        expect(labels[2].classList.contains('stage-label_current')).toBe(true);
        expect(
            element.shadowRoot.querySelectorAll('.stage-label_upcoming'),
        ).toHaveLength(0);
    });

    it.each(['', 'Unrecognized'])('falls back to Ordered for %s', (currentStage) => {
        const element = createProgressTracker(currentStage);
        const labels = getStageLabels(element);

        expect(element.shadowRoot.querySelector('.stage-count').textContent).toBe(
            'Stage 1 of 3',
        );
        expect(labels[0].classList.contains('stage-label_current')).toBe(true);
        expect(labels[1].classList.contains('stage-label_upcoming')).toBe(true);
    });
});
