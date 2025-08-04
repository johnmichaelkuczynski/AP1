import { ScrollArea } from "@/components/ui/scroll-area";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on the actual content structure of "What Are Propositions and What Is Truth?"
const createTableOfContents = () => {
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [
    // Main chapter and sections based on the actual content
    { id: "intro", title: "Chapter 3: What Are Propositions and What Is Truth?", level: 0 },
    
    // Section 1: Core theory
    { id: "section-37", title: "1.0 Propositions as sets of properties", level: 1 },
    { id: "section-37-1", title: "1.1 The Argument", level: 2 },
    { id: "section-38", title: "1.2 The unity of the proposition", level: 2 },
    { id: "section-38-1", title: "1.3 More on the decomposition of propositions", level: 2 },
    { id: "section-38-2", title: "1.4 Another desideratum satisfied", level: 2 },
    
    // Section 2: Complex propositions
    { id: "section-39", title: "2.0 Molecular propositions", level: 1 },
    { id: "section-39-1", title: "2.1 Existence-claims", level: 2 },
    { id: "section-40", title: "2.2 Negative non-quantified propositions", level: 2 },
    
    // Section 3: Reference and existence
    { id: "section-39-2", title: "3.0 Direct reference and non-existent objects", level: 1 },
    
    // Section 4: Advanced analysis
    { id: "section-40-1", title: "4.0 Quantified propositions revisited", level: 1 },
    { id: "section-40-2", title: "4.1 Non-quantified molecular propositions", level: 2 },
    
    // Section 5: Alternative theories
    { id: "section-41", title: "5.0 The Russell-Kaplan-Salmon analysis", level: 1 },
    { id: "section-41-1", title: "5.1 Problems with this view", level: 2 },
    { id: "section-42", title: "5.2 Propositions as sets of consequences", level: 2 },
    { id: "section-42-1", title: "5.3 The possible worlds approach", level: 2 }
  ];
  
  return tableOfContents;
};

const tableOfContents = createTableOfContents();



export default function NavigationSidebar() {
  const handleNavClick = (id: string) => {
    console.log(`Clicking navigation item: ${id}`);
    
    // First try to find exact ID match
    let element = document.getElementById(id);
    console.log(`Found element by ID: ${!!element}`);
    
    // If not found by exact ID, try to find the section by searching for its content
    if (!element) {
      // Find the corresponding section in the book content
      const section = paperContent.sections.find((s: any) => s.id === id);
      if (section) {
        console.log(`Searching for section: ${section.title}`);
        
        // Find all elements in the document content area
        const contentArea = document.querySelector('[data-document-content]');
        if (contentArea) {
          const allElements = contentArea.querySelectorAll('h1, h2, h3, h4, h5, h6, p');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i];
            const textContent = el.textContent || '';
            
            // Look for elements that contain the section title or beginning of content
            if ((textContent.includes(section.title) || 
                 textContent.includes(section.content.substring(0, 50))) && 
                textContent.length > 20) {
              element = el as HTMLElement;
              console.log(`Found element by content search: ${el.tagName} - ${textContent.substring(0, 50)}...`);
              break;
            }
          }
        }
      }
    }
    
    if (element) {
      console.log(`Scrolling to element: ${element.tagName}#${element.id || 'no-id'}`);
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      
      // Add a temporary highlight to show the user where they landed
      element.style.backgroundColor = '#fef3c7';
      setTimeout(() => {
        element.style.backgroundColor = '';
      }, 2000);
    } else {
      console.log(`No element found for navigation ID: ${id}`);
    }
  };

  return (
    <aside className="w-48 bg-card shadow-sm border-r border-border sticky top-16 h-[calc(100vh-160px)]">
      <div className="p-3 h-full flex flex-col">
        <h3 className="font-inter font-semibold text-sm text-foreground mb-3 flex-shrink-0">
          Table of Contents
        </h3>
        <ScrollArea className="flex-1 h-full">
          <div className="pr-2">
            <nav className="space-y-1">
              {tableOfContents.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => handleNavClick(entry.id)}
                  className={`block w-full text-left px-2 py-1.5 text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 rounded transition-colors font-normal ${
                    entry.level === 0 ? 'text-slate-800 dark:text-slate-200' : 
                    entry.level === 1 ? 'pl-4 text-slate-700 dark:text-slate-300' : 
                    'pl-6 text-slate-700 dark:text-slate-300'
                  }`}
                  title={entry.title}
                >
                  <span className="block text-xs leading-tight whitespace-normal">
                    {entry.title}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </ScrollArea>
      </div>
    </aside>
  );
}
