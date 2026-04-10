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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_EXTRACT_OPTIONS = void 0;
exports.savePlantUmlToFile = savePlantUmlToFile;
exports.extractPlantUmlFromHtml = extractPlantUmlFromHtml;
exports.processAndSavePlantUmlDiagrams = processAndSavePlantUmlDiagrams;
/**
 * Utility for extracting and saving PlantUML diagrams from Confluence
 */
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const crypto = __importStar(require("crypto"));
const output = __importStar(require("./output"));
const config_manager_1 = require("./config-manager");
/**
 * Default extraction options
 */
exports.DEFAULT_EXTRACT_OPTIONS = {
    outputDir: './cursor-wiki-mcp',
    filenamePrefix: 'diagram-',
    createOutputDirs: true,
    useAbsolutePath: true
};
/**
 * Ensures the path is absolute
 * @param dir Directory path
 * @returns Absolute path
 */
function ensureAbsolutePath(dir) {
    if (path.isAbsolute(dir)) {
        output.debug(`Path is already absolute: ${dir}`);
        return dir;
    }
    // Use path.resolve which handles Windows paths correctly
    const absolutePath = path.resolve(dir);
    output.debug(`Converting relative path '${dir}' to absolute: '${absolutePath}'`);
    return absolutePath;
}
/**
 * Saves PlantUML code to a .puml file
 *
 * @param plantUmlText The PlantUML source code
 * @param options Extraction options
 * @returns Path to the saved .puml file
 */
function savePlantUmlToFile(plantUmlText, options) {
    // Ensure we have options object
    if (!options) {
        options = { pageId: 'unknown' };
    }
    // Get config values to ensure we use the latest settings
    const config = config_manager_1.configManager.getConfig();
    // Extract options with fallbacks for undefined values
    const outputDir = options.outputDir ||
        (config.assetsOutputDir || exports.DEFAULT_EXTRACT_OPTIONS.outputDir || './cursor-wiki-mcp');
    const filenamePrefix = options.filenamePrefix ||
        (config.assets?.filenamePrefix || exports.DEFAULT_EXTRACT_OPTIONS.filenamePrefix || 'diagram-');
    const createOutputDirs = options.createOutputDirs !== undefined ?
        options.createOutputDirs :
        (config.assets?.createOutputDirs !== undefined ? config.assets.createOutputDirs : true);
    const useAbsolutePath = options.useAbsolutePath !== undefined ?
        options.useAbsolutePath :
        (config.assets?.useAbsolutePath !== undefined ? config.assets.useAbsolutePath : true);
    // Critical validation: ensure we have a pageId
    const pageId = options.pageId || 'unknown';
    // Log configuration sources for debugging
    output.debug(`PlantUML save configuration:
    From options:
      outputDir: ${options.outputDir}
      filenamePrefix: ${options.filenamePrefix}
      createOutputDirs: ${options.createOutputDirs}
      useAbsolutePath: ${options.useAbsolutePath}
    From config:
      assetsOutputDir: ${config.assetsOutputDir}
      outputDir: ${config.assets?.outputDir}
      filenamePrefix: ${config.assets?.filenamePrefix}
      createOutputDirs: ${config.assets?.createOutputDirs}
      useAbsolutePath: ${config.assets?.useAbsolutePath}
    Final values:
      outputDir: ${outputDir}
      filenamePrefix: ${filenamePrefix}
      createOutputDirs: ${createOutputDirs}
      useAbsolutePath: ${useAbsolutePath}
  `);
    // Generate hash for unique filename
    const hash = crypto
        .createHash('md5')
        .update(plantUmlText)
        .digest('hex')
        .substring(0, 8);
    // Format PlantUML content
    let content = plantUmlText.trim();
    if (!content.startsWith('@startuml')) {
        content = `@startuml\n${content}`;
    }
    if (!content.endsWith('@enduml')) {
        content = `${content}\n@enduml`;
    }
    // Make sure we have an absolute root directory if requested
    let baseDir = outputDir;
    if (useAbsolutePath && !path.isAbsolute(outputDir)) {
        baseDir = ensureAbsolutePath(outputDir);
        output.debug(`Converted to absolute path: ${baseDir}`);
    }
    output.debug(`Base directory for PlantUML files: ${baseDir}`);
    output.debug(`Base directory is absolute: ${path.isAbsolute(baseDir)}`);
    // Create the directory path - main folder/page ID
    const outputDirPath = path.join(baseDir, pageId);
    output.debug(`Target directory for PlantUML file: ${outputDirPath}`);
    output.debug(`Absolute path: ${path.resolve(outputDirPath)}`);
    try {
        // Create directories if they don't exist
        if (createOutputDirs) {
            if (!fs.existsSync(outputDirPath)) {
                output.debug(`Directory doesn't exist, creating: ${outputDirPath}`);
                fs.mkdirSync(outputDirPath, { recursive: true });
                output.debug(`Created directory for PlantUML diagrams: ${outputDirPath}`);
            }
            else {
                output.debug(`Directory already exists: ${outputDirPath}`);
            }
        }
        // Create the file path
        const filename = `${filenamePrefix}${hash}.puml`;
        const filePath = path.join(outputDirPath, filename);
        output.debug(`Will save PlantUML file to: ${filePath}`);
        // Save the file
        fs.writeFileSync(filePath, content, 'utf8');
        output.debug(`PlantUML source saved successfully to: ${filePath}`);
        return filePath;
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        output.error(`Error saving PlantUML file:`, error);
        throw new Error(`Failed to save PlantUML file: ${errorMessage}`);
    }
}
/**
 * Extracts PlantUML blocks from HTML content
 *
 * @param html HTML content from Confluence
 * @returns Array of PlantUML code blocks
 */
