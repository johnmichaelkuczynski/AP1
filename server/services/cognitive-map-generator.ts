import { generateAIResponse } from "./ai-models.js";
import { AIModel } from "@shared/schema";

export async function generateCognitiveMap(
  sourceText: string,
  instructions: string,
  model: AIModel
): Promise<{ mapContent: string; mermaidDiagram: string }> {
  const systemPrompt = `You are a Mermaid diagram expert. Generate ONLY Mermaid mindmap syntax code. DO NOT include any text explanations, outlines, or descriptions.

STRICT REQUIREMENTS:
1. Output MUST start with "mindmap" 
2. Use mindmap syntax with central root and radial branches
3. NO text before or after the diagram code
4. NO explanations or descriptions

Example format you MUST follow:
mindmap
  root((Central Topic))
    Key Concept 1
      Detail A
      Detail B
    Key Concept 2  
      Evidence X
      Evidence Y
    Key Concept 3
      Example 1
      Example 2

Your response must be ONLY the mindmap code starting with "mindmap" - nothing else.`;

  const userPrompt = `Generate ONLY Mermaid mindmap code for this text. Start with "mindmap" and create a visual mind map.

TEXT: ${sourceText}

OUTPUT FORMAT REQUIRED:
mindmap
  root((Main Topic))
    Branch 1
      Sub-item
    Branch 2  
      Sub-item

NO explanations. ONLY the mindmap code.`;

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

  // Extract only the mindmap code from response
  let mermaidDiagram = response.trim();
  
  // Remove any text before "mindmap"
  const mindmapIndex = response.indexOf('mindmap');
  if (mindmapIndex !== -1) {
    mermaidDiagram = response.substring(mindmapIndex).trim();
  }
  
  // Remove any text after the mindmap diagram ends
  const lines = mermaidDiagram.split('\n');
  let diagramLines = [];
  let inDiagram = false;
  
  for (const line of lines) {
    if (line.trim().startsWith('mindmap')) {
      inDiagram = true;
    }
    if (inDiagram) {
      diagramLines.push(line);
      // Stop if we hit text that's not part of the diagram
      if (line.trim() && !line.startsWith(' ') && !line.startsWith('\t') && !line.includes('mindmap') && !line.includes('root') && !line.includes('((')) {
        break;
      }
    }
  }
  
  mermaidDiagram = diagramLines.join('\n').trim();
  
  // If still no proper mindmap, create one based on the text
  if (!mermaidDiagram.includes('mindmap')) {
    // Create a basic mindmap structure from the source text
    const words = sourceText.split(/\s+/).slice(0, 20); // Take first 20 words
    const concepts = words.filter(w => w.length > 4).slice(0, 6); // Filter meaningful words
    
    mermaidDiagram = `mindmap
  root((${concepts[0] || 'Philosophy'}))
    ${concepts[1] || 'Argument 1'}
      Evidence
      Analysis
    ${concepts[2] || 'Argument 2'}
      Examples
      Implications
    ${concepts[3] || 'Key Concept'}
      Definition
      Application
    ${concepts[4] || 'Conclusion'}
      Summary
      Significance`;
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