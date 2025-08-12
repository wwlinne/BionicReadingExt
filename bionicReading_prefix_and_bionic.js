/**
 * Info: A bionic reading app for the German language
 * Author: Lin and Fu
 * Create Date: May 26, 2025
 * Update Date: Aug 12, 2025
 */

/**
 * Full German prefix list for bolding
 */
const germanPrefixes = [
  "ab", "an", "auf", "aus", "be", "bei", "dar", "durch", "ein", "emp", "empor", "ent", "entgegen", "entlang",
  "er", "fehl", "fest", "fort", "ge", "gegen", "gleich", "her", "herab", "heran", "herauf", "heraus",
  "herbei", "herüber", "herum", "herunter", "hin", "hinab", "hinan", "hinauf", "hinaus", "hinbei",
  "hindurch", "hinein", "hinter", "hinüber", "hinunter", "los", "miss", "mit", "nach", "nieder", "preis",
  "statt", "teil", "über", "um", "unter", "ur", "ver", "voll", "vor", "weg", "weiter", "wider",
  "wieder", "zu", "zurück", "zusammen", "zwischen"
];

/**
 * 1.Logic FUNCTIONS
 */

/**
 * Check if a word starts with a known German prefix.
 */
function hasKnownPrefix(word) {
        return germanPrefixes.some(prefix => word.toLowerCase().startsWith(prefix));
  }

/**
 * Rule 1: Konversion
 * Bold the first 50% of the word.
 */
function processConversionWord(word) {
  const boldLength = Math.ceil(word.length * 0.5);
  return `<b>${word.substring(0, boldLength)}</b>${word.substring(boldLength)}`;
}

/**
 * Rule 2: Derivation
 * Level Up: Derived Word - bold prefix, then apply bionic reading to the rest
 * Fallback: if no prefix found, just apply bionic rule to full word
 */
function processDerivedWord(word) {
  const lowerWord = word.toLowerCase();
  for (let prefix of germanPrefixes.sort((a, b) => b.length - a.length)) {
    if (lowerWord.startsWith(prefix)) {
      const prefixPart = word.substring(0, prefix.length);
      const rest = word.substring(prefix.length);
      const boldLength = Math.ceil(rest.length * 0.5);
      const bionicRest = `<b>${rest.substring(0, boldLength)}</b>${rest.substring(boldLength)}`;
      return `<b>${prefixPart}</b>${bionicRest}`;
    }
  }
  const boldLength = Math.ceil(word.length * 0.5);
  return `<b>${word.substring(0, boldLength)}</b>${word.substring(boldLength)}`;
}

  /**
   * Rule 3: Komposition
   * Bold each component of a compound word, separated by hyphens.
   */
  function processCompoundWord(word) {
    const parts = word.split("-");
    const processedParts = parts.map(part => {
      const boldLength = Math.ceil(part.length * 0.5);
      return `<b>${part.substring(0, boldLength)}</b>${part.substring(boldLength)}`;
    });
    return processedParts.join("-");
  }
  
  /**
   * Main word-processing function:
   *  - If the word is a compound (contains a hyphen), process accordingly.
   *  - Else if it begins with a known prefix, treat it as derived.
   *  - Otherwise, treat it as a conversion.
   */
  function processWord(word) {
    if (word.includes("-")) {
      return processCompoundWord(word);
    }
    if (hasKnownPrefix(word)) {
      return processDerivedWord(word);
    }
    return processConversionWord(word);
  }
  
  /**
   * 2. TEXT TRANSFORMATION LOGIC
   */

  /**
   * Transform raw text by applying the bionic reading logic to each word.
   * Modify regex if necessary to better capture German letters (e.g., umlauts)
   */
  function transformTextNodeContent(text) {
    const wordRegex = /\b\w+\b/g;
    return text.replace(wordRegex, (match) => {
      return processWord(match);
    });
  }
  
  /**
   * 3. DOM TREE WALKER
   */

  /**
   * Recursively walk the DOM and transform text nodes.
   * - Skips nodes that are already processed (those wrapped in an element 
   *   with the "bionic-processed" class).
   * - Also skips script, style, and similar elements.
   * - If node is an element that we already processed, skip it
   * - If node is a text node, process it. Only transform non-empty text nodes. If nothing changed, leave the node as is.
   *   Create a container element to wrap transformed HTML. Replace the original text node with the new container.
   */
  function walkAndTransform(node) {
    if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains("bionic-processed")) {
      return;
    }
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue.trim().length > 0) {
        const originalText = node.nodeValue;
        const transformedHTML = transformTextNodeContent(originalText);
        if (transformedHTML === originalText) return;
          const container = document.createElement("span");
        container.classList.add("bionic-processed");
        container.innerHTML = transformedHTML;
        node.parentNode.replaceChild(container, node);
      }
      return;
    }

  /**
   * - If node is an element, process its children (with exceptions).
   * - Skip elements that might break the page if processed
   * - Recursively process child nodes.
   * - Use a static list in case the live NodeList changes during processing.
   */
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tagName = node.tagName.toLowerCase();
      if (["script", "style", "noscript", "iframe", "canvas"].includes(tagName)) {
        return;
      }
      const children = Array.from(node.childNodes);
      children.forEach(child => walkAndTransform(child));
    }
  }
  
  /**
   * 4. ENTRY POINT
   */
  
  /**
   * Called when the page is fully loaded; it initiates the processing.
   */
  function applyBionicReading() {
    walkAndTransform(document.body);
  }
  
  window.addEventListener("load", applyBionicReading);
  