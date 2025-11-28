# Interaction Design for Electric Power Systems Lab Website

## Core Interactive Components

### 1. Three-Phase System Calculator
**Location**: Main index page
**Functionality**: 
- Input fields for voltage (400V, 11kV), frequency (50Hz), resistance (20Ω), and inductance (0.05H)
- Real-time calculation of line currents, power factors, and power values
- Interactive waveform visualization showing voltage and current relationships
- Toggle between balanced and unbalanced load scenarios
- Dynamic charts showing power triangle relationships

### 2. Power Factor Correction Simulator
**Location**: Dedicated page
**Functionality**:
- Input panel for source voltage, load impedance (Z = R + jX)
- Capacitor bank selector with multiple values (4.8μF default)
- Before/after comparison charts showing power factor improvement
- Interactive slider to adjust target power factor (0.9 target)
- Real-time calculation of required capacitance values
- Visual representation of reactive power compensation

### 3. Transformer Testing Analysis Tool
**Location**: Dedicated page
**Functionality**:
- Input fields for transformer specifications (S=100MVA, V1=2400V, V2=600V)
- Open-circuit test simulator with voltage and current measurements
- Short-circuit test analysis with parameter extraction
- Interactive calculation of core losses, magnetizing current, efficiency
- Parameter estimation for Rm, Xm, and other transformer parameters
- Visual charts showing transformer performance curves

### 4. Circuit Diagram Generator
**Location**: Integrated across all pages
**Functionality**:
- Dynamic SVG-based circuit diagrams that update based on user inputs
- Interactive component selection (resistors, capacitors, inductors)
- Real-time circuit parameter updates
- Export functionality for circuit diagrams

## User Interaction Flow

1. **Entry Point**: Users land on index page with immediate access to three-phase calculator
2. **Exploration**: Navigation to specialized tools for power factor correction and transformer analysis
3. **Analysis**: Interactive tools provide real-time calculations and visualizations
4. **Learning**: Educational content and formulas displayed alongside interactive tools
5. **Export**: Users can save results and circuit configurations

## Technical Implementation

- All calculations performed client-side using JavaScript
- Real-time updates without page refresh
- Responsive design for mobile and desktop use
- Data visualization using ECharts.js for interactive charts
- Mathematical rendering using KaTeX for formulas
- Smooth animations using Anime.js for enhanced UX