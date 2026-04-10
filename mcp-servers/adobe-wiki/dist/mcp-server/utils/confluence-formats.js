"use strict";
/**
 * Utility file providing Confluence Storage Format (XML) templates
 * Based on the Confluence Storage Format reference guide
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAvailableFormats = getAvailableFormats;
exports.getFormatTemplate = getFormatTemplate;
exports.getFormatsByCategory = getFormatsByCategory;
// Collection of all format templates
const formatTemplates = {
    // Layout formats
    'layout-single': {
        name: 'Single Column Layout',
        description: 'A full width section layout',
        category: 'layout',
        template: `<ac:layout>
  <ac:layout-section ac:type="single">
    <ac:layout-cell>
      <!-- Content for single column -->
    </ac:layout-cell>
  </ac:layout-section>
</ac:layout>`
    },
    'layout-two-equal': {
        name: 'Two Equal Columns Layout',
        description: 'A layout with two columns of equal width',
        category: 'layout',
        template: `<ac:layout>
  <ac:layout-section ac:type="two_equal">
    <ac:layout-cell>
      <!-- Content for left column -->
    </ac:layout-cell>
    <ac:layout-cell>
      <!-- Content for right column -->
    </ac:layout-cell>
  </ac:layout-section>
</ac:layout>`
    },
    'layout-two-left-sidebar': {
        name: 'Two Columns with Left Sidebar',
        description: 'A layout with a narrow left column and wider right column',
        category: 'layout',
        template: `<ac:layout>
  <ac:layout-section ac:type="two_left_sidebar">
    <ac:layout-cell>
      <!-- Content for left sidebar -->
    </ac:layout-cell>
    <ac:layout-cell>
      <!-- Content for main column -->
    </ac:layout-cell>
  </ac:layout-section>
</ac:layout>`
    },
    'layout-two-right-sidebar': {
        name: 'Two Columns with Right Sidebar',
        description: 'A layout with a wider left column and narrow right column',
        category: 'layout',
        template: `<ac:layout>
  <ac:layout-section ac:type="two_right_sidebar">
    <ac:layout-cell>
      <!-- Content for main column -->
    </ac:layout-cell>
    <ac:layout-cell>
      <!-- Content for right sidebar -->
    </ac:layout-cell>
  </ac:layout-section>
</ac:layout>`
    },
    'layout-three-equal': {
        name: 'Three Equal Columns Layout',
        description: 'A layout with three columns of equal width',
        category: 'layout',
        template: `<ac:layout>
  <ac:layout-section ac:type="three_equal">
    <ac:layout-cell>
      <!-- Content for left column -->
    </ac:layout-cell>
    <ac:layout-cell>
      <!-- Content for middle column -->
    </ac:layout-cell>
    <ac:layout-cell>
      <!-- Content for right column -->
    </ac:layout-cell>
  </ac:layout-section>
</ac:layout>`
    },
    'layout-three-with-sidebars': {
        name: 'Three Columns with Sidebars',
        description: 'A layout with narrow outer columns and wider middle column',
        category: 'layout',
        template: `<ac:layout>
  <ac:layout-section ac:type="three_with_sidebars">
    <ac:layout-cell>
      <!-- Content for left sidebar -->
    </ac:layout-cell>
    <ac:layout-cell>
      <!-- Content for main column -->
    </ac:layout-cell>
    <ac:layout-cell>
      <!-- Content for right sidebar -->
    </ac:layout-cell>
  </ac:layout-section>
</ac:layout>`
    },
    // Text formatting
    'paragraph': {
        name: 'Paragraph',
        description: 'Basic paragraph element',
        category: 'text',
        template: `<p>Paragraph text</p>`
    },
    'heading': {
        name: 'Headings',
        description: 'Heading elements from H1 to H6',
        category: 'text',
        template: `<h1>Heading 1</h1>
<h2>Heading 2</h2>
<h3>Heading 3</h3>
<h4>Heading 4</h4>
<h5>Heading 5</h5>
<h6>Heading 6</h6>`
    },
    'bold': {
        name: 'Bold Text',
        description: 'Bold (strong) text formatting',
        category: 'text',
        template: `<strong>Bold text</strong>`
    },
    'italic': {
        name: 'Italic Text',
        description: 'Italic (emphasized) text formatting',
        category: 'text',
        template: `<em>Italic text</em>`
    },
    // Lists
    'unordered-list': {
        name: 'Unordered List',
        description: 'Bulleted list',
        category: 'lists',
        template: `<ul>
  <li>Item 1</li>
  <li>Item 2</li>
  <li>Item 3</li>
</ul>`
    },
    'ordered-list': {
        name: 'Ordered List',
        description: 'Numbered list',
        category: 'lists',
        template: `<ol>
  <li>Item 1</li>
  <li>Item 2</li>
  <li>Item 3</li>
</ol>`
    },
    // Table
    'table': {
        name: 'Table',
        description: 'Standard table with header row',
        category: 'table',
        template: `<table>
  <tbody>
    <tr>
      <th>Header 1</th>
      <th>Header 2</th>
    </tr>
    <tr>
      <td>Cell 1</td>
      <td>Cell 2</td>
    </tr>
    <tr>
      <td>Cell 3</td>
      <td>Cell 4</td>
    </tr>
  </tbody>
</table>`
    },
    // Common macros
    'macro-generic': {
        name: 'Generic Macro',
        description: 'Base template for Confluence macros',
        category: 'macros',
        template: `<ac:structured-macro ac:name="macro-name" ac:schema-version="1">
  <ac:parameter ac:name="parameter-name">parameter-value</ac:parameter>
  <ac:rich-text-body>
    <!-- Body content for macros that support it -->
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'info-box': {
        name: 'Info Box',
        description: 'Information message box',
        category: 'panels',
        template: `<ac:structured-macro ac:name="info" ac:schema-version="1">
  <ac:rich-text-body>
    <p>Important information here</p>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'note-box': {
        name: 'Note Box',
        description: 'Note message box',
        category: 'panels',
        template: `<ac:structured-macro ac:name="note" ac:schema-version="1">
  <ac:rich-text-body>
    <p>Note content here</p>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'tip-box': {
        name: 'Tip Box',
        description: 'Tip message box',
        category: 'panels',
        template: `<ac:structured-macro ac:name="tip" ac:schema-version="1">
  <ac:rich-text-body>
    <p>Helpful tip here</p>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'warning-box': {
        name: 'Warning Box',
        description: 'Warning message box',
        category: 'panels',
        template: `<ac:structured-macro ac:name="warning" ac:schema-version="1">
  <ac:rich-text-body>
    <p>Warning message here</p>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'toc': {
        name: 'Table of Contents',
        description: 'Table of contents for the page',
        category: 'macros',
        template: `<ac:structured-macro ac:name="toc" ac:schema-version="1">
  <ac:parameter ac:name="printable">false</ac:parameter>
  <ac:parameter ac:name="style">disc</ac:parameter>
  <ac:parameter ac:name="minLevel">1</ac:parameter>
  <ac:parameter ac:name="maxLevel">3</ac:parameter>
  <ac:parameter ac:name="outline">true</ac:parameter>
</ac:structured-macro>`
    },
    'panel': {
        name: 'Panel',
        description: 'Styled panel with title and custom background',
        category: 'panels',
        template: `<ac:structured-macro ac:name="panel" ac:schema-version="1">
  <ac:parameter ac:name="title">Panel Title</ac:parameter>
  <ac:parameter ac:name="borderStyle">solid</ac:parameter>
  <ac:parameter ac:name="borderColor">#ccc</ac:parameter>
  <ac:parameter ac:name="titleBGColor">#f0f0f0</ac:parameter>
  <ac:parameter ac:name="bgColor">#fff</ac:parameter>
  <ac:rich-text-body>
    <p>Panel content</p>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'expand': {
        name: 'Expand',
        description: 'Expandable/collapsible content section',
        category: 'macros',
        template: `<ac:structured-macro ac:name="expand" ac:schema-version="1">
  <ac:parameter ac:name="title">Click to see more</ac:parameter>
  <ac:rich-text-body>
    <p>Hidden content here</p>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    // Code
    'code-block': {
        name: 'Code Block',
        description: 'Formatted code with syntax highlighting',
        category: 'code',
        template: `<ac:structured-macro ac:name="code" ac:schema-version="1">
  <ac:parameter ac:name="language">java</ac:parameter>
  <ac:parameter ac:name="title">Example Code</ac:parameter>
  <ac:parameter ac:name="linenumbers">true</ac:parameter>
  <ac:parameter ac:name="collapse">false</ac:parameter>
  <ac:plain-text-body><![CDATA[public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}]]></ac:plain-text-body>
</ac:structured-macro>`
    },
    'noformat': {
        name: 'No Format',
        description: 'Plain text with no formatting',
        category: 'code',
        template: `<ac:structured-macro ac:name="noformat" ac:schema-version="1">
  <ac:plain-text-body><![CDATA[This text will not be formatted
Even    spaces   are preserved
As well as line breaks]]></ac:plain-text-body>
</ac:structured-macro>`
    },
    // Media and links
    'image-attachment': {
        name: 'Image from Attachment',
        description: 'Image from a page attachment',
        category: 'media',
        template: `<ac:image ac:width="300" ac:height="200" ac:alt="Description">
  <ri:attachment ri:filename="image.png" />
</ac:image>`
    },
    'image-external': {
        name: 'External Image',
        description: 'Image from an external URL',
        category: 'media',
        template: `<ac:image>
  <ri:url ri:value="https://example.com/image.jpg" />
</ac:image>`
    },
    'link-page': {
        name: 'Link to Page',
        description: 'Link to another Confluence page',
        category: 'links',
        template: `<ac:link>
  <ri:page ri:content-title="Page Title" ri:space-key="SPACEKEY" />
  <ac:plain-text-link-body><![CDATA[Link Text]]></ac:plain-text-link-body>
</ac:link>`
    },
    'link-attachment': {
        name: 'Link to Attachment',
        description: 'Link to a page attachment',
        category: 'links',
        template: `<ac:link>
  <ri:attachment ri:filename="document.pdf" />
  <ac:plain-text-link-body><![CDATA[Download PDF]]></ac:plain-text-link-body>
</ac:link>`
    },
    'link-external': {
        name: 'Link to External URL',
        description: 'Link to an external website',
        category: 'links',
        template: `<a href="https://example.com">External Link</a>`
    },
    'anchor': {
        name: 'Anchor',
        description: 'Creating and linking to an anchor',
        category: 'links',
        template: `<!-- Creating an anchor -->
<ac:structured-macro ac:name="anchor" ac:schema-version="1">
  <ac:parameter ac:name="">my-anchor</ac:parameter>
</ac:structured-macro>

<!-- Linking to an anchor -->
<ac:link ac:anchor="my-anchor">
  <ac:plain-text-link-body><![CDATA[Jump to Section]]></ac:plain-text-link-body>
</ac:link>`
    },
    // Jira integration
    'jira-issues': {
        name: 'Jira Issues',
        description: 'Display a list of Jira issues using JQL',
        category: 'jira',
        template: `<ac:structured-macro ac:name="jira" ac:schema-version="1">
  <ac:parameter ac:name="server">My Jira Server</ac:parameter>
  <ac:parameter ac:name="jqlQuery">project = PROJ AND status = "In Progress"</ac:parameter>
  <ac:parameter ac:name="columns">key,summary,assignee,status</ac:parameter>
  <ac:parameter ac:name="maximumIssues">20</ac:parameter>
  <ac:parameter ac:name="count">true</ac:parameter>
</ac:structured-macro>`
    },
    'jira-single-issue': {
        name: 'Single Jira Issue',
        description: 'Display a single Jira issue',
        category: 'jira',
        template: `<ac:structured-macro ac:name="jira" ac:schema-version="1">
  <ac:parameter ac:name="key">PROJ-123</ac:parameter>
  <ac:parameter ac:name="server">My Jira Server</ac:parameter>
</ac:structured-macro>`
    },
    'jira-chart': {
        name: 'Jira Chart',
        description: 'Display a chart of Jira issues',
        category: 'jira',
        template: `<ac:structured-macro ac:name="jira-chart" ac:schema-version="1">
  <ac:parameter ac:name="server">My Jira Server</ac:parameter>
  <ac:parameter ac:name="jqlQuery">project = PROJ ORDER BY created DESC</ac:parameter>
  <ac:parameter ac:name="chartType">pie</ac:parameter>
  <ac:parameter ac:name="statType">statuses</ac:parameter>
  <ac:parameter ac:name="width">600</ac:parameter>
  <ac:parameter ac:name="height">400</ac:parameter>
</ac:structured-macro>`
    },
    // Other macros
    'include-page': {
        name: 'Include Page',
        description: 'Include content from another page',
        category: 'other',
        template: `<ac:structured-macro ac:name="include" ac:schema-version="1">
  <ac:parameter ac:name="page">Page Name</ac:parameter>
  <ac:parameter ac:name="space">SPACEKEY</ac:parameter>
  <ac:parameter ac:name="showTitle">true</ac:parameter>
</ac:structured-macro>`
    },
    'excerpt': {
        name: 'Excerpt',
        description: 'Define content that can be included in other pages',
        category: 'other',
        template: `<ac:structured-macro ac:name="excerpt" ac:schema-version="1">
  <ac:rich-text-body>
    <p>This is the excerpt text that can be included elsewhere.</p>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'excerpt-include': {
        name: 'Excerpt Include',
        description: 'Include an excerpt from another page',
        category: 'other',
        template: `<ac:structured-macro ac:name="excerpt-include" ac:schema-version="1">
  <ac:parameter ac:name="page">Page With Excerpt</ac:parameter>
  <ac:parameter ac:name="space">SPACEKEY</ac:parameter>
</ac:structured-macro>`
    },
    'children-display': {
        name: 'Children Display',
        description: 'Display child pages',
        category: 'other',
        template: `<ac:structured-macro ac:name="children" ac:schema-version="1">
  <ac:parameter ac:name="depth">2</ac:parameter>
  <ac:parameter ac:name="sort">title</ac:parameter>
  <ac:parameter ac:name="style">h4</ac:parameter>
  <ac:parameter ac:name="excerpt">true</ac:parameter>
</ac:structured-macro>`
    },
    'page-properties': {
        name: 'Page Properties',
        description: 'Define page properties for reporting',
        category: 'other',
        template: `<ac:structured-macro ac:name="page-properties" ac:schema-version="1">
  <ac:rich-text-body>
    <table>
      <tbody>
        <tr>
          <th>Property</th>
          <th>Value</th>
        </tr>
        <tr>
          <td>Project</td>
          <td>Alpha</td>
        </tr>
        <tr>
          <td>Status</td>
          <td>In Progress</td>
        </tr>
      </tbody>
    </table>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'page-properties-report': {
        name: 'Page Properties Report',
        description: 'Report on properties from multiple pages',
        category: 'other',
        template: `<ac:structured-macro ac:name="page-properties-report" ac:schema-version="1">
  <ac:parameter ac:name="label">project</ac:parameter>
  <ac:parameter ac:name="columns">Project,Status</ac:parameter>
  <ac:parameter ac:name="filter">Status=In Progress</ac:parameter>
</ac:structured-macro>`
    },
    'status': {
        name: 'Status',
        description: 'Display a status lozenge',
        category: 'other',
        template: `<ac:structured-macro ac:name="status" ac:schema-version="1">
  <ac:parameter ac:name="colour">Green</ac:parameter>
  <ac:parameter ac:name="title">Complete</ac:parameter>
  <ac:parameter ac:name="subtle">false</ac:parameter>
</ac:structured-macro>`
    },
    'user-profile': {
        name: 'User Profile',
        description: 'Display a user profile picture',
        category: 'other',
        template: `<ac:structured-macro ac:name="profile-picture" ac:schema-version="1">
  <ac:parameter ac:name="user">username</ac:parameter>
  <ac:parameter ac:name="width">48</ac:parameter>
</ac:structured-macro>`
    },
    'gallery': {
        name: 'Gallery',
        description: 'Display a gallery of images',
        category: 'other',
        template: `<ac:structured-macro ac:name="gallery" ac:schema-version="1">
  <ac:parameter ac:name="title">My Photo Gallery</ac:parameter>
  <ac:parameter ac:name="columns">3</ac:parameter>
  <ac:rich-text-body>
    <ac:image>
      <ri:attachment ri:filename="image1.jpg" />
    </ac:image>
    <ac:image>
      <ri:attachment ri:filename="image2.jpg" />
    </ac:image>
    <ac:image>
      <ri:attachment ri:filename="image3.jpg" />
    </ac:image>
  </ac:rich-text-body>
</ac:structured-macro>`
    },
    'chart': {
        name: 'Chart',
        description: 'Display a chart from table data',
        category: 'other',
        template: `<ac:structured-macro ac:name="chart" ac:schema-version="1">
  <ac:parameter ac:name="type">pie</ac:parameter>
  <ac:parameter ac:name="title">Distribution</ac:parameter>
  <ac:parameter ac:name="width">400</ac:parameter>
  <ac:parameter ac:name="height">300</ac:parameter>
  <ac:rich-text-body>
    <table>
      <tbody>
        <tr>
          <th>Category</th>
          <th>Value</th>
        </tr>
        <tr>
          <td>Segment 1</td>
          <td>30</td>
        </tr>
        <tr>
          <td>Segment 2</td>
          <td>70</td>
        </tr>
      </tbody>
    </table>
  </ac:rich-text-body>
</ac:structured-macro>`
    }
};
/**
 * Get all available format names organized by category
 * @returns An object with format names organized by category
 */
function getAvailableFormats() {
    const result = {
        layout: [],
        text: [],
        lists: [],
        table: [],
        macros: [],
        panels: [],
        code: [],
        media: [],
        links: [],
        jira: [],
        other: [],
        all: []
    };
    // Organize formats by category
    for (const [key, template] of Object.entries(formatTemplates)) {
        result[template.category].push({
            name: key,
            description: template.description
        });
        result.all.push({
            name: key,
            description: template.description
        });
    }
    return result;
}
/**
 * Get a specific Confluence format template by name
 * @param format The name of the format to retrieve
 * @returns The format template or undefined if not found
 */
function getFormatTemplate(format) {
    return formatTemplates[format];
}
/**
 * Get all format templates for a specific category
 * @param category The category to retrieve formats for
 * @returns Object containing all format templates in the category
 */
function getFormatsByCategory(category) {
    if (category === 'all') {
        return formatTemplates;
    }
    const result = {};
    for (const [key, template] of Object.entries(formatTemplates)) {
        if (template.category === category) {
            result[key] = template;
        }
    }
    return result;
}
//# sourceMappingURL=confluence-formats.js.map