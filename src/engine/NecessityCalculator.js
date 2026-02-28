export const PAYER_MATRIX = {
    'UHC': {
        name: 'UnitedHealthcare (Optum)',
        socialMultiplier: 3.5,
        restrictiveMultiplier: 2.0,
        adaptiveGaps: { severe: 10, moderate: 6, mild: 2 },
        maxHours: 40,
        notes: "UHC heavily weights social deficits but requires strong justification for >25 hrs based purely on stereotypy."
    },
    'Aetna': {
        name: 'Aetna',
        socialMultiplier: 3.0,
        restrictiveMultiplier: 3.0,
        adaptiveGaps: { severe: 12, moderate: 8, mild: 4 },
        maxHours: 40,
        notes: "Aetna allows equal weighting for severe restrictive behaviors if safety risks are documented."
    },
    'Medicaid': {
        name: 'Medicaid (EPSDT)',
        socialMultiplier: 2.5,
        restrictiveMultiplier: 2.5,
        adaptiveGaps: { severe: 15, moderate: 10, mild: 5 },
        maxHours: 35,
        notes: "Medicaid often caps total hours lower but provides higher baseline allowances for adaptive skill gaps under EPSDT."
    }
};

export const calculateNecessityHours = (scores, payerId = 'UHC') => {
    const rules = PAYER_MATRIX[payerId] || PAYER_MATRIX['UHC'];

    let baseHours = 0;

    const socialScore = parseInt(scores.socialCommunication) || 1;
    const restrictiveScore = parseInt(scores.restrictiveBehaviors) || 1;
    const adaptiveComposite = parseInt(scores.adaptiveBehaviorComposite) || 100;

    const socialHours = socialScore * rules.socialMultiplier;
    baseHours += socialHours;

    const restrictiveHours = restrictiveScore * rules.restrictiveMultiplier;
    baseHours += restrictiveHours;

    let adaptiveHours = 0;
    if (adaptiveComposite < 70) adaptiveHours = rules.adaptiveGaps.severe;
    else if (adaptiveComposite < 85) adaptiveHours = rules.adaptiveGaps.moderate;
    else if (adaptiveComposite < 100) adaptiveHours = rules.adaptiveGaps.mild;

    baseHours += adaptiveHours;

    let totalHours = Math.min(rules.maxHours, baseHours);
    totalHours = Math.round(totalHours * 2) / 2;

    let tier = "Tier 1 (Focused)";
    let color = "var(--primary-light)";
    if (totalHours > 15) {
        tier = "Tier 2 (Comprehensive)";
        color = "var(--accent-primary)";
    }
    if (totalHours > 28) {
        tier = "Tier 3 (Intensive)";
        color = "var(--warning)";
    }

    return {
        hours: totalHours,
        tier,
        color,
        breakdown: { socialHours, restrictiveHours, adaptiveHours, rules }
    };
};
