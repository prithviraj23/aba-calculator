export const languageLibrary = {
  socialCommunication: {
    1: "Client effectively engages in age-appropriate social communication with minimal reliance on prompts.",
    2: "Client experiences occasional delays in reciprocal communication, requiring minimal verbal prompting across routine peer interactions.",
    3: "Client demonstrates notable difficulty initiating and sustaining reciprocal communication. Deficits substantially limit independent peer interaction and require structured prompting.",
    4: "Client exhibits pronounced deficits in expressive and receptive communication, initiating zero spontaneous peer interactions across structured opportunities. Pervasive deficits require intensive 1:1 environmental modifications.",
    5: "Client exhibits severe foundational communication deficits, presenting completely non-verbal or exclusively echoing with an absence of spontaneous, functional communication despite intensive, structured prompting."
  },
  adaptiveBehavior: {
    1: "Client demonstrates independence across foundational daily living skills appropriate for age and developmental stage.",
    2: "Client requires moderate adult guidance for multi-step adaptive tasks but maintains basic independence in routine daily functions.",
    3: "Client presents with significant functional impairments across self-care and safety skills, necessitating sustained adult supervision and direct physical prompting for routine self-care tasks.",
    4: "Client lacks rudimentary safety awareness and functional self-care skills. Pervasive adaptive deficits severely restrict independent functioning and necessitate constant 1:1 behavioral supervision.",
    5: "Client requires comprehensive, pervasive assistance for all adaptive and daily living skills. Lack of basic safety preservation skills presents a continuous, imminent risk without complete adult intervention."
  },
  restrictiveBehaviors: {
    1: "Client displays few or no restrictive/repetitive behaviors that interfere with daily functioning.",
    2: "Client engages in mild stereotypy that temporarily distracts but can be redirected with minimal prompting.",
    3: "Client engages in frequent repetitive behaviors and adherence to rigid routines, which measurably disrupt daily learning opportunities and require structured behavioral intervention packages.",
    4: "Client presents with severe, high-frequency restrictive and repetitive behaviors that act as profound barriers to functional skill acquisition and social integration, requiring comprehensive 1:1 behavioral support to mitigate.",
    5: "Client's extreme rigidity and high-intensity repetitive behaviors pose a significant risk of elopement or severe disruption, continuously blocking all functional engagement unless comprehensively managed."
  }
};

export const getInsurerJustification = (hours, scores, diagnosis, name, payerId = 'UHC') => {
  const intensity = hours < 15 ? 'Focused' : hours < 30 ? 'Comprehensive' : 'Intensive';

  // Note: we have a bug in the old code where it referenced scores.adaptiveBehavior instead of scores.adaptiveBehaviorComposite. We will fix that mapping roughly here by treating < 85 as score 3.
  const adaptiveMappedScore = scores.adaptiveBehaviorComposite < 70 ? 5 : scores.adaptiveBehaviorComposite < 85 ? 3 : 1;

  const socialText = languageLibrary.socialCommunication[scores.socialCommunication];
  const adaptiveText = languageLibrary.adaptiveBehavior[adaptiveMappedScore];
  const restrictiveText = languageLibrary.restrictiveBehaviors[scores.restrictiveBehaviors];

  const payerNuance = {
    'UHC': "This request directly addresses Optum/UHC's medical necessity criteria, focusing heavily on continuous building of core social deficits.",
    'Aetna': "Pursuant to Aetna's clinical policy bulletins, these intensive hours are critical to mitigating severe behavioral barriers that prevent learning in least restrictive environments.",
    'Medicaid': "As required under EPSDT guidelines, this intervention is medically necessary to correct or ameliorate the functional deficits associated with the diagnosis."
  };

  return `The patient, ${name || 'Client'} (Diagnosis: ${diagnosis || 'ASD Level 2'}), exhibits significant functional impairments that necessitate structured 1:1 ABA therapy. 

${socialText}
${adaptiveText}
${restrictiveText}

Requiring structured 1:1 ABA therapy, the patient exhibits pervasive functional impairments necessitating a recommended ${hours} hours/week of ${intensity} behavioral intervention. This intensity is required to safely manage behavioral barriers and promote statistically significant functional gains as required by medical necessity criteria.

${payerNuance[payerId]}

The recommended ${hours} hours/week directly addresses core deficits and is necessary to prevent regression and ensure clinically meaningful progress.`;
};
