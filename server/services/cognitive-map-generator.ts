import { generateAIResponse } from "./ai-models.js";
import { AIModel } from "@shared/schema";

export async function generateCognitiveMap(
  sourceText: string,
  instructions: string,
  model: AIModel
): Promise<{ mapContent: string; mermaidDiagram: string }> {
  const systemPrompt = `You are an expert at creating VISUAL COGNITIVE MAPS - true mind maps with visual relationships, not boring outlines. Your task is to create an engaging visual concept map using Mermaid diagrams.

CRITICAL REQUIREMENTS:
1. DO NOT create text outlines or hierarchical lists
2. Create a VISUAL MIND MAP using Mermaid flowchart syntax with:
   - Central concept in the middle
   - Related concepts branching out radially
   - Different colors for different types of concepts
   - Visual connections showing relationships

3. Use this Mermaid structure for a proper mind map:
   - mindmap for true mind maps OR
   - flowchart with radial/circular layout
   - Color coding: :::className for different concept types
   - Multiple connection types (arrows, lines)

4. Concept categories to include:
   - MAIN IDEA (center, large, distinctive color)
   - KEY ARGUMENTS (major branches, bold colors)
   - SUPPORTING EVIDENCE (smaller branches)
   - DEFINITIONS (special color/shape)
   - EXAMPLES (different style)
   - COUNTERARGUMENTS (distinct styling)

5. ONLY provide the Mermaid diagram code - no text explanations or outlines.

6. Use colors and styling:
   classDef mainIdea fill:#ff6b6b,stroke:#d63031,stroke-width:4px,color:#fff
   classDef argument fill:#4ecdc4,stroke:#00b894,stroke-width:3px,color:#fff
   classDef evidence fill:#45b7d1,stroke:#0984e3,stroke-width:2px,color:#fff
   classDef definition fill:#96ceb4,stroke:#00b894,stroke-width:2px
   classDef example fill:#feca57,stroke:#e17055,stroke-width:2px`;

  const userPrompt = `Create a VISUAL MIND MAP for this philosophical text. Use Mermaid mindmap or flowchart syntax to create a proper visual concept map with colors and visual relationships.

ADDITIONAL INSTRUCTIONS: ${instructions}

TEXT TO ANALYZE:
${sourceText}

Respond with ONLY the Mermaid diagram code. Start with either "mindmap" or "flowchart TD". Include proper styling with classDef and apply classes to nodes. Make it visually engaging with colors and clear relationships.`;

  let response: string;

  try {
    // Use generateAIResponse with selected text context
    response = await generateAIResponse(model, userPrompt, true, [], sourceText);
  } catch (error) {
    console.error(`Error with ${model} model:`, error);
    // Fallback to OpenAI if the selected model fails
    try {
      response = await generateAIResponse("openai", userPrompt, true, [], sourceText);
    } catch (fallbackError) {
      console.error("Fallback to OpenAI also failed:", fallbackError);
      throw new Error("Failed to generate cognitive map with all available models");
    }
  }

  // Clean the response to extract just the Mermaid diagram
  let mermaidDiagram = response.trim();
  
  // Remove any unwanted text before the diagram
  const mermaidMatch = response.match(/(mindmap|flowchart[\s\S]*)/i);
  if (mermaidMatch) {
    mermaidDiagram = mermaidMatch[0].trim();
  }
  
  // If no proper diagram found, create a fallback visual mind map
  if (!mermaidDiagram.includes('mindmap') && !mermaidDiagram.includes('flowchart')) {
    mermaidDiagram = `mindmap
  root((Central Concept))
    Key Argument 1
      Supporting Evidence
      Examples
    Key Argument 2
      Counter-evidence
      Analysis
    Definitions
      Term A
      Term B
    Implications
      Practical
      Theoretical`;
  }
  
  // Use the diagram as the content for display
  let mapContent = `Visual Cognitive Map Generated

This is an interactive visual mind map showing the conceptual relationships in the selected text. The diagram below displays:

• Central concepts in the middle
• Related ideas branching outward
• Different colors for different types of concepts
• Visual connections showing logical relationships

The mind map provides a spatial representation of the philosophical arguments and their interconnections.`;

  console.log("Generated cognitive map content:", response);
  console.log("Map content length:", response.length);
  console.log("Final mapContent:", mapContent);

  return {
    mapContent: mapContent.trim(),
    mermaidDiagram: mermaidDiagram.trim()
  };
}