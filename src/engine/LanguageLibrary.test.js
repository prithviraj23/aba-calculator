import { describe, it, expect } from 'vitest';
import { getInsurerJustification } from './LanguageLibrary';

describe('LanguageLibrary - getInsurerJustification', () => {
    it('generates accurate narrative including default UHC payer logic', () => {
        const scores = {
            socialCommunication: 3,
            restrictiveBehaviors: 3,
            adaptiveBehaviorComposite: 75
        };

        const result = getInsurerJustification(22.5, scores, 'ASD Level 2', 'John Doe');

        expect(result).toContain('John Doe');
        expect(result).toContain('ASD Level 2');
        expect(result).toContain('22.5 hours/week of Comprehensive behavioral intervention');

        // Check UHC default inclusion
        expect(result).toContain('This request directly addresses Optum/UHC\'s medical necessity criteria');

        // Check specific language block was included based on severe score (3) for social communication
        expect(result).toContain('Client demonstrates notable difficulty initiating and sustaining reciprocal communication.');
    });

    it('generates accurate narrative for Medicaid', () => {
        const scores = {
            socialCommunication: 4,
            restrictiveBehaviors: 5,
            adaptiveBehaviorComposite: 65
        };

        const result = getInsurerJustification(35, scores, 'Severe ASD', 'Jane Doe', 'Medicaid');

        expect(result).toContain('Jane Doe');
        expect(result).toContain('Severe ASD');
        expect(result).toContain('35 hours/week of Intensive behavioral intervention');

        // Check Medicaid inclusion
        expect(result).toContain('As required under EPSDT guidelines');

        // Adaptive score < 70 maps to severe language (score 5)
        expect(result).toContain('Client requires comprehensive, pervasive assistance for all adaptive and daily living skills.');
    });
});
