import { describe, it, expect } from 'vitest';
import { calculateNecessityHours, PAYER_MATRIX } from './NecessityCalculator';

describe('NecessityCalculator', () => {
    it('calculates hours correctly using UHC (default) policy', () => {
        const scores = {
            socialCommunication: 3,
            restrictiveBehaviors: 3,
            adaptiveBehaviorComposite: 75
        };

        const result = calculateNecessityHours(scores);
        // UHC rules:
        // Social = 3 * 3.5 = 10.5
        // Restrictive = 3 * 2.0 = 6.0
        // Adaptive (<85) = 6.0
        // Total = 22.5

        expect(result.hours).toBe(22.5);
        expect(result.tier).toBe('Tier 2 (Comprehensive)');
        expect(result.breakdown.rules.name).toBe(PAYER_MATRIX['UHC'].name);
    });

    it('calculates hours correctly using Aetna policy', () => {
        const scores = {
            socialCommunication: 3,
            restrictiveBehaviors: 3,
            adaptiveBehaviorComposite: 75
        };

        const result = calculateNecessityHours(scores, 'Aetna');
        // Aetna rules:
        // Social = 3 * 3.0 = 9.0
        // Restrictive = 3 * 3.0 = 9.0
        // Adaptive (<85) = 8.0
        // Total = 26.0

        expect(result.hours).toBe(26);
        expect(result.tier).toBe('Tier 2 (Comprehensive)');
        expect(result.breakdown.rules.name).toBe(PAYER_MATRIX['Aetna'].name);
    });

    it('caps hours correctly based on payer max hours', () => {
        const scores = {
            socialCommunication: 5,
            restrictiveBehaviors: 5,
            adaptiveBehaviorComposite: 50
        };

        const resultMedicaid = calculateNecessityHours(scores, 'Medicaid');
        // Base would be 5*2.5 + 5*2.5 + 15 = 12.5 + 12.5 + 15 = 40
        // Medicaid max is 35
        expect(resultMedicaid.hours).toBe(35);

        const resultUHC = calculateNecessityHours(scores, 'UHC');
        // Base would be 5*3.5 + 5*2.0 + 10 = 17.5 + 10 + 10 = 37.5
        // UHC max is 40
        expect(resultUHC.hours).toBe(37.5);
    });
});
