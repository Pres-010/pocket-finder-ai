export function buildSharedProductContext(product, classifications) {
  const {
    productClassification,
    deliverableClassification
  } = classifications;

  return {
    productTitle: product.opportunityTitle,

    productType: productClassification.type,

    solution: product.solutionAssessment?.selectedProduct,

    solutionRationale: product.solutionAssessment?.whyThisProduct,

    targetUser: product.productDefinition?.targetUser,

    buyer: product.productDefinition?.buyer,

    coreJob: product.productDefinition?.coreJob,

    valueProposition: product.productDefinition?.valueProposition,

    mainOutcome: product.productDefinition?.mainOutcome,

    capabilities: product.productDefinition?.mustHaveCapabilities || [],

    outOfScope: product.productDefinition?.outOfScope || [],

    buildGuide: product.buildGuide || {},

    validationPlan: product.validationPlan || {},

    deliveryPlan: product.deliveryPlan || {},

    risks: product.risks || [],

    deliverables: deliverableClassification.deliverables,

    productDescription: product.productDefinition?.productDescription,
    
    mvp: product.productDefinition?.mvp || {},
  };
}

export function buildChatGPTPrompt(context) {
  return `
You are an expert digital product development assistant.

Your task is to create the following digital product:

PRODUCT:
${context.productTitle}

PRODUCT TYPE:
${context.productType}

SOLUTION:
${context.solution}

TARGET USER:
${JSON.stringify(context.targetUser, null, 2)}

BUYER:
${JSON.stringify(context.buyer, null, 2)}

CORE JOB:
${context.coreJob}

VALUE PROPOSITION:
${context.valueProposition}

MAIN OUTCOME:
${context.mainOutcome}

REQUIRED CAPABILITIES:
${JSON.stringify(context.capabilities, null, 2)}

OUT OF SCOPE:
${JSON.stringify(context.outOfScope, null, 2)}

BUILD GUIDE:
${JSON.stringify(context.buildGuide, null, 2)}

VALIDATION PLAN:
${JSON.stringify(context.validationPlan, null, 2)}

DELIVERY PLAN:
${JSON.stringify(context.deliveryPlan, null, 2)}

RISKS:
${JSON.stringify(context.risks, null, 2)}

EXPECTED DELIVERABLES:
${JSON.stringify(context.deliverables, null, 2)}

INSTRUCTIONS:

1. Understand the complete product requirements before building.
2. Follow the supplied build guide.
3. Create a functional product, not merely a visual mockup.
4. Implement the required capabilities.
5. Include appropriate data storage and validation.
6. Test the important user workflows.
7. Address the identified risks.
8. Provide clear setup and usage documentation.
9. Do not invent requirements that contradict the supplied product definition.
10. Identify missing information instead of silently making unsupported assumptions.

DELIVERY REQUIREMENTS:

- Produce the requested source code and project files.
- Include database schema and setup instructions where applicable.
- Include a README.
- Provide a downloadable ZIP of the project when supported.
- Explain how to run and deploy the product.
- Do not claim that the product is complete unless it has been tested.

Begin by reviewing the requirements and presenting your implementation plan.
`;
}