function extractPlantUmlFromHtml(html) {
    // Look for different forms of PlantUML macros in Confluence
    const patterns = [
        /<ac:structured-macro [^>]*?ac:name="plantuml"[^>]*?>[\s\S]*?<ac:plain-text-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-body>[\s\S]*?<\/ac:structured-macro>/g,
        /<ac:structured-macro [^>]*?ac:name="plantuml"[^>]*?>[\s\S]*?<ac:parameter [^>]*?ac:name="code"[^>]*?><!\[CDATA\[([\s\S]*?)\]\]><\/ac:parameter>[\s\S]*?<\/ac:structured-macro>/g
    ];
    // Extract all PlantUML blocks
    const plantUmlBlocks = [];
    for (const pattern of patterns) {
        let match;
        while ((match = pattern.exec(html)) !== null) {
            // Add the PlantUML code to the results
            plantUmlBlocks.push(match[1].trim());
        }
    }
    return plantUmlBlocks;
}
/**
 * Process all PlantUML diagrams in HTML content and save to files
 *
 * @param html HTML content containing PlantUML macros
 * @param options Extraction options
 * @returns Results of processing and saving the diagrams
 */
async function processAndSavePlantUmlDiagrams(html, options) {
    // Validate options and provide fallbacks
    const validatedOptions = { ...options };
    // Get current config to ensure we use latest settings
    const config = config_manager_1.configManager.getConfig();
    // Ensure we have a pageId (critical for directory structure)
    if (!validatedOptions.pageId) {
        const url = new URL(process.env.CONFLUENCE_URL || "");
        const pageIdFromPath = url.pathname.split('/').pop();
        if (pageIdFromPath && /^\d+$/.test(pageIdFromPath)) {
            output.debug(`Found pageId ${pageIdFromPath} from URL path`);
            validatedOptions.pageId = pageIdFromPath;
        }
        else {
            // Generate a timestamp-based ID if we can't extract from URL
            validatedOptions.pageId = `page-${Date.now()}`;
            output.warn(`No pageId provided for PlantUML extraction, generated: ${validatedOptions.pageId}`);
        }
    }
    // Apply other defaults from config and then fall back to constants
    validatedOptions.outputDir = validatedOptions.outputDir ||
        config.assetsOutputDir || config.assets?.outputDir || exports.DEFAULT_EXTRACT_OPTIONS.outputDir;
    validatedOptions.filenamePrefix = validatedOptions.filenamePrefix ||
        config.assets?.filenamePrefix || exports.DEFAULT_EXTRACT_OPTIONS.filenamePrefix;
    validatedOptions.createOutputDirs = validatedOptions.createOutputDirs !== undefined ?
        validatedOptions.createOutputDirs :
        (config.assets?.createOutputDirs !== undefined ? config.assets.createOutputDirs : exports.DEFAULT_EXTRACT_OPTIONS.createOutputDirs);
    validatedOptions.useAbsolutePath = validatedOptions.useAbsolutePath !== undefined ?
        validatedOptions.useAbsolutePath :
        (config.assets?.useAbsolutePath !== undefined ? config.assets.useAbsolutePath : exports.DEFAULT_EXTRACT_OPTIONS.useAbsolutePath);
    output.debug(`Processing PlantUML diagrams with validated options:
    pageId: ${validatedOptions.pageId}
    outputDir: ${validatedOptions.outputDir}
    filenamePrefix: ${validatedOptions.filenamePrefix}
    createOutputDirs: ${validatedOptions.createOutputDirs}
    useAbsolutePath: ${validatedOptions.useAbsolutePath}
  `);
    // Extract all PlantUML blocks from the HTML
    const plantUmlBlocks = extractPlantUmlFromHtml(html);
    output.debug(`Found ${plantUmlBlocks.length} PlantUML diagrams in content`);
    if (plantUmlBlocks.length === 0) {
        return { savedDiagrams: [] };
    }
    // Save each diagram
    const savedDiagrams = [];
    for (const plantUmlCode of plantUmlBlocks) {
        try {
            // Generate hash for unique filename
            const hash = crypto
                .createHash('md5')
                .update(plantUmlCode)
                .digest('hex')
                .substring(0, 8);
            // Save the PlantUML file
            const filePath = savePlantUmlToFile(plantUmlCode, validatedOptions);
            // Add to results
            savedDiagrams.push({
                originalText: plantUmlCode,
                filePath,
                hash
            });
        }
        catch (error) {
            output.error('Error saving PlantUML diagram:', error);
            // Continue with other diagrams even if one fails
        }
    }
    return { savedDiagrams };
}
//# sourceMappingURL=plantuml-renderer.js.map