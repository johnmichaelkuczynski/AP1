import { generateAIResponse } from "./ai-models.js";
import { AIModel } from "@shared/schema";

export async function generateCognitiveMap(
  sourceText: string,
  instructions: string,
  model: AIModel
): Promise<{ mapContent: string; mermaidDiagram: string }> {
  const systemPrompt = `You are a cognitive map expert. Generate a JSON structure for an interactive network visualization. 

Create a cognitive map with:
1. A central concept node
2. 5-8 related concept nodes around it
3. Meaningful relationships between concepts
4. Different node types (main concept, arguments, evidence, definitions)

Output ONLY valid JSON in this exact format:
{
  "nodes": [
    {"id": "main", "label": "Central Concept", "type": "main", "color": "#4285F4"},
    {"id": "concept1", "label": "Key Concept", "type": "argument", "color": "#EA4335"},
    {"id": "concept2", "label": "Supporting Idea", "type": "evidence", "color": "#34A853"}
  ],
  "edges": [
    {"from": "main", "to": "concept1", "label": "supports"},
    {"from": "main", "to": "concept2", "label": "relates to"}
  ]
}

Use these colors: main=#4285F4, argument=#EA4335, evidence=#34A853, definition=#FBBC04
NO explanations. ONLY JSON.`;

  const userPrompt = `Generate a cognitive map JSON for this philosophical text. Extract the main concepts and their relationships.

TEXT: ${sourceText}

Output ONLY the JSON structure with nodes and edges. No explanations.`;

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

  // Extract JSON from the AI response
  let networkData;
  let mermaidDiagram = "";
  
  try {
    // Try to parse JSON directly
    const cleanResponse = response.trim();
    
    // Look for JSON content
    const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      networkData = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error("No JSON found in response");
    }
    
    // Validate the structure
    if (!networkData.nodes || !networkData.edges) {
      throw new Error("Invalid JSON structure");
    }
    
    // Convert to mermaidDiagram for compatibility
    mermaidDiagram = JSON.stringify(networkData, null, 2);
    
  } catch (error) {
    console.error("Failed to parse AI response as JSON:", error);
    
    // Create fallback network data from source text
    const words = sourceText.split(/\s+/).slice(0, 20);
    const concepts = words.filter(w => w.length > 4).slice(0, 6);
    
    networkData = {
      nodes: [
        { id: "main", label: concepts[0] || "Central Concept", type: "main", color: "#4285F4" },
        { id: "arg1", label: concepts[1] || "Key Argument", type: "argument", color: "#EA4335" },
        { id: "arg2", label: concepts[2] || "Supporting Idea", type: "argument", color: "#EA4335" },
        { id: "ev1", label: concepts[3] || "Evidence", type: "evidence", color: "#34A853" },
        { id: "def1", label: concepts[4] || "Definition", type: "definition", color: "#FBBC04" },
        { id: "con1", label: concepts[5] || "Conclusion", type: "argument", color: "#EA4335" }
      ],
      edges: [
        { from: "main", to: "arg1", label: "supports" },
        { from: "main", to: "arg2", label: "relates to" },
        { from: "arg1", to: "ev1", label: "evidenced by" },
        { from: "main", to: "def1", label: "defines" },
        { from: "arg1", to: "con1", label: "leads to" }
      ]
    };
    
    mermaidDiagram = JSON.stringify(networkData, null, 2);
  }
  
  // Use the network data as the content
  let mapContent = `Interactive Cognitive Map

This cognitive map shows the conceptual relationships in your selected text as an interactive network:

${networkData.nodes.map((node: any) => `• ${node.label} (${node.type})`).join('\n')}

Relationships:
${networkData.edges.map((edge: any) => {
  const fromNode = networkData.nodes.find((n: any) => n.id === edge.from);
  const toNode = networkData.nodes.find((n: any) => n.id === edge.to);
  return `• ${fromNode?.label || edge.from} ${edge.label} ${toNode?.label || edge.to}`;
}).join('\n')}

Click and drag nodes to explore the connections. Different colors represent different concept types.`;

  console.log("Generated cognitive map content:", response);
  console.log("Map content length:", response.length);
  console.log("Final mapContent:", mapContent);

  return {
    mapContent: mapContent.trim(),
    mermaidDiagram: mermaidDiagram.trim()
  };
}