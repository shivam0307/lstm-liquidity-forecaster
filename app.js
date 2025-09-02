// LSTM Liquidity Forecasting Interactive Application
class LiquidityForecasting {
    constructor() {
        this.charts = {};
        this.simulationInterval = null;
        this.currentData = [];
        this.predictionData = [];
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupDataSimulation();
        this.setupModelControls();
        this.setupPredictionControls();
        this.initializeCharts();
        this.updateSlidingWindowDemo();
    }

    // Navigation functionality
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('.section');

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const targetSection = e.target.dataset.section;
                
                // Update active nav link
                navLinks.forEach(l => l.classList.remove('active'));
                e.target.classList.add('active');
                
                // Show target section
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === targetSection) {
                        section.classList.add('active');
                        section.classList.add('fade-in');
                    }
                });
            });
        });
    }

    // Data simulation functionality
    setupDataSimulation() {
        const simulationSpeed = document.getElementById('simulationSpeed');
        const speedValue = document.getElementById('speedValue');
        const startBtn = document.getElementById('startSimulation');
        const stopBtn = document.getElementById('stopSimulation');

        simulationSpeed.addEventListener('input', (e) => {
            speedValue.textContent = `${e.target.value}ms`;
        });

        startBtn.addEventListener('click', () => {
            this.startDataSimulation();
            startBtn.disabled = true;
            stopBtn.disabled = false;
        });

        stopBtn.addEventListener('click', () => {
            this.stopDataSimulation();
            startBtn.disabled = false;
            stopBtn.disabled = true;
        });

        // Initialize with sample data
        this.generateInitialData();
    }

    generateInitialData() {
        const timestamps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const balances = [0.45, 0.52, 0.48, 0.61, 0.58, 0.65, 0.72, 0.69, 0.75, 0.78, 0.82, 0.79];
        
        this.currentData = timestamps.map((time, index) => ({
            time: time,
            balance: balances[index],
            dayOfWeek: Math.floor(Math.random() * 7),
            hourOfDay: (time % 24)
        }));
    }

    startDataSimulation() {
        const speed = parseInt(document.getElementById('simulationSpeed').value);
        let timeCounter = 13;

        this.simulationInterval = setInterval(() => {
            // Generate new data point
            const lastBalance = this.currentData[this.currentData.length - 1].balance;
            const newBalance = Math.max(0.1, Math.min(0.9, 
                lastBalance + (Math.random() - 0.5) * 0.1));
            
            const newDataPoint = {
                time: timeCounter,
                balance: newBalance,
                dayOfWeek: Math.floor(timeCounter / 24) % 7,
                hourOfDay: timeCounter % 24
            };

            this.currentData.push(newDataPoint);
            
            // Keep only last 50 points for visualization
            if (this.currentData.length > 50) {
                this.currentData.shift();
            }

            // Update charts
            this.updateLiquidityChart();
            this.updateFeaturesChart();
            this.updateNormalizationDemo(newBalance);

            timeCounter++;
        }, speed);
    }

    stopDataSimulation() {
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
    }

    updateNormalizationDemo(value) {
        const originalValue = document.getElementById('originalValue');
        const normalizedValue = document.getElementById('normalizedValue');
        
        originalValue.textContent = value.toFixed(3);
        normalizedValue.textContent = value.toFixed(3); // Already normalized in this demo
    }

    // Model controls functionality
    setupModelControls() {
        const lstmUnits = document.getElementById('lstmUnits');
        const windowSize = document.getElementById('windowSize');
        const forecastHorizon = document.getElementById('forecastHorizon');
        const demonstrateBtn = document.getElementById('demonstrateWindow');

        lstmUnits.addEventListener('input', (e) => {
            document.getElementById('lstmUnitsValue').textContent = e.target.value;
        });

        windowSize.addEventListener('input', (e) => {
            document.getElementById('windowSizeValue').textContent = e.target.value;
            this.updateSlidingWindowDemo();
        });

        forecastHorizon.addEventListener('input', (e) => {
            document.getElementById('forecastHorizonValue').textContent = e.target.value;
            this.updateSlidingWindowDemo();
        });

        demonstrateBtn.addEventListener('click', () => {
            this.animateSlidingWindow();
        });
    }

    updateSlidingWindowDemo() {
        const windowSize = parseInt(document.getElementById('windowSize').value);
        const forecastHorizon = parseInt(document.getElementById('forecastHorizon').value);
        
        const windowValues = document.getElementById('windowValues');
        const predictionValues = document.getElementById('predictionValues');

        // Generate sample window values
        windowValues.innerHTML = '';
        for (let i = 0; i < windowSize; i++) {
            const value = document.createElement('div');
            value.className = 'window-value';
            value.textContent = (0.5 + Math.random() * 0.3).toFixed(2);
            windowValues.appendChild(value);
        }

        // Generate sample prediction values
        predictionValues.innerHTML = '';
        for (let i = 0; i < forecastHorizon; i++) {
            const value = document.createElement('div');
            value.className = 'prediction-value';
            value.textContent = (0.7 + Math.random() * 0.2).toFixed(2);
            predictionValues.appendChild(value);
        }
    }

    animateSlidingWindow() {
        const windowValues = document.querySelectorAll('.window-value');
        const predictionValues = document.querySelectorAll('.prediction-value');

        // Animate input values sliding
        windowValues.forEach((value, index) => {
            setTimeout(() => {
                value.style.transform = 'scale(1.2)';
                value.style.backgroundColor = 'var(--color-primary-hover)';
                setTimeout(() => {
                    value.style.transform = 'scale(1)';
                    value.style.backgroundColor = 'var(--color-primary)';
                }, 200);
            }, index * 100);
        });

        // Animate prediction values appearing
        setTimeout(() => {
            predictionValues.forEach((value, index) => {
                setTimeout(() => {
                    value.style.transform = 'scale(1.2)';
                    value.style.backgroundColor = 'var(--color-warning)';
                    setTimeout(() => {
                        value.style.transform = 'scale(1)';
                        value.style.backgroundColor = 'var(--color-success)';
                    }, 200);
                }, index * 100);
            });
        }, windowValues.length * 100 + 200);
    }

    // Prediction controls functionality
    setupPredictionControls() {
        const generateBtn = document.getElementById('generatePrediction');
        const timePeriod = document.getElementById('timePeriod');
        const modelType = document.getElementById('modelType');

        generateBtn.addEventListener('click', () => {
            this.generatePrediction();
        });

        timePeriod.addEventListener('change', () => {
            this.updatePredictionsChart();
        });

        modelType.addEventListener('change', () => {
            this.updatePredictionsChart();
        });
    }

    generatePrediction() {
        // Simulate prediction generation
        const btn = document.getElementById('generatePrediction');
        btn.textContent = 'Generating...';
        btn.disabled = true;

        setTimeout(() => {
            // Generate new predictions
            this.predictionData = {
                actual: [0.80, 0.84, 0.79, 0.86, 0.83, 0.87, 0.81, 0.85],
                lstm: [0.81, 0.83, 0.80, 0.85, 0.82, 0.86, 0.82, 0.84],
                benchmark: [0.79, 0.79, 0.79, 0.79, 0.81, 0.81, 0.81, 0.81]
            };

            this.updatePredictionsChart();
            this.updateMetrics();
            this.updatePredictionSummary();

            btn.textContent = 'Generate Prediction';
            btn.disabled = false;
        }, 1000);
    }

    updateMetrics() {
        const lstmMAE = this.calculateMAE(this.predictionData.actual, this.predictionData.lstm);
        const benchmarkMAE = this.calculateMAE(this.predictionData.actual, this.predictionData.benchmark);
        const improvement = ((benchmarkMAE - lstmMAE) / benchmarkMAE * 100);

        document.getElementById('lstmMAE').textContent = lstmMAE.toFixed(4);
        document.getElementById('benchmarkMAE').textContent = benchmarkMAE.toFixed(4);
        
        const improvementElement = document.getElementById('improvement');
        improvementElement.textContent = `${improvement.toFixed(1)}%`;
        
        if (improvement > 0) {
            improvementElement.className = 'metric-value status--success';
        } else if (improvement < 0) {
            improvementElement.className = 'metric-value status--error';
        } else {
            improvementElement.className = 'metric-value status--info';
        }
    }

    calculateMAE(actual, predicted) {
        if (actual.length !== predicted.length) return 0;
        
        const sum = actual.reduce((acc, val, index) => {
            return acc + Math.abs(val - predicted[index]);
        }, 0);
        
        return sum / actual.length;
    }

    updatePredictionSummary() {
        const summaryItems = document.querySelectorAll('.prediction-value');
        const predictions = [0.81, 0.83, 0.80, 0.85];
        
        summaryItems.forEach((item, index) => {
            if (index < predictions.length) {
                item.textContent = `$${predictions[index].toFixed(2)}`;
            }
        });
    }

    // Chart initialization and updates
    initializeCharts() {
        this.initializeLiquidityChart();
        this.initializeFeaturesChart();
        this.initializePredictionsChart();
    }

    initializeLiquidityChart() {
        const ctx = document.getElementById('liquidityChart').getContext('2d');
        
        this.charts.liquidity = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.currentData.map(d => d.time),
                datasets: [{
                    label: 'Liquidity Balance',
                    data: this.currentData.map(d => d.balance),
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1,
                        title: {
                            display: true,
                            text: 'Balance (Normalized)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    initializeFeaturesChart() {
        const ctx = document.getElementById('featuresChart').getContext('2d');
        
        this.charts.features = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Day of Week Distribution',
                    data: [12, 15, 18, 14, 16, 8, 5],
                    backgroundColor: '#FFC185',
                    borderColor: '#B4413C',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Transaction Count'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    initializePredictionsChart() {
        const ctx = document.getElementById('predictionsChart').getContext('2d');
        
        this.charts.predictions = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['T+1', 'T+2', 'T+3', 'T+4', 'T+5', 'T+6', 'T+7', 'T+8'],
                datasets: [
                    {
                        label: 'Actual Values',
                        data: [0.80, 0.84, 0.79, 0.86, 0.83, 0.87, 0.81, 0.85],
                        borderColor: '#1FB8CD',
                        backgroundColor: 'rgba(31, 184, 205, 0.1)',
                        borderWidth: 3,
                        fill: false
                    },
                    {
                        label: 'LSTM Predictions',
                        data: [0.81, 0.83, 0.80, 0.85, 0.82, 0.86, 0.82, 0.84],
                        borderColor: '#FFC185',
                        backgroundColor: 'rgba(255, 193, 133, 0.1)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false
                    },
                    {
                        label: 'Rolling Average',
                        data: [0.79, 0.79, 0.79, 0.79, 0.81, 0.81, 0.81, 0.81],
                        borderColor: '#B4413C',
                        backgroundColor: 'rgba(180, 65, 60, 0.1)',
                        borderWidth: 2,
                        borderDash: [10, 5],
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 0.7,
                        max: 0.9,
                        title: {
                            display: true,
                            text: 'Balance (Normalized)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time Steps'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    updateLiquidityChart() {
        if (this.charts.liquidity) {
            this.charts.liquidity.data.labels = this.currentData.map(d => d.time);
            this.charts.liquidity.data.datasets[0].data = this.currentData.map(d => d.balance);
            this.charts.liquidity.update('none');
        }
    }

    updateFeaturesChart() {
        if (this.charts.features && this.currentData.length > 0) {
            // Calculate day of week distribution
            const dayCount = [0, 0, 0, 0, 0, 0, 0];
            this.currentData.forEach(d => {
                dayCount[d.dayOfWeek]++;
            });
            
            this.charts.features.data.datasets[0].data = dayCount;
            this.charts.features.update('none');
        }
    }

    updatePredictionsChart() {
        if (!this.charts.predictions) return;

        const modelType = document.getElementById('modelType').value;
        const datasets = this.charts.predictions.data.datasets;

        // Show/hide datasets based on selection
        switch (modelType) {
            case 'lstm':
                datasets[0].hidden = false; // Actual
                datasets[1].hidden = false; // LSTM
                datasets[2].hidden = true;  // Benchmark
                break;
            case 'benchmark':
                datasets[0].hidden = false; // Actual
                datasets[1].hidden = true;  // LSTM
                datasets[2].hidden = false; // Benchmark
                break;
            case 'comparison':
                datasets[0].hidden = false; // Actual
                datasets[1].hidden = false; // LSTM
                datasets[2].hidden = false; // Benchmark
                break;
        }

        this.charts.predictions.update();
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new LiquidityForecasting();
    
    // Add some additional interactivity
    addHoverEffects();
    addScrollAnimations();
});

function addHoverEffects() {
    const cards = document.querySelectorAll('.card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-2px)';
            card.style.transition = 'transform 0.2s ease';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
}

function addScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('slide-in');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe all cards and chart containers
    document.querySelectorAll('.card, .chart-container').forEach(el => {
        observer.observe(el);
    });
}

// Utility functions for data manipulation
function generateRandomData(length, min = 0.1, max = 0.9) {
    return Array.from({ length }, () => min + Math.random() * (max - min));
}

function normalizeData(data, min, max) {
    const dataMin = Math.min(...data);
    const dataMax = Math.max(...data);
    return data.map(val => (val - dataMin) / (dataMax - dataMin) * (max - min) + min);
}

function createSlidingWindows(data, windowSize, horizon) {
    const windows = [];
    for (let i = 0; i <= data.length - windowSize - horizon; i++) {
        const input = data.slice(i, i + windowSize);
        const target = data.slice(i + windowSize, i + windowSize + horizon);
        windows.push({ input, target });
    }
    return windows;
}

// Export for potential external use
window.LiquidityForecasting = LiquidityForecasting;