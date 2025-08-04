import { ScrollArea } from "@/components/ui/scroll-area";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on the actual book structure with 27 chapters + 2 appendices
const createTableOfContents = () => {
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [
    // Main chapters - based on actual content structure found in the text
    { id: "section-1", title: "Chapter 1: Analytic Philosophy as Logical Analysis", level: 0 },
    { id: "section-30", title: "Chapter 2: Properties and Non-Spatiotemporal Existence", level: 0 },
    { id: "section-37", title: "Chapter 3: What Are Propositions and What Is Truth?", level: 0 },
    { id: "section-44", title: "Chapter 4: What Is a Language?", level: 0 },
    { id: "section-55", title: "Chapter 5: Wittgenstein's Later Philosophy", level: 0 },
    { id: "section-65", title: "Chapter 6: Russell's Improvements on Frege's Work", level: 0 },
    { id: "section-75", title: "Chapter 7: Mathematical Logic", level: 0 },
    { id: "section-85", title: "Chapter 8: Existence and Non-Existence", level: 0 },
    { id: "section-95", title: "Chapter 9: Reference and Meaning", level: 0 },
    { id: "section-105", title: "Chapter 10: Knowledge", level: 0 },
    { id: "section-115", title: "Chapter 11: Mind and Body", level: 0 },
    { id: "section-125", title: "Chapter 12: Perception and Reality", level: 0 },
    { id: "section-135", title: "Chapter 13: Empiricism and Its Limits", level: 0 },
    { id: "section-145", title: "Chapter 14: Causation", level: 0 },
    { id: "section-155", title: "Chapter 15: Personal Identity", level: 0 },
    { id: "section-165", title: "Chapter 16: Objects and Their Properties", level: 0 },
    { id: "section-175", title: "Chapter 17: Time and Change", level: 0 },
    { id: "section-185", title: "Chapter 18: Modality and Non-Existence", level: 0 },
    { id: "section-195", title: "Chapter 19: Truth and Meaning", level: 0 },
    { id: "section-205", title: "Chapter 20: Emotivism", level: 0 },
    { id: "section-215", title: "Chapter 21: Moral Realism", level: 0 },
    { id: "section-225", title: "Chapter 22: Political Philosophy", level: 0 },
    { id: "section-235", title: "Chapter 23: Aesthetics", level: 0 },
    { id: "section-245", title: "Chapter 24: Free Will", level: 0 },
    { id: "section-255", title: "Chapter 25: Religion", level: 0 },
    { id: "section-265", title: "Chapter 26: Philosophy of Science", level: 0 },
    { id: "section-270", title: "Chapter 27: Contemporary Issues", level: 0 },
    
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
