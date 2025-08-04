import React, { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, FileText, Loader2, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AIModel, CognitiveMap } from "@shared/schema";
import { Network } from "vis-network";
import { DataSet } from "vis-data";

interface CognitiveMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceText: string;
  chunkIndex?: number | null;
  selectedModel?: AIModel;
}

export default function CognitiveMapModal({ 
  isOpen, 
  onClose, 
  sourceText, 
  chunkIndex,
  selectedModel: defaultModel = "openai"
}: CognitiveMapModalProps) {
  const [currentMap, setCurrentMap] = useState<CognitiveMap | null>(null);
  const [networkInstance, setNetworkInstance] = useState<Network | null>(null);
  const networkRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Auto-generate on open
  React.useEffect(() => {
    if (isOpen && sourceText && !currentMap) {
      handleGenerate();
    }
  }, [isOpen, sourceText, currentMap]);

  const generateMapMutation = useMutation({
    mutationFn: async (data: { sourceText: string; instructions: string; model: AIModel; chunkIndex?: number }) => {
      const response = await fetch("/api/generate-cognitive-map", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log("Raw API response:", result);
      return result;
    },
    onSuccess: (response: any) => {
      console.log("Cognitive map response:", response);
      console.log("Cognitive map data:", response.cognitiveMap);
      if (response.cognitiveMap && response.cognitiveMap.mapContent) {
        setCurrentMap(response.cognitiveMap);
        toast({
          title: "Cognitive Map Generated",
          description: "Your cognitive map has been created successfully!",
        });
      } else {
        toast({
          title: "Generation Issue",
          description: "The cognitive map was generated but appears to be empty. Please try again.",
          variant: "destructive"
        });
      }
    },
    onError: (error: any) => {
      console.error("Cognitive map generation failed:", error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate cognitive map. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleGenerate = () => {
    const defaultInstructions = "Read the selected text and output a concept map of the main thesis, logical dependencies, key definitions, and conceptual relationships. Structure the output as a hierarchy or dependency tree in text form (e.g., Thesis → Sub-claims → Premises → Definitions).";
    
    generateMapMutation.mutate({
      sourceText: sourceText,
      instructions: defaultInstructions,
      model: defaultModel,
      chunkIndex: chunkIndex ?? undefined,
    });
  };

  const downloadAsText = () => {
    if (!currentMap) return;
    
    const content = `Cognitive Map Generated from Text\n\n${currentMap.mapContent}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cognitive-map-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Create interactive network visualization
  useEffect(() => {
    if (currentMap?.mermaidDiagram && networkRef.current && isOpen) {
      try {
        // Parse the JSON network data from mermaidDiagram
        const networkData = JSON.parse(currentMap.mermaidDiagram);
        
        // Create vis-network datasets
        const nodes = new DataSet(networkData.nodes.map((node: any) => ({
          id: node.id,
          label: node.label,
          color: {
            background: node.color,
            border: node.color,
            highlight: {
              background: node.color,
              border: '#000000'
            }
          },
          font: {
            color: '#ffffff',
            size: 14,
            face: 'Arial'
          },
          shape: 'circle',
          size: node.type === 'main' ? 30 : 20,
          borderWidth: 2
        })));

        const edges = new DataSet(networkData.edges.map((edge: any) => ({
          from: edge.from,
          to: edge.to,
          label: edge.label,
          font: { 
            size: 12, 
            color: '#666666',
            strokeWidth: 0.5,
            strokeColor: '#ffffff'
          },
          color: {
            color: '#666666',
            highlight: '#333333'
          },
          smooth: {
            type: 'continuous',
            roundness: 0.3
          }
        })));

        // Network options
        const options = {
          physics: {
            enabled: true,
            stabilization: { iterations: 100 },
            barnesHut: {
              gravitationalConstant: -2000,
              centralGravity: 0.1,
              springLength: 100,
              springConstant: 0.04,
              damping: 0.09
            }
          },
          layout: {
            improvedLayout: true
          },
          interaction: {
            dragNodes: true,
            dragView: true,
            zoomView: true,
            hover: true
          },
          nodes: {
            chosen: {
              node: function(values: any, id: any, selected: any, hovering: any) {
                values.size = values.size * 1.2;
              }
            }
          },
          edges: {
            chosen: {
              edge: function(values: any, id: any, selected: any, hovering: any) {
                values.width = 3;
              }
            }
          }
        };

        // Create network
        if (networkInstance) {
          networkInstance.destroy();
        }
        
        const data = { nodes: nodes as any, edges: edges as any };
        const network = new Network(networkRef.current, data, options);
        setNetworkInstance(network);

        // Add click event listener
        network.on("click", function (params) {
          if (params.nodes.length > 0) {
            const nodeId = params.nodes[0];
            const node = networkData.nodes.find((n: any) => n.id === nodeId);
            if (node) {
              toast({
                title: node.label,
                description: `Type: ${node.type}`,
                duration: 2000
              });
            }
          }
        });

      } catch (error) {
        console.error("Failed to create network visualization:", error);
      }
    }

    return () => {
      if (networkInstance) {
        networkInstance.destroy();
      }
    };
  }, [currentMap, isOpen, networkInstance]);

  const renderInteractiveNetwork = () => {
    if (!currentMap?.mermaidDiagram) return null;
    
    return (
      <div className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Interactive Cognitive Map</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (networkInstance) {
                networkInstance.fit({ animation: true });
              }
            }}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset View
          </Button>
        </div>
        <div 
          ref={networkRef}
          className="border rounded-lg bg-white dark:bg-slate-900"
          style={{ width: "100%", height: "500px" }}
        />
        <div className="mt-4 text-sm text-muted-foreground">
          Click and drag nodes to explore relationships. Hover over nodes for details.
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Generate Cognitive Map</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {generateMapMutation.isPending ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 mb-4 animate-spin" />
              <p className="text-lg font-medium">Generating Cognitive Map...</p>
              <p className="text-sm text-muted-foreground">Analyzing selected text and creating concept map</p>
            </div>
          ) : currentMap ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Cognitive Map Result</h3>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={downloadAsText}>
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => {
                    setCurrentMap(null);
                    handleGenerate();
                  }}>
                    Generate New Map
                  </Button>
                </div>
              </div>

              <ScrollArea className="h-96">
                <Card className="p-4">
                  <h4 className="font-medium mb-3">Concept Map</h4>
                  <div className="whitespace-pre-wrap text-sm">
                    {currentMap?.mapContent}
                  </div>
                </Card>
                
                {renderInteractiveNetwork()}
              </ScrollArea>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-lg font-medium mb-2">No cognitive map generated</p>
              <p className="text-sm text-muted-foreground mb-4">Please try again</p>
              <Button onClick={handleGenerate}>
                Try Again
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}