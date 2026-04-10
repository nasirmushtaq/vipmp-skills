"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTurndownService = getTurndownService;
exports.htmlToMarkdown = htmlToMarkdown;
exports.getMarkedRenderer = getMarkedRenderer;
exports.markdownToHtml = markdownToHtml;
/**
 * Utility for converting between HTML and Markdown
 */
const turndown_1 = __importDefault(require("turndown"));
const marked_1 = require("marked");
const output = __importStar(require("./output"));
/**
 * Singleton instance of the TurndownService for HTML to Markdown conversion
 */
let turndownServiceInstance;
/**
 * Get the configured TurndownService instance
 * @returns The configured TurndownService instance
 */
function getTurndownService() {
    if (!turndownServiceInstance) {
        // Create turndown instance, configure conversion options
        turndownServiceInstance = new turndown_1.default({
            headingStyle: 'atx', // # style headings
            hr: '---', // horizontal line
            bulletListMarker: '-', // use - for unordered lists
            codeBlockStyle: 'fenced', // use ``` for code blocks
            emDelimiter: '_' // use _ for italic text
        });
        // Configure additional conversion rules
        configureTurndownRules(turndownServiceInstance);
    }
    return turndownServiceInstance;
}
/**
 * Configure custom Turndown rules
 * @param turndownService The TurndownService instance to configure
 */
function configureTurndownRules(turndownService) {
    // Rule to remove Confluence-specific metadata
    turndownService.addRule('confluenceMetadata', {
        filter: ['div', 'span'],
        replacement: function (content, node) {
            // Remove some Confluence-specific metadata divs
            // @ts-ignore: Use type assertion to handle DOM node
            if (node && node.classList && (
            // @ts-ignore: Use type assertion to handle DOM node
            node.classList.contains('confluence-metadata') ||
                // @ts-ignore: Use type assertion to handle DOM node
                node.classList.contains('confluence-information-macro'))) {
                return '';
            }
            return content;
        }
    });
    // Rule for handling base64 images
    turndownService.addRule('confluenceImages', {
        filter: 'img',
        replacement: function (content, node) {
            // Extract image source and alt text
            const src = node.getAttribute('src') || '';
            const alt = node.getAttribute('alt') || '';
            // Check if it's a base64 image
            if (src && src.startsWith('data:image')) {
                // For base64 images, use a placeholder instead of dumping raw data
                output.debug(`Replaced base64 image with placeholder: ${alt || 'Image'}`);
                return `![${alt || 'Image'}](Base64 image embedded in Confluence)`;
            }
            // For regular images with URLs, use standard Markdown image syntax
            return src ? `![${alt || 'Image'}](${src})` : '';
        }
    });
    // Rule for Confluence image macros
    turndownService.addRule('confluenceImageMacros', {
        filter: function (node) {
            return node.nodeName === 'DIV' &&
                ((node.className && typeof node.className === 'string' && node.className.includes('confluence-embedded-image')) ||
                    (node.hasAttribute && node.hasAttribute('ac:name') && node.getAttribute('ac:name') === 'image'));
        },
        replacement: function (content, node) {
            // Try to find image URL in various Confluence formats
            let imageUrl = '';
            let alt = 'Confluence Image';
            try {
                const imgNode = node.querySelector && node.querySelector('img');
                if (imgNode) {
                    imageUrl = imgNode.getAttribute('src') || '';
                    alt = imgNode.getAttribute('alt') || alt;
                    // Check if the found image is base64 encoded
                    if (imageUrl && imageUrl.startsWith('data:image')) {
                        output.debug(`Replaced base64 image in macro with placeholder: ${alt}`);
                        return `![${alt}](Base64 image embedded in Confluence macro)`;
                    }
                }
            }
            catch (e) {
                // If we can't extract image details, use a placeholder
                output.debug(`Error extracting image from macro: ${e instanceof Error ? e.message : 'Unknown error'}`);
            }
            return imageUrl ? `![${alt}](${imageUrl})` : `![${alt}](Embedded Confluence image)`;
        }
    });
}
/**
 * Convert HTML to Markdown
 * @param html The HTML content to convert
 * @returns The Markdown representation of the HTML
 */
function htmlToMarkdown(html) {
    const turndownService = getTurndownService();
    return turndownService.turndown(html);
}
/**
 * Singleton instance of the marked renderer
 */
let markedRendererInstance;
/**
 * Get the configured marked renderer
 * @returns The configured marked renderer
 */
function getMarkedRenderer() {
    if (!markedRendererInstance) {
        // Create a new renderer
        markedRendererInstance = new marked_1.marked.Renderer();
        // Save the original code renderer
        const originalCodeRenderer = markedRendererInstance.code.bind(markedRendererInstance);
        // Override the code renderer to handle PlantUML blocks
        markedRendererInstance.code = function (code, language, isEscaped) {
            // Check if this is a PlantUML code block
            if (language && language.toLowerCase() === 'plantuml') {
                // Generate the Confluence PlantUML macro
                return `<ac:structured-macro ac:name="plantuml">
            <ac:plain-text-body><![CDATA[
${code}
            ]]></ac:plain-text-body>
        </ac:structured-macro>`;
            }
            // For all other code blocks, use the original renderer
            return originalCodeRenderer(code, language, isEscaped);
        };
        // Configure marked
        marked_1.marked.setOptions({
            renderer: markedRendererInstance,
            gfm: true, // use GitHub flavored markdown
            breaks: true // convert line breaks to <br>
        });
    }
    return markedRendererInstance;
}
/**
 * Convert Markdown to HTML
 * @param markdown The Markdown content to convert
 * @returns The HTML representation of the Markdown
 */
function markdownToHtml(markdown) {
    // Ensure the renderer is configured
    getMarkedRenderer();
    // Convert markdown to HTML
    return marked_1.marked.parse(markdown);
}
//# sourceMappingURL=content-converter.js.map