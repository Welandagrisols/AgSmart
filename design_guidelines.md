# Design Guidelines: Agrisols Agricultural Platform

## Design Approach
**System Selected**: Material Design 3 with agricultural domain customization
**Justification**: Information-dense farming application requiring clear data hierarchy, reliable patterns, and mobile-first accessibility for Kenyan farmers in varied connectivity environments.

## Typography System

**Font Family**: 
- Primary: Inter (Google Fonts) - Clean, highly legible for data and forms
- Secondary: Poppins - Headings and section titles for warmth

**Hierarchy**:
- H1: 2.5rem (40px) / font-bold - Main dashboard headers
- H2: 2rem (32px) / font-semibold - Section headers (Farm Records, Soil Analysis)
- H3: 1.5rem (24px) / font-semibold - Card headers, subsection titles
- H4: 1.25rem (20px) / font-medium - Data labels, feature titles
- Body: 1rem (16px) / font-normal - Primary content, descriptions
- Small: 0.875rem (14px) / font-normal - Metadata, timestamps, helper text
- Label: 0.875rem (14px) / font-medium - Form labels, button text
- Caption: 0.75rem (12px) / font-normal - Captions, fine print

## Layout System

**Spacing Scale**: Use Tailwind units of **2, 4, 6, 8, 12, 16, 20** for consistency
- Component padding: p-4 to p-6
- Section spacing: py-12 to py-20
- Card gaps: gap-4 to gap-6
- Form field spacing: space-y-4

**Grid Structure**:
- Mobile: Single column (grid-cols-1)
- Tablet: 2 columns for cards (md:grid-cols-2)
- Desktop: 3-4 columns for metrics/features (lg:grid-cols-3, xl:grid-cols-4)

**Container Widths**:
- Dashboard content: max-w-7xl mx-auto
- Forms and detailed views: max-w-4xl mx-auto
- Reading content (advisory text): max-w-3xl

## Component Library

### Navigation
**Header**: Fixed top navigation with logo, role indicator (Farmer/Agronomist), notification bell, user menu
- Mobile: Hamburger menu with slide-out drawer
- Desktop: Horizontal navigation with icon+label buttons

**Sidebar** (Desktop Dashboard): Left-aligned, 260px width with:
- Dashboard, Advisory, Farm Records, Soil Analysis, Market, Weather sections
- Clear icons from Lucide React
- Active state highlighting

### Authentication Views
**Login/Signup Cards**: Centered cards (max-w-md) with:
- Logo and platform name at top
- Form fields with clear labels above inputs
- Primary action button (full width)
- Secondary links below (subtle text)
- Role selector (radio buttons) for Farmer/Agronomist

### Dashboard Components

**Stat Cards**: Grid of 4 cards showing key metrics:
- Large number display (text-3xl font-bold)
- Descriptive label below
- Small icon in corner
- Subtle border, rounded-lg

**Notification Panel**: 
- List of notification items with icon, message, timestamp
- Color-coded left border for type (weather/productivity/alert)
- Dismiss action (X icon)

**Recent Activity Feed**:
- Timeline-style list with icons
- Date headers for grouping
- Expandable details on click

### Crop Advisory

**Location Selector**: Three-step form:
1. County dropdown (full width)
2. Ward dropdown (appears after county selection)
3. GPS capture button OR manual coordinates input
- Visual feedback for GPS status
- Map preview if available

**Crop Selection Grid**: 
- 3-4 columns of crop cards (grid-cols-2 md:grid-cols-3 lg:grid-cols-4)
- Large emoji/icon at top
- Crop name (font-semibold)
- Season info (text-sm, muted)
- Hover: subtle lift effect

**Advisory Results**: 
- Alert-style banner with recommendations
- Structured sections (Planting, Fertilizer, Pest Control)
- Expandable details accordion
- Print/download button

### Soil Analysis

**File Upload Zone**: 
- Dashed border dropzone
- Upload icon and "Drop PDF here or click to browse"
- File preview after upload (with replace option)
- Processing indicator during analysis

**Analysis Results Panel**:
- Critical Issues section at top (alert cards with severity badges)
- Tabbed interface for: Fertilizer Plan | Timeline | Cost Summary | Micronutrients
- Each fertilizer card shows: Nutrient name, Product, Amount, Timing, Cost, Why Needed explanation
- Timeline as vertical stepper with week markers and critical flags
- Cost breakdown table with totals

**Performance Rating Badges**: 
- Excellent/Good/Average/Poor labels
- Rounded-full badges with icon

### Farm Records

**Records Table** (Desktop): 
- Sortable columns: Crop, Location, Status, Planting Date, Harvest Date, Yield
- Action buttons (Edit, Delete) per row
- Add New Record button (top right)

**Record Cards** (Mobile):
- Stack of cards showing key info
- Expandable for full details
- Swipe actions for edit/delete

**Add/Edit Record Form**:
- Multi-step wizard OR single scrolling form
- Grouped sections: Location, Crop Details, Planting Info, Harvest Data
- Input validation with error messages
- Save draft functionality

### Productivity Charts

**Benchmark Comparison**:
- Horizontal bar chart showing actual vs benchmarks (Poor/Average/Good/Excellent)
- Color-coded sections along bar
- Marker for farmer's actual productivity
- Legend explaining rating system

**Trend Graph**: Line chart showing productivity over multiple seasons
- X-axis: Time periods
- Y-axis: Yield per area
- Multiple crop lines (different patterns)

### Weather Display

**Current Conditions Card**:
- Large weather icon
- Temperature (prominent)
- Conditions description
- Location name
- Last updated timestamp

**Forecast Cards**: Horizontal scroll of daily forecasts:
- Day name
- Weather icon
- High/Low temps
- Rainfall probability

### Market Listings

**Product Grid**: 2-3 columns of market listing cards:
- Product image placeholder
- Product name and category
- Price (prominent, KSh format)
- Seller info
- Contact button

### Forms Patterns

**Input Fields**:
- Label above input (font-medium, text-sm)
- Input with border, rounded, p-3
- Helper text below (text-sm, muted)
- Error state: red border + error message

**Buttons**:
- Primary: Solid, rounded-lg, px-6 py-3, font-medium
- Secondary: Outline style
- Icon buttons: Square, p-2, rounded
- Full width on mobile for primary actions

**Dropdowns/Selects**: Consistent styling with inputs, chevron icon on right

**Radio/Checkbox Groups**: Vertical stack with space-y-2, clear labels

## Images

**Hero Section** (Landing/Marketing - if applicable): 
- Full-width hero image showing Kenyan farmers in field with crops
- Overlay gradient for text readability
- Centered headline + CTA with backdrop-blur button backgrounds

**Dashboard**: No large hero; prioritize data cards and functionality

**Crop Cards**: Emoji icons suffice (🌽🫘🍅🥬🥔🥗☕)

**Empty States**: Simple illustration or icon for no records/data scenarios

## Mobile Optimization

- Bottom navigation bar for primary sections (Dashboard, Records, Market, Weather)
- Collapsible sections with expand/collapse icons
- Touch-friendly button sizes (min 44px height)
- Reduced horizontal padding (px-4) vs desktop (px-6 to px-8)
- Stack all multi-column layouts to single column
- Sticky headers for long scrolling content

## Data Visualization Principles

- Use clear axis labels and legends
- Provide contextual tooltips on hover/tap
- Color-code by performance rating consistently across app
- Include comparison benchmarks visually
- Show units clearly (kg, m², KSh)