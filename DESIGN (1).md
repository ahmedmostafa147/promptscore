---
name: Cyber-Organic 2026
colors:
  surface: '#111411'
  surface-dim: '#111411'
  surface-bright: '#373a37'
  surface-container-lowest: '#0c0f0c'
  surface-container-low: '#191c19'
  surface-container: '#1d201d'
  surface-container-high: '#282b28'
  surface-container-highest: '#333532'
  on-surface: '#e1e3de'
  on-surface-variant: '#c1c9bf'
  inverse-surface: '#e1e3de'
  inverse-on-surface: '#2e312e'
  outline: '#8b938a'
  outline-variant: '#414942'
  surface-tint: '#9dd3aa'
  primary: '#9dd3aa'
  on-primary: '#01391c'
  primary-container: '#4a7c59'
  on-primary-container: '#e1ffe5'
  inverse-primary: '#376847'
  secondary: '#9ed4a0'
  on-secondary: '#033914'
  secondary-container: '#22532b'
  on-secondary-container: '#90c593'
  tertiary: '#c3c8c3'
  on-tertiary: '#2c322e'
  tertiary-container: '#6e736f'
  on-tertiary-container: '#f4f9f3'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#b9efc5'
  primary-fixed-dim: '#9dd3aa'
  on-primary-fixed: '#00210e'
  on-primary-fixed-variant: '#1e5031'
  secondary-fixed: '#b9f0ba'
  secondary-fixed-dim: '#9ed4a0'
  on-secondary-fixed: '#002108'
  on-secondary-fixed-variant: '#1f5029'
  tertiary-fixed: '#dfe4de'
  tertiary-fixed-dim: '#c3c8c3'
  on-tertiary-fixed: '#181d1a'
  on-tertiary-fixed-variant: '#434844'
  background: '#111411'
  on-background: '#e1e3de'
  surface-variant: '#333532'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-base:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-code:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  container-max: 1440px
---

## Brand & Style

The design system embodies "Cyber-Organic" aesthetics—a fusion of terrestrial stability and hyper-advanced technology. It targets a demographic that values environmental stewardship but lives at the cutting edge of digital innovation. The emotional goal is to provide a sense of "digital biophilia": a workspace or interface that feels as alive and breathing as a forest, yet as precise and powerful as a quantum computer.

The style leverages **Glassmorphism** as its core structural philosophy. Surfaces are not solid blocks of color but translucent membranes that allow glowing light to permeate. We utilize ultra-fine 1px borders and subtle background blurs to create a sense of high-tech depth without sacrificing the grounded, earthy foundations of the brand.

## Colors

The palette is anchored in a deep, nocturnal green that serves as the "soil" of the interface. 

- **Primary (#4a7c59):** The signature Terra green, used for functional elements and brand markers.
- **Secondary (#a3d9a5):** A "Lichen" green used for high-readability text and subtle highlights.
- **Tertiary (#1a1f1c):** "Deep Moss," used as the base background color to provide a dark, calm canvas.
- **Accent Glow (#76ff03):** "Bio-luminescence," used sparingly for interactive states, notifications, and data points to suggest living energy.

The system defaults to a dark mode to maximize the "glowing" effect of glass layers and to reduce eye strain in high-tech environments.

## Typography

This design system uses a trio of typefaces to balance technical precision with human readability. 

- **Geist** is used for headlines and display text. Its sharp, technical terminals evoke a sense of modern engineering.
- **Hanken Grotesk** handles the body copy. It is clean and contemporary, providing the "organic" softness needed for long-form reading.
- **JetBrains Mono** is utilized for small labels, data readouts, and metadata. It reinforces the "cyber" aspect of the system, suggesting that the user is interacting with a sophisticated system.

All type should be rendered with slightly increased tracking for small labels to maintain legibility against frosted glass backgrounds.

## Layout & Spacing

The layout philosophy follows a **Fluid Grid** model with a mathematical 4px baseline. This "nanoscale" grid ensures that even the finest lines and borders align perfectly.

- **Desktop:** 12-column grid with generous 24px gutters. Use wide margins (64px) to create an "airy" feel that mimics open natural spaces.
- **Tablet:** 8-column grid with 20px gutters.
- **Mobile:** 4-column grid with 16px gutters.

Elements should use "Airy Padding"—internal container padding should always be at least 1.5x the size of the surrounding gutter to emphasize the feeling of space and calm.

## Elevation & Depth

Depth is not created through shadows, but through **Optical Layering**. 

1.  **Base Layer:** The deepest level (#1a1f1c), often featuring a soft, organic "aurora" gradient in the background (Primary color at 5% opacity).
2.  **Mid Layer (Glass):** Semi-transparent surfaces with a `backdrop-filter: blur(20px)`. The background color of these cards is a slightly lighter green-tinted charcoal at 40% opacity.
3.  **Top Layer (Focus):** Elements currently in focus receive a 1px solid stroke in the Secondary color at 30% opacity, and a subtle "inner glow" from the Accent color.

Avoid drop shadows unless they are used as "glows" (using the Primary or Accent color) to indicate active power or status.

## Shapes

The shape language is "Geometric-Natural." While we use 0.5rem (8px) as a standard radius for most containers to maintain a modern structure, we avoid harsh 90-degree angles to keep the "organic" vibe of the design system.

- **Standard Containers:** 8px (Rounded)
- **Large Cards:** 16px (rounded-lg)
- **Buttons/Inputs:** 8px
- **Decorative Elements:** May use full "pill" rounding to mimic smooth river stones or high-tech capsules.

Borders are always 1px or thinner (0.5pt where possible) to maintain a "blueprint" level of precision.

## Components

- **Buttons:** Primary buttons use a subtle gradient from Primary to a slightly lighter green. On hover, the border-weight does not change, but the "Accent Glow" intensity increases. Text is always uppercase for buttons.
- **Input Fields:** These should be "Ghost Style"—no fill color, just a bottom border or an ultra-fine 1px perimeter. Upon focus, the background blurs slightly more, and the label floats upwards.
- **Cards:** Glassmorphic containers with a 1px border. The border should have a "top-down" linear gradient (Secondary color at 40% to 0% opacity) to simulate a light source from above.
- **Chips:** Small, pill-shaped markers with a JetBrains Mono font. They should look like physical "tags" or bio-sensors.
- **Lists:** Use "Horizontal Rule" separators that are 1px thick and stop 10% short of the container edges, creating a "floating" look.
- **Data Visualizations:** Use the "Accent Glow" (#76ff03) for lines and data points. Backgrounds of charts should be fully transparent to show the "Cyber-Organic" background layers.