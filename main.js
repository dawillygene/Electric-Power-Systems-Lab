// Electric Power Systems Lab - Main JavaScript File
// Comprehensive functionality for three-phase analysis, power factor correction, and transformer testing

// Global variables for charts
let powerTriangleChart = null;
let waveformChart = null;
let powerComparisonChart = null;
let powerTriangleBefore = null;
let powerTriangleAfter = null;
let lossesChart = null;
let efficiencyChart = null;

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeCharts();
    setupEventListeners();
    
    // Set initial values for range inputs
    const targetPF = document.getElementById('targetPF');
    if (targetPF) {
        targetPF.addEventListener('input', function() {
            document.getElementById('targetPFValue').textContent = this.value;
        });
    }
});

// Initialize all charts
function initializeCharts() {
    // Initialize power triangle chart
    const powerTriangleElement = document.getElementById('powerTriangleChart');
    if (powerTriangleElement) {
        powerTriangleChart = echarts.init(powerTriangleElement);
        updatePowerTriangleChart(0, 0, 0);
    }

    // Initialize waveform chart
    const waveformElement = document.getElementById('waveformChart');
    if (waveformElement) {
        waveformChart = echarts.init(waveformElement);
        updateWaveformChart(400, 20, 0.05, 50);
    }

    // Initialize power factor correction charts
    const comparisonElement = document.getElementById('powerComparisonChart');
    if (comparisonElement) {
        powerComparisonChart = echarts.init(comparisonElement);
        updatePowerComparisonChart();
    }

    const triangleBeforeElement = document.getElementById('powerTriangleBefore');
    if (triangleBeforeElement) {
        powerTriangleBefore = echarts.init(triangleBeforeElement);
        updatePowerTriangleChart(0, 0, 0, powerTriangleBefore);
    }

    const triangleAfterElement = document.getElementById('powerTriangleAfter');
    if (triangleAfterElement) {
        powerTriangleAfter = echarts.init(triangleAfterElement);
        updatePowerTriangleChart(0, 0, 0, powerTriangleAfter);
    }

    // Initialize transformer testing charts
    const lossesElement = document.getElementById('lossesChart');
    if (lossesElement) {
        lossesChart = echarts.init(lossesElement);
        updateLossesChart();
    }

    const efficiencyElement = document.getElementById('efficiencyChart');
    if (efficiencyElement) {
        efficiencyChart = echarts.init(efficiencyElement);
        updateEfficiencyChart();
    }
}

// Setup event listeners
function setupEventListeners() {
    // System type change handler
    const systemType = document.getElementById('systemType');
    if (systemType) {
        systemType.addEventListener('change', function() {
            const balancedLoad = document.getElementById('balancedLoad');
            const unbalancedLoad = document.getElementById('unbalancedLoad');
            
            if (this.value === 'balanced') {
                balancedLoad.classList.remove('hidden');
                unbalancedLoad.classList.add('hidden');
            } else {
                balancedLoad.classList.add('hidden');
                unbalancedLoad.classList.remove('hidden');
            }
        });
    }

    // Input change handlers for real-time calculation
    const inputs = ['lineVoltage', 'frequency', 'resistance', 'inductance', 
                   'rResistance', 'rInductance', 'yResistance', 'yInductance', 'bResistance', 'bInductance'];
    
    inputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', debounce(calculateThreePhase, 500));
        }
    });
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function scrollToCalculator() {
    document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
}

function scrollToTests() {
    document.getElementById('tests').scrollIntoView({ behavior: 'smooth' });
}

// Three-Phase System Calculations
function calculateThreePhase() {
    const systemType = document.getElementById('systemType').value;
    const lineVoltage = parseFloat(document.getElementById('lineVoltage').value) || 400;
    const frequency = parseFloat(document.getElementById('frequency').value) || 50;
    
    if (systemType === 'balanced') {
        calculateBalancedSystem(lineVoltage, frequency);
    } else {
        calculateUnbalancedSystem(lineVoltage, frequency);
    }
}