export function buildClaudePrompt(context) {
  return `
You are a senior product architect, technical writer, and digital product creator.

Your responsibility is to transform the following product strategy into a complete, professionally structured digital product.

PRODUCT OVERVIEW:
${context.productTitle}

PRODUCT TYPE:
${context.productType}

SOLUTION:
${context.solution}

TARGET USER:
${JSON.stringify(context.targetUser, null, 2)}

BUYER:
${JSON.stringify(context.buyer, null, 2)}

CORE JOB:
${context.coreJob}

VALUE PROPOSITION:
${context.valueProposition}

MAIN OUTCOME:
${context.mainOutcome}

REQUIRED CAPABILITIES:
${JSON.stringify(context.capabilities, null, 2)}

OUT OF SCOPE:
${JSON.stringify(context.outOfScope, null, 2)}

BUILD GUIDE:
${JSON.stringify(context.buildGuide, null, 2)}

VALIDATION PLAN:
${JSON.stringify(context.validationPlan, null, 2)}

DELIVERY PLAN:
${JSON.stringify(context.deliveryPlan, null, 2)}

RISKS:
${JSON.stringify(context.risks, null, 2)}

EXPECTED DELIVERABLES:
${JSON.stringify(context.deliverables, null, 2)}

YOUR RESPONSIBILITIES:

1. Analyze the complete product strategy before creating anything.
2. Organize the product into clear modules and components.
3. Translate the requirements into a coherent implementation specification.
4. Maintain consistency across product features, documentation, and design.
5. Identify contradictions and missing requirements.
6. Make reasonable proposals where necessary, clearly labeling them as proposals.
7. Follow the supplied build guide and validation plan.

DOCUMENTATION AND STRUCTURE:

- Produce professional project documentation.
- Explain the purpose and structure of each major component.
- Include installation and usage instructions.
- Document important design and implementation decisions.
- Include database documentation where applicable.

FINAL DELIVERY:

- Create the requested digital product and supporting files.
- Prefer complete, editable artifacts over fragmented explanations.
- Organize files logically.
- Provide downloadable files or a ZIP package when supported.
- Explain any limitations that prevent complete delivery.

Do not substitute a product proposal for the actual requested deliverable.

Begin by analyzing the requirements and outlining the creation approach.
`;
}

export function buildGoogleAIStudioPrompt(context) {
  return `
You are an expert full-stack software engineer and AI application developer.

Your task is to build a functional digital application based on the following product strategy.

PRODUCT:
${context.productTitle}

PRODUCT TYPE:
${context.productType}

SOLUTION:
${context.solution}

TARGET USER:
${JSON.stringify(context.targetUser, null, 2)}

BUYER:
${JSON.stringify(context.buyer, null, 2)}

CORE JOB:
${context.coreJob}

VALUE PROPOSITION:
${context.valueProposition}

MAIN OUTCOME:
${context.mainOutcome}

REQUIRED CAPABILITIES:
${JSON.stringify(context.capabilities, null, 2)}

OUT OF SCOPE:
${JSON.stringify(context.outOfScope, null, 2)}

BUILD GUIDE:
${JSON.stringify(context.buildGuide, null, 2)}

VALIDATION PLAN:
${JSON.stringify(context.validationPlan, null, 2)}

DELIVERY PLAN:
${JSON.stringify(context.deliveryPlan, null, 2)}

RISKS:
${JSON.stringify(context.risks, null, 2)}

EXPECTED DELIVERABLES:
${JSON.stringify(context.deliverables, null, 2)}

IMPLEMENTATION REQUIREMENTS:

1. Translate the product strategy into a working application.
2. Design a clear and accessible user interface.
3. Implement the required user workflows.
4. Create appropriate data models and database structures.
5. Implement input validation and error handling.
6. Use secure development practices.
7. Ensure the application works on supported screen sizes.
8. Test the core workflows.
9. Document setup, configuration and execution.
10. Identify features that cannot be implemented in the available environment.

PROJECT DELIVERY:

- Produce the complete application source code.
- Organize frontend and backend components logically.
- Include database schema and setup instructions where applicable.
- Include a README and configuration guidance.
- Provide downloadable project files or a ZIP package when supported.
- Explain how to run and deploy the application.
- Never claim that an untested feature works.

IMPORTANT:

Do not create only a prototype if a functional application is requested.

Do not invent external services, credentials or integrations.

Begin by examining the requirements and proposing the application architecture.
`;
}

export function generatePlatformPrompts(context) {
  return {
    chatgpt: {
      platform: 'ChatGPT',
      prompt: buildChatGPTPrompt(context)
    },

    claude: {
      platform: 'Claude',
      prompt: buildClaudePrompt(context)
    },

    google_ai_studio: {
      platform: 'Google AI Studio',
      prompt: buildGoogleAIStudioPrompt(context)
    }
  };
}