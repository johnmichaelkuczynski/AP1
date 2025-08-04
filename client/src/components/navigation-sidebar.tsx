import { ScrollArea } from "@/components/ui/scroll-area";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on the actual book structure with proper parts and chapters
const createTableOfContents = () => {
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [
    // PART 1 - The Analysis of Analysis
    { id: "part-1", title: "PART 1: The Analysis of Analysis", level: 0 },
    { id: "section-1", title: "Chapter 1: Analytic Philosophy as Logical Analysis", level: 1 },
    { id: "section-30", title: "Chapter 2: Properties and Non-Spatiotemporal Existence", level: 1 },
    { id: "section-37", title: "Chapter 3: What Are Propositions and What Is Truth?", level: 1 },
    
    // PART 2 - Language and Thought (placeholder for now)
    { id: "part-2", title: "PART 2: Language and Thought", level: 0 },
    { id: "section-44", title: "Chapter 4: What Is a Language?", level: 1 },
    { id: "section-55", title: "Chapter 5: Do We Think in Words?", level: 1 },
    { id: "section-65", title: "Chapter 6: Russell's Improvements on Frege's Work", level: 1 },
    
    // PART 3 - Knowledge and Inductive Inference
    { id: "part-3", title: "PART 3: Knowledge and Inductive Inference", level: 0 },
    { id: "section-75", title: "Chapter 7: Mathematical Logic", level: 1 },
    { id: "section-85", title: "Chapter 8: Literal Meaning and Cognitive Content", level: 1 },
    { id: "section-95", title: "Chapter 9: Putnam's Insight and Burge's Blunder", level: 1 },
    
    // PART 4 - Knowledge and Reality (placeholder for now)
    { id: "part-4", title: "PART 4: Knowledge and Reality", level: 0 },
    { id: "section-105", title: "Chapter 10: Knowledge", level: 1 },
    { id: "section-115", title: "Chapter 11: Cartesian Skepticism and the Birth of Epistemology", level: 1 },
    { id: "section-125", title: "Chapter 12: Skepticism and the Justification of Inductive Inference", level: 1 },
    { id: "section-135", title: "Chapter 13: Empiricism and Its Limits", level: 1 },
    { id: "section-145", title: "Chapter 14: Determinism, Randomness, and Unpredictability", level: 1 },
    { id: "section-155", title: "Chapter 15: The Compatibilist Conception of Freedom", level: 1 },
    { id: "section-165", title: "Chapter 16: Personal and Objectual Identity", level: 1 },
    { id: "section-175", title: "Chapter 17: Causality", level: 1 },
    { id: "section-185", title: "Chapter 18: Modality and Non-Existence", level: 1 },
    
    // PART 5 - Ethics and Religion
    { id: "part-5", title: "PART 5: Ethics and Religion", level: 0 },
    { id: "section-195", title: "Chapter 19: Ethics", level: 1 },
    { id: "section-205", title: "Chapter 20: Emotivism", level: 1 },
    { id: "section-215", title: "Chapter 21: Moral Conventionalism and Moral Nihilism", level: 1 },
    { id: "section-225", title: "Chapter 22: Self-Interest and Morality", level: 1 },
    { id: "section-235", title: "Chapter 23: Kant's Ethics", level: 1 },
    { id: "section-245", title: "Chapter 24: Free Will", level: 1 },
    { id: "section-255", title: "Chapter 25: Religion", level: 1 },
    { id: "section-265", title: "Chapter 26: Philosophy of Science", level: 1 },
    { id: "section-270", title: "Chapter 27: Contemporary Issues", level: 1 },
    
    // Appendices
    { id: "section-271", title: "Appendix 1: Formal Logic", level: 0 },
    { id: "section-273", title: "Appendix 2: Glossary and Technical Terms", level: 0 }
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
                  className={`block w-full text-left px-2 py-1.5 text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 rounded transition-colors ${
                    entry.level === 0 && entry.id.startsWith('part-') ? 'font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 mb-1' :
                    entry.level === 0 ? 'font-semibold text-slate-800 dark:text-slate-200' : 
                    entry.level === 1 ? 'pl-4 text-slate-700 dark:text-slate-300 font-normal' : 
                    'pl-6 text-slate-700 dark:text-slate-300 font-normal'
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