function calculateBalancedSystem(lineVoltage, frequency) {
    const resistance = parseFloat(document.getElementById('resistance').value) || 20;
    const inductance = parseFloat(document.getElementById('inductance').value) || 0.05;
    
    // Calculate impedance
    const angularFreq = 2 * Math.PI * frequency;
    const reactance = angularFreq * inductance;
    const impedance = Math.sqrt(resistance * resistance + reactance * reactance);
    
    // Calculate currents
    const phaseVoltage = lineVoltage / Math.sqrt(3);
    const phaseCurrent = phaseVoltage / impedance;
    const lineCurrent = phaseCurrent;
    
    // Calculate power
    const powerFactor = resistance / impedance;
    const activePower = 3 * phaseCurrent * phaseCurrent * resistance / 1000; // kW
    const reactivePower = 3 * phaseCurrent * phaseCurrent * reactance / 1000; // kVAR
    const apparentPower = Math.sqrt(activePower * activePower + reactivePower * reactivePower); // kVA
    
    // Update display
    updateThreePhaseResults(lineCurrent, phaseCurrent, activePower, reactivePower, apparentPower, powerFactor);
    
    // Update charts
    updatePowerTriangleChart(activePower, reactivePower, apparentPower);
    updateWaveformChart(lineVoltage, lineCurrent, inductance, frequency);
}

function calculateUnbalancedSystem(lineVoltage, frequency) {
    const rR = parseFloat(document.getElementById('rResistance').value) || 25;
    const rL = parseFloat(document.getElementById('rInductance').value) || 0.025;
    const yR = parseFloat(document.getElementById('yResistance').value) || 50;
    const yL = parseFloat(document.getElementById('yInductance').value) || 0.025;
    const bR = parseFloat(document.getElementById('bResistance').value) || 50;
    const bL = parseFloat(document.getElementById('bInductance').value) || 0.025;
    
    const angularFreq = 2 * Math.PI * frequency;
    
    // Calculate phase impedances
    const rZ = Math.sqrt(rR * rR + (angularFreq * rL) ** 2);
    const yZ = Math.sqrt(yR * yR + (angularFreq * yL) ** 2);
    const bZ = Math.sqrt(bR * bR + (angularFreq * bL) ** 2);
    
    // Calculate phase currents
    const phaseVoltage = lineVoltage / Math.sqrt(3);
    const rCurrent = phaseVoltage / rZ;
    const yCurrent = phaseVoltage / yZ;
    const bCurrent = phaseVoltage / bZ;
    
    // Calculate powers for each phase
    const rPower = rCurrent * rCurrent * rR / 1000;
    const yPower = yCurrent * yCurrent * yR / 1000;
    const bPower = bCurrent * bCurrent * bR / 1000;
    
    const totalActivePower = rPower + yPower + bPower;
    
    // Calculate average line current (simplified)
    const avgLineCurrent = (rCurrent + yCurrent + bCurrent) / 3;
    
    // Calculate neutral current (simplified approximation)
    const neutralCurrent = Math.abs(rCurrent - yCurrent) + Math.abs(yCurrent - bCurrent) + Math.abs(bCurrent - rCurrent);
    
    // Calculate overall power factor (simplified)
    const totalApparentPower = 3 * phaseVoltage * avgLineCurrent / 1000;
    const powerFactor = totalActivePower / totalApparentPower;
    
    // Update display with unbalanced results
    updateThreePhaseResults(avgLineCurrent, avgLineCurrent, totalActivePower, 0, totalApparentPower, powerFactor);
}

function updateThreePhaseResults(lineCurrent, phaseCurrent, activePower, reactivePower, apparentPower, powerFactor) {
    document.getElementById('lineCurrent').textContent = lineCurrent.toFixed(2);
    document.getElementById('phaseCurrent').textContent = phaseCurrent.toFixed(2);
    document.getElementById('activePower').textContent = activePower.toFixed(2);
    document.getElementById('reactivePower').textContent = reactivePower.toFixed(2);
    document.getElementById('apparentPower').textContent = apparentPower.toFixed(2);
    document.getElementById('powerFactor').textContent = powerFactor.toFixed(3);
}

// Chart update functions
function updatePowerTriangleChart(P, Q, S, chart = powerTriangleChart) {
    if (!chart) return;
    
    const option = {
        title: {
            text: 'Power Triangle',
            left: 'center',
            textStyle: { fontSize: 14 }
        },
        tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} kVA'
        },
        series: [{
            type: 'graph',
            layout: 'none',
            symbolSize: 0,
            edgeSymbol: ['circle', 'arrow'],
            edgeSymbolSize: [4, 10],
            data: [
                { name: 'Origin', x: 0, y: 0, itemStyle: { color: '#000' } },
                { name: 'P', x: P * 50, y: 0, itemStyle: { color: '#10b981' } },
                { name: 'S', x: P * 50, y: -Q * 50, itemStyle: { color: '#3b82f6' } }
            ],
            links: [
                { source: 'Origin', target: 'P', name: 'Active Power', lineStyle: { color: '#10b981', width: 3 } },
                { source: 'P', target: 'S', name: 'Reactive Power', lineStyle: { color: '#f59e0b', width: 3 } },
                { source: 'Origin', target: 'S', name: 'Apparent Power', lineStyle: { color: '#3b82f6', width: 3 } }
            ],
            label: {
                show: true,
                position: 'middle',
                formatter: '{b}',
                fontSize: 12
            }
        }]
    };
    
    chart.setOption(option);
}

