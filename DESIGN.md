---
name: Senior Administrator Design System
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#44474e'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#465f88'
  primary: '#002046'
  on-primary: '#ffffff'
  primary-container: '#1b365d'
  on-primary-container: '#87a0cd'
  inverse-primary: '#aec7f7'
  secondary: '#106d20'
  on-secondary: '#ffffff'
  secondary-container: '#9df898'
  on-secondary-container: '#1a7425'
  tertiary: '#18231c'
  on-tertiary: '#ffffff'
  tertiary-container: '#2d3931'
  on-tertiary-container: '#96a298'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#aec7f7'
  on-primary-fixed: '#001b3d'
  on-primary-fixed-variant: '#2e476f'
  secondary-fixed: '#9df898'
  secondary-fixed-dim: '#82db7e'
  on-secondary-fixed: '#002204'
  on-secondary-fixed-variant: '#005312'
  tertiary-fixed: '#d9e6da'
  tertiary-fixed-dim: '#bdcabe'
  on-tertiary-fixed: '#131e17'
  on-tertiary-fixed-variant: '#3e4a41'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  headline-xl:
    fontFamily: Public Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-lg:
    fontFamily: Public Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.25'
  headline-md:
    fontFamily: Public Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Public Sans
    fontSize: 20px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Public Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  label-lg:
    fontFamily: Public Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.02em
  label-md:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  touch-target-min: 48px
  gutter: 24px
  margin: 40px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

## Brand & Style

This design system is engineered for senior administrators who prioritize efficiency, reliability, and visual comfort. The brand personality is authoritative yet approachable, evoking a sense of calm control and institutional stability. 

The design style follows a **Corporate/Modern** aesthetic with heavy **Minimalist** influences. By stripping away non-functional decorative elements and maximizing whitespace, the system reduces cognitive load. The UI emphasizes legibility and ease of use, ensuring that every interaction feels intentional and secure. The overall emotional response is one of professional confidence and physical comfort, particularly for users who may experience eye fatigue during long sessions.

## Colors

The color palette is built on a foundation of high-contrast accessibility. The **Primary Dark Blue** serves as the anchor for navigation and primary actions, providing a traditional sense of corporate trust. The **Secondary Soft Green** is used for success states and secondary call-outs, offering a refreshing contrast that remains professional and easy on the eyes.

The background utilizes a **Light Gray** to reduce the harshness of pure white screens, while maintaining a clean look. All text is rendered in a near-black high-contrast neutral to ensure maximum readability against light backgrounds, strictly adhering to WCAG AAA standards for text contrast.

## Typography

This design system utilizes **Public Sans** for its institutional clarity and exceptional legibility at all sizes. The typographic scale is intentionally enlarged to cater to senior users. 

Headlines are bold and distinctive to provide clear page hierarchy. The body text starts at a minimum of 18px to ensure ease of reading without strain. Paragraphs utilize a generous line height (1.6) to prevent lines of text from blurring together. Labels and functional text use a slightly heavier weight to remain legible even when placed over colored backgrounds or within buttons.

## Layout & Spacing

The layout follows a **Fixed Grid** model to provide a predictable and stable user experience. Content is centered within a maximum width container to prevent long lines of text that are difficult to track. 

A generous spacing rhythm is applied throughout the system. A 48px minimum height is enforced for all interactive elements to ensure large, accessible touch and click targets. Margins and gutters are kept wide (minimum 24px) to create "breathing room," which helps users focus on one task at a time without visual clutter.

## Elevation & Depth

Depth in this design system is conveyed through **Tonal Layers** and **Ambient Shadows**. Surfaces are organized in a clear hierarchy: the primary background is the lowest level, while cards and interactive containers sit on a slightly elevated plane.

Shadows are used sparingly and are highly diffused. They are designed to be subtle, providing a soft "lift" to cards and buttons to indicate interactivity without creating visual "noise." This soft depth helps senior administrators distinguish between static information and clickable elements instinctively.

## Shapes

The shape language centers on **Rounded** forms (0.5rem base) to soften the interface and make it feel more inviting. Large containers and cards utilize more pronounced rounding (`rounded-xl` / 1.5rem) to reinforce the "container" metaphor, making complex data sets feel organized into approachable segments. 

Buttons and input fields use the standard 0.5rem rounding to maintain a professional, sturdy appearance while avoiding the harshness of sharp corners.

## Components

### Buttons
Buttons are high-contrast, using the Primary Dark Blue for main actions and white text. They feature a minimum height of 48px and internal horizontal padding of 24px. Every button must contain a clear text label; icons may be used but must never appear without a label.

### Cards
Cards are the primary organizational unit. They use a white background against the light gray page surface, feature a subtle ambient shadow, and have a 1.5rem corner radius. Cards should have a minimum internal padding of 32px to ensure content is not cramped.

### Input Fields
Inputs feature a thick 2px border in a medium-gray tone, which turns Dark Blue on focus. Labels are always persistent and placed above the field in a bold weight. Placeholder text must have a minimum contrast ratio of 4.5:1.

### Icons & Labels
Icons must always be accompanied by a text label in a 16px or 18px font size. The icon should be placed to the left or top of the text, serving as a visual cue rather than the primary source of meaning.

### Lists
Lists use generous vertical spacing (stack-md) and clear dividers. Each list item should have a hover state that slightly darkens the background to provide immediate visual feedback of the active area.