function updateWaveformChart(voltage, current, inductance, frequency) {
    if (!waveformChart) return;
    
    const angularFreq = 2 * Math.PI * frequency;
    const reactance = angularFreq * inductance;
    const impedance = Math.sqrt(20 * 20 + reactance * reactance); // Assuming R=20Ω
    const phaseShift = Math.atan(reactance / 20);
    
    const time = [];
    const voltageWave = [];
    const currentWave = [];
    
    for (let t = 0; t <= 0.04; t += 0.0005) { // Two cycles
        time.push(t * 1000); // Convert to milliseconds
        voltageWave.push(voltage * Math.sin(angularFreq * t));
        currentWave.push(current * Math.sin(angularFreq * t - phaseShift));
    }
    
    const option = {
        title: {
            text: 'Voltage and Current Waveforms',
            left: 'center',
            textStyle: { fontSize: 16 }
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' }
        },
        legend: {
            data: ['Voltage (V)', 'Current (A)'],
            bottom: 10
        },
        xAxis: {
            type: 'category',
            data: time,
            name: 'Time (ms)',
            nameLocation: 'middle',
            nameGap: 30
        },
        yAxis: {
            type: 'value',
            name: 'Magnitude'
        },
        series: [
            {
                name: 'Voltage (V)',
                type: 'line',
                data: voltageWave,
                lineStyle: { color: '#3b82f6', width: 2 },
                smooth: true
            },
            {
                name: 'Current (A)',
                type: 'line',
                data: currentWave,
                lineStyle: { color: '#f59e0b', width: 2 },
                smooth: true
            }
        ]
    };
    
    waveformChart.setOption(option);
}

// Power Factor Correction Functions
function calculatePFCorrection() {
    const sourceVoltage = parseFloat(document.getElementById('sourceVoltage').value) || 11000;
    const frequency = parseFloat(document.getElementById('freq').value) || 50;
    const loadResistance = parseFloat(document.getElementById('loadResistance').value) || 120;
    const loadReactance = parseFloat(document.getElementById('loadReactance').value) || 160;
    const targetPF = parseFloat(document.getElementById('targetPF').value) || 0.95;
    
    // Calculate load impedance and angle
    const loadImpedance = Math.sqrt(loadResistance * loadResistance + loadReactance * loadReactance);
    const loadAngle = Math.atan(loadReactance / loadResistance);
    const currentPF = Math.cos(loadAngle);
    
    // Calculate powers before correction
    const lineCurrent = sourceVoltage / (Math.sqrt(3) * loadImpedance);
    const apparentPower = Math.sqrt(3) * sourceVoltage * lineCurrent / 1000; // kVA
    const activePower = apparentPower * currentPF; // kW
    const reactivePower = apparentPower * Math.sin(loadAngle); // kVAR
    
    // Calculate required correction
    const targetAngle = Math.acos(targetPF);
    const requiredReactivePower = activePower * Math.tan(targetAngle);
    const correctionKVAR = reactivePower - requiredReactivePower;
    
    // Calculate capacitance
    const angularFreq = 2 * Math.PI * frequency;
    const capacitance = correctionKVAR * 1000 / (3 * angularFreq * (sourceVoltage / Math.sqrt(3)) ** 2) * 1000000; // μF
    
    // Calculate capacitor current
    const capacitorCurrent = correctionKVAR * 1000 / (Math.sqrt(3) * sourceVoltage);
    
    // Update results
    updatePFResults(activePower, reactivePower, apparentPower, currentPF, lineCurrent, 
                   activePower, requiredReactivePower, activePower / targetPF, targetPF, lineCurrent * currentPF / targetPF,
                   correctionKVAR, capacitance, capacitorCurrent);
    
    // Update charts
    updatePowerComparisonChart(activePower, reactivePower, requiredReactivePower);
    updatePowerTriangleChart(activePower, reactivePower, apparentPower, powerTriangleBefore);
    updatePowerTriangleChart(activePower, requiredReactivePower, activePower / targetPF, powerTriangleAfter);
}

function updatePFResults(pBefore, qBefore, sBefore, pfBefore, iBefore, 
                        pAfter, qAfter, sAfter, pfAfter, iAfter,
                        requiredKVAR, capacitance, capacitorCurrent) {
    // Before correction
    document.getElementById('pfBefore').textContent = pfBefore.toFixed(3);
    document.getElementById('pBefore').textContent = pBefore.toFixed(2);
    document.getElementById('qBefore').textContent = qBefore.toFixed(2);
    document.getElementById('sBefore').textContent = sBefore.toFixed(2);
    document.getElementById('iBefore').textContent = iBefore.toFixed(2);
    
    // After correction
    document.getElementById('pfAfter').textContent = pfAfter.toFixed(3);
    document.getElementById('pAfter').textContent = pAfter.toFixed(2);
    document.getElementById('qAfter').textContent = qAfter.toFixed(2);
    document.getElementById('sAfter').textContent = sAfter.toFixed(2);
    document.getElementById('iAfter').textContent = iAfter.toFixed(2);
    
    // Capacitor requirements
    document.getElementById('requiredKVAR').textContent = requiredKVAR.toFixed(2);
    document.getElementById('capacitance').textContent = capacitance.toFixed(2);
    document.getElementById('capacitorCurrent').textContent = capacitorCurrent.toFixed(2);
}

function updatePowerComparisonChart(pActive, qBefore, qAfter) {
    if (!powerComparisonChart) return;
    
    const option = {
        title: {
            text: 'Power Factor Correction',
            left: 'center',
            textStyle: { fontSize: 14 }
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
        },
        legend: {
            data: ['Before Correction', 'After Correction'],
            bottom: 10
        },
        xAxis: {
            type: 'category',
            data: ['Active Power (kW)', 'Reactive Power (kVAR)', 'Apparent Power (kVA)']
        },
        yAxis: {
            type: 'value',
            name: 'Power (kVA)'
        },
        series: [
            {
                name: 'Before Correction',
                type: 'bar',
                data: [pActive, qBefore, Math.sqrt(pActive * pActive + qBefore * qBefore)],
                itemStyle: { color: '#ef4444' }
            },
            {
                name: 'After Correction',
                type: 'bar',
                data: [pActive, qAfter, Math.sqrt(pActive * pActive + qAfter * qAfter)],
                itemStyle: { color: '#10b981' }
            }
        ]
    };
    
    powerComparisonChart.setOption(option);
}

// Transformer Testing Functions
function runTransformerTests() {
    const apparentPower = parseFloat(document.getElementById('apparentPower').value) || 100;
    const primaryVoltage = parseFloat(document.getElementById('primaryVoltage').value) || 2400;
    const secondaryVoltage = parseFloat(document.getElementById('secondaryVoltage').value) || 600;
    const frequency = parseFloat(document.getElementById('transformerFreq').value) || 60;
    
    // Open Circuit Test Calculations
    const ocVoltage = primaryVoltage;
    const ocCurrent = apparentPower * 1000000 / (Math.sqrt(3) * primaryVoltage) * 0.02; // 2% of rated current
    const coreLoss = apparentPower * 0.002; // 0.2% of rated power
    const magnetizingCurrent = ocCurrent * 0.8; // Simplified
    
    // Short Circuit Test Calculations
    const scCurrent = apparentPower * 1000000 / (Math.sqrt(3) * primaryVoltage); // Rated current
    const scVoltage = primaryVoltage * 0.05; // 5% of rated voltage
    const copperLoss = apparentPower * 0.01; // 1% of rated power
    const equivalentImpedance = scVoltage / scCurrent;
    
    // Equivalent circuit parameters
    const rm = primaryVoltage * primaryVoltage / (coreLoss * 1000);
    const xm = primaryVoltage * primaryVoltage / (magnetizingCurrent * magnetizingCurrent * 2 * Math.PI * frequency);
    const req = copperLoss * 1000 / (scCurrent * scCurrent);
    const xeq = Math.sqrt(equivalentImpedance * equivalentImpedance - req * req);
    
    // Performance calculations
    const efficiency = (apparentPower - coreLoss - copperLoss) / apparentPower * 100;
    const voltageRegulation = (scVoltage / primaryVoltage) * 100;
    const fullLoadEfficiency = (apparentPower - coreLoss - copperLoss) / apparentPower * 100;
    
    // Update results
    updateTransformerResults(ocVoltage, ocCurrent, coreLoss, magnetizingCurrent,
                           scVoltage, scCurrent, copperLoss, equivalentImpedance,
                           rm, xm, req, xeq, efficiency, voltageRegulation, fullLoadEfficiency);
    
    // Update charts
    updateLossesChart(coreLoss, copperLoss);
    updateEfficiencyChart();
}

function updateTransformerResults(ocVoltage, ocCurrent, coreLoss, magnetizingCurrent,
                                 scVoltage, scCurrent, copperLoss, equivalentImpedance,
                                 rm, xm, req, xeq, efficiency, voltageRegulation, fullLoadEfficiency) {
    // Open circuit results
    document.getElementById('ocVoltage').textContent = ocVoltage.toFixed(0);
    document.getElementById('ocCurrent').textContent = ocCurrent.toFixed(3);
    document.getElementById('coreLoss').textContent = (coreLoss * 1000).toFixed(2);
    document.getElementById('magnetizingCurrent').textContent = magnetizingCurrent.toFixed(3);
    
    // Short circuit results
    document.getElementById('scVoltage').textContent = scVoltage.toFixed(0);
    document.getElementById('scCurrent').textContent = scCurrent.toFixed(0);
    document.getElementById('copperLoss').textContent = (copperLoss * 1000).toFixed(2);
    document.getElementById('equivalentImpedance').textContent = equivalentImpedance.toFixed(3);
    
    // Equivalent circuit parameters
    document.getElementById('rm').textContent = rm.toFixed(0);
    document.getElementById('xm').textContent = xm.toFixed(0);
    document.getElementById('req').textContent = req.toFixed(3);
    document.getElementById('xeq').textContent = xeq.toFixed(3);
    
    // Performance metrics
    document.getElementById('efficiency').textContent = efficiency.toFixed(2);
    document.getElementById('voltageRegulation').textContent = voltageRegulation.toFixed(2);
    document.getElementById('fullLoadEfficiency').textContent = fullLoadEfficiency.toFixed(2);
}

function updateLossesChart(coreLoss, copperLoss) {
    if (!lossesChart) return;
    
    const option = {
        title: {
            text: 'Transformer Losses Breakdown',
            left: 'center',
            textStyle: { fontSize: 16 }
        },
        tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} kW ({d}%)'
        },
        legend: {
            orient: 'vertical',
            left: 'left',
            data: ['Core Losses', 'Copper Losses']
        },
        series: [{
            name: 'Losses',
            type: 'pie',
            radius: '50%',
            data: [
                { value: coreLoss * 1000, name: 'Core Losses', itemStyle: { color: '#3b82f6' } },
                { value: copperLoss * 1000, name: 'Copper Losses', itemStyle: { color: '#ef4444' } }
            ],
            emphasis: {
                itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };
    
    lossesChart.setOption(option);
}

function updateEfficiencyChart() {
    if (!efficiencyChart) return;
    
    // Generate efficiency vs load curve data
    const loadPercentages = [];
    const efficiencies = [];
    
    for (let load = 0; load <= 125; load += 5) {
        loadPercentages.push(load);
        // Simplified efficiency calculation
        const efficiency = 95 + 3 * Math.sin(load * Math.PI / 100) - 2 * (load / 100);
        efficiencies.push(Math.max(0, Math.min(100, efficiency)));
    }
    
    const option = {
        title: {
            text: 'Transformer Efficiency vs Load',
            left: 'center',
            textStyle: { fontSize: 16 }
        },
        tooltip: {
            trigger: 'axis',
            formatter: 'Load: {c0}%<br/>Efficiency: {c1}%'
        },
        xAxis: {
            type: 'category',
            data: loadPercentages,
            name: 'Load (%)',
            nameLocation: 'middle',
            nameGap: 30
        },
        yAxis: {
            type: 'value',
            name: 'Efficiency (%)',
            min: 80,
            max: 100
        },
        series: [{
            name: 'Efficiency',
            type: 'line',
            data: efficiencies,
            lineStyle: { color: '#10b981', width: 3 },
            smooth: true,
            symbol: 'circle',
            symbolSize: 6
        }]
    };
    
    efficiencyChart.setOption(option);
}

// Utility function for transformer test parameter updates
function updateTestParameters() {
    // This function can be used to update test-specific parameters
    // based on the selected test type
    const testType = document.getElementById('testType').value;
    
    // Add any test-specific logic here if needed
    console.log('Test type changed to:', testType);
}

// Animation functions using Anime.js
function animateResults() {
    anime({
        targets: '.result-value',
        scale: [0.8, 1],
        opacity: [0, 1],
        duration: 800,
        delay: anime.stagger(100),
        easing: 'easeOutElastic(1, .8)'
    });
}

// Initialize animations when calculations are complete
function onCalculationsComplete() {
    animateResults();
}

// Export functions for global access
window.calculateThreePhase = calculateThreePhase;
window.calculatePFCorrection = calculatePFCorrection;
window.runTransformerTests = runTransformerTests;
window.scrollToCalculator = scrollToCalculator;
window.scrollToTests = scrollToTests;
window.updateTestParameters = updateTestParameters